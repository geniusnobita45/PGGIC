export interface FrameManifest {
  version: number;
  frameCount: number;
  firstFrame: number;
  lastFrame: number;
  format: string;
  directory: string;
  files: string[];
}

interface ScrollSequenceConfig {
  assetBaseUrl?: string;
}

declare global {
  interface Window {
    SCROLL_SEQUENCE_CONFIG?: ScrollSequenceConfig;
    __scrollSequenceDebug?: Record<string, unknown>;
  }

  interface Navigator {
    connection?: {
      saveData?: boolean;
    };
  }
}

type DecodedSource = CanvasImageSource & {
  width: number;
  height: number;
  close?: () => void;
};

interface CacheEntry {
  source: DecodedSource;
  usedAt: number;
}

interface NetworkRequest {
  index: number;
  urgent: boolean;
  resolve: (blob: Blob) => void;
  reject: (reason?: unknown) => void;
}

interface PlayerElements {
  story: HTMLElement;
  sticky: HTMLElement;
  canvas: HTMLCanvasElement;
  loader: HTMLElement;
  loaderProgress: HTMLElement;
}

const clamp = (value: number, minimum: number, maximum: number) =>
  Math.min(maximum, Math.max(minimum, value));

export class FrameSequencePlayer {
  private readonly story: HTMLElement;
  private readonly sticky: HTMLElement;
  private readonly canvas: HTMLCanvasElement;
  private readonly loader: HTMLElement;
  private readonly loaderProgress: HTMLElement;
  private readonly context: CanvasRenderingContext2D;
  private readonly reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private readonly connection = navigator.connection;
  private readonly userConfig = window.SCROLL_SEQUENCE_CONFIG ?? {};

  private manifest: FrameManifest | null = null;
  private targetFrame = 0;
  private smoothFrame = 0;
  private renderedFrame = -1;
  private lastScrollY = window.scrollY;
  private scrollDirection = 1;
  private rafId = 0;
  private resizePending = true;
  private destroyed = false;
  private headerOffset = 0;

  private cacheLimit = 18;
  private readonly cache = new Map<number, CacheEntry>();
  private readonly decodePending = new Map<number, Promise<DecodedSource>>();
  private accessCounter = 0;

  private readonly blobPending = new Map<number, Promise<Blob>>();
  private readonly networkQueue = new Map<number, NetworkRequest>();
  private networkActive = 0;
  private readonly networkLimit = 4;
  private readonly warmed = new Set<number>();
  private readonly prefetchQueue = new Map<number, number>();
  private prefetchActive = 0;
  private prefetchConcurrency = 3;
  private idlePrefetchHandle: number | null = null;

  private readonly requestedFrames = new Set<number>();
  private readonly initialDecoded = new Set<number>();
  private initialRequired = 8;
  private initialBatchEnd = 30;
  private loaderDismissed = false;
  private headerResizeObserver: ResizeObserver | null = null;

  private readonly onScroll = () => {
    const currentY = window.scrollY;
    this.scrollDirection = currentY >= this.lastScrollY ? 1 : -1;
    this.lastScrollY = currentY;
    this.requestTick();
  };

  private readonly onResize = () => {
    this.resizePending = true;
    this.updateRuntimeLimits();
    this.measureHeader();
    this.evictFrames();
    this.requestTick();
  };

  private readonly onVisibilityChange = () => {
    if (!document.hidden) {
      this.pumpNetworkQueue();
      this.pumpPrefetchQueue();
      this.requestTick();
    }
  };

  constructor(elements: PlayerElements) {
    this.story = elements.story;
    this.sticky = elements.sticky;
    this.canvas = elements.canvas;
    this.loader = elements.loader;
    this.loaderProgress = elements.loaderProgress;

    const context = this.canvas.getContext('2d', {
      alpha: false,
      desynchronized: true,
    });
    if (!context) throw new Error('Canvas 2D is unavailable.');
    this.context = context;
  }

  async initialize(): Promise<void> {
    this.updateRuntimeLimits();
    this.measureHeader();
    this.observeHeader();

    const response = await fetch('/frames-manifest.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error(`Frame manifest failed with HTTP ${response.status}.`);

    const manifest = (await response.json()) as FrameManifest;
    if (!Array.isArray(manifest.files) || manifest.files.length !== manifest.frameCount) {
      throw new Error('Frame manifest is invalid.');
    }
    this.manifest = manifest;

    window.__scrollSequenceDebug = {
      ready: false,
      reducedMotion: this.reducedMotion,
      frameCount: manifest.frameCount,
      firstFrame: manifest.firstFrame,
      lastFrame: manifest.lastFrame,
      targetFrame: 0,
      renderedFrame: -1,
      progress: 0,
      draw: null,
      cacheSize: 0,
      cacheLimit: this.cacheLimit,
      requestedCount: 0,
      maxRequestedFrame: -1,
      prefetchQueueSize: 0,
      prefetchActive: 0,
      networkQueueSize: 0,
      networkActive: 0,
      warmedCount: 0,
      initialBatchEnd: this.initialBatchEnd,
    };

    this.story.dataset.reducedMotion = String(this.reducedMotion);

    if (this.reducedMotion) {
      const representative = Math.floor((manifest.frameCount - 1) * 0.5);
      this.targetFrame = representative;
      this.smoothFrame = representative;
      const source = await this.loadFrame(representative);
      this.resizeCanvas();
      this.drawCover(source);
      this.renderedFrame = representative;
      this.dismissLoader();
      this.updateDebug();
    } else {
      await this.preloadOpeningFrames();
    }

    window.addEventListener('scroll', this.onScroll, { passive: true });
    window.addEventListener('resize', this.onResize, { passive: true });
    document.addEventListener('visibilitychange', this.onVisibilityChange);

    if (window.__scrollSequenceDebug) window.__scrollSequenceDebug.ready = true;
    this.updateDebug();
  }

  destroy(): void {
    this.destroyed = true;
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('resize', this.onResize);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.headerResizeObserver?.disconnect();

    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.idlePrefetchHandle !== null) {
      if ('cancelIdleCallback' in window) (window as any).cancelIdleCallback(this.idlePrefetchHandle);
      else clearTimeout(this.idlePrefetchHandle);
    }

    for (const entry of this.cache.values()) this.closeDecodedSource(entry.source);
    this.cache.clear();
  }

  private isMobile(): boolean {
    return window.matchMedia('(max-width: 767px)').matches;
  }

  private updateRuntimeLimits(): void {
    const saveData = Boolean(this.connection?.saveData);
    this.cacheLimit = saveData ? 8 : this.isMobile() ? 10 : 18;
    this.prefetchConcurrency = saveData ? 1 : this.isMobile() ? 2 : 3;
  }

  private measureHeader(): void {
    const header = document.querySelector<HTMLElement>('#site-header');
    this.headerOffset = header ? Math.round(header.getBoundingClientRect().height) : 0;
    this.story.style.setProperty('--header-offset', `${this.headerOffset}px`);
  }

  private observeHeader(): void {
    const header = document.querySelector<HTMLElement>('#site-header');
    if (!header || !('ResizeObserver' in window)) return;
    this.headerResizeObserver = new ResizeObserver(() => {
      this.measureHeader();
      this.resizePending = true;
      this.requestTick();
    });
    this.headerResizeObserver.observe(header);
  }

  private frameUrl(index: number): string {
    if (!this.manifest) throw new Error('Frame manifest is not ready.');
    const relativePath = `/${this.manifest.files[index]}`;
    const base = String(this.userConfig.assetBaseUrl ?? '').trim();
    if (!base) return relativePath;
    const normalizedBase = base.endsWith('/') ? base : `${base}/`;
    return new URL(this.manifest.files[index], normalizedBase).href;
  }

  private updateDebug(): void {
    const debug = window.__scrollSequenceDebug;
    if (!debug || !this.manifest) return;
    debug.targetFrame = this.targetFrame;
    debug.renderedFrame = this.renderedFrame;
    debug.cacheSize = this.cache.size;
    debug.cacheLimit = this.cacheLimit;
    debug.requestedCount = this.requestedFrames.size;
    debug.maxRequestedFrame = this.requestedFrames.size ? Math.max(...this.requestedFrames) : -1;
    debug.prefetchQueueSize = this.prefetchQueue.size;
    debug.prefetchActive = this.prefetchActive;
    debug.networkQueueSize = this.networkQueue.size;
    debug.networkActive = this.networkActive;
    debug.warmedCount = this.warmed.size;
  }

  private resizeCanvas(): void {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    this.resizePending = false;
    if (this.renderedFrame >= 0) this.renderFrame(this.renderedFrame, true);
  }

  private drawCover(source: DecodedSource): void {
    const sourceWidth = source.width;
    const sourceHeight = source.height;
    const canvasWidth = this.canvas.width;
    const canvasHeight = this.canvas.height;
    const scale = Math.max(canvasWidth / sourceWidth, canvasHeight / sourceHeight);
    const drawWidth = sourceWidth * scale;
    const drawHeight = sourceHeight * scale;
    const drawX = (canvasWidth - drawWidth) * 0.5;
    const drawY = (canvasHeight - drawHeight) * 0.5;

    this.context.fillStyle = '#000';
    this.context.fillRect(0, 0, canvasWidth, canvasHeight);
    this.context.imageSmoothingEnabled = true;
    this.context.imageSmoothingQuality = 'high';
    this.context.drawImage(source, drawX, drawY, drawWidth, drawHeight);

    if (window.__scrollSequenceDebug) {
      window.__scrollSequenceDebug.draw = {
        sourceWidth,
        sourceHeight,
        canvasWidth,
        canvasHeight,
        drawWidth,
        drawHeight,
        drawX,
        drawY,
      };
    }
  }

  private touchCache(index: number, source: DecodedSource): void {
    this.cache.set(index, { source, usedAt: ++this.accessCounter });
    this.updateDebug();
  }

  private closeDecodedSource(source: DecodedSource): void {
    source.close?.();
  }

  private evictFrames(): void {
    if (!this.manifest || this.cache.size <= this.cacheLimit) return;
    const forward = this.scrollDirection >= 0;
    const rangeStart = this.targetFrame - (forward ? 5 : 10);
    const rangeEnd = this.targetFrame + (forward ? 10 : 5);

    const candidates = [...this.cache.entries()]
      .filter(([index]) => index !== this.renderedFrame && (index < rangeStart || index > rangeEnd))
      .sort((a, b) => a[1].usedAt - b[1].usedAt);

    while (this.cache.size > this.cacheLimit && candidates.length) {
      const candidate = candidates.shift();
      if (!candidate) break;
      const [index, entry] = candidate;
      this.closeDecodedSource(entry.source);
      this.cache.delete(index);
    }

    if (this.cache.size > this.cacheLimit) {
      const overflow = [...this.cache.entries()]
        .filter(([index]) => index !== this.renderedFrame && index !== this.targetFrame)
        .sort((a, b) => a[1].usedAt - b[1].usedAt);
      while (this.cache.size > this.cacheLimit && overflow.length) {
        const candidate = overflow.shift();
        if (!candidate) break;
        const [index, entry] = candidate;
        this.closeDecodedSource(entry.source);
        this.cache.delete(index);
      }
    }
    this.updateDebug();
  }

  private async decodeBlob(blob: Blob): Promise<DecodedSource> {
    if ('createImageBitmap' in window) {
      return createImageBitmap(blob, {
        premultiplyAlpha: 'none',
        colorSpaceConversion: 'default',
      }) as Promise<ImageBitmap>;
    }

    return new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      const objectUrl = URL.createObjectURL(blob);
      image.onload = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(image);
      };
      image.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Image decode failed.'));
      };
      image.src = objectUrl;
    });
  }

  private isAbortError(error: unknown): boolean {
    return error instanceof DOMException && error.name === 'AbortError';
  }

  private reportLoadError(error: unknown): void {
    if (!this.isAbortError(error)) console.error(error);
  }

  private selectNetworkRequest(): NetworkRequest | null {
    let selected: NetworkRequest | null = null;
    for (const request of this.networkQueue.values()) {
      if (!selected) {
        selected = request;
        continue;
      }
      if (request.urgent !== selected.urgent) {
        if (request.urgent) selected = request;
        continue;
      }
      const requestDistance = Math.abs(request.index - this.targetFrame);
      const selectedDistance = Math.abs(selected.index - this.targetFrame);
      if (requestDistance < selectedDistance) selected = request;
    }
    return selected;
  }

  private pumpNetworkQueue(): void {
    if (this.destroyed || document.hidden) return;
    while (this.networkActive < this.networkLimit && this.networkQueue.size) {
      const request = this.selectNetworkRequest();
      if (!request) return;
      this.networkQueue.delete(request.index);
      this.networkActive += 1;
      this.requestedFrames.add(request.index);
      this.updateDebug();

      fetch(this.frameUrl(request.index), { cache: 'force-cache' })
        .then((response) => {
          if (!response.ok) throw new Error(`Frame ${request.index} failed with HTTP ${response.status}.`);
          return response.blob();
        })
        .then(request.resolve, request.reject)
        .finally(() => {
          this.blobPending.delete(request.index);
          this.networkActive -= 1;
          this.updateDebug();
          this.pumpNetworkQueue();
        });
    }
  }

  private pruneNetworkQueue(): void {
    if (!this.manifest) return;
    const maximumDistance = this.isMobile() ? 24 : 36;
    for (const [index, request] of this.networkQueue) {
      const keepOpeningFrame = this.targetFrame <= this.initialBatchEnd && index <= this.initialBatchEnd;
      if (keepOpeningFrame || Math.abs(index - this.targetFrame) <= maximumDistance) continue;
      this.networkQueue.delete(index);
      this.blobPending.delete(index);
      request.reject(new DOMException('Superseded by a newer scroll target.', 'AbortError'));
    }
    this.updateDebug();
  }

  private getFrameBlob(index: number, urgent = false): Promise<Blob> {
    if (!this.manifest) return Promise.reject(new Error('Frame manifest is not ready.'));
    const safeIndex = clamp(Math.round(index), 0, this.manifest.lastFrame);
    const pending = this.blobPending.get(safeIndex);
    if (pending) {
      const queued = this.networkQueue.get(safeIndex);
      if (urgent && queued) queued.urgent = true;
      this.pumpNetworkQueue();
      return pending;
    }

    let resolvePromise!: (blob: Blob) => void;
    let rejectPromise!: (reason?: unknown) => void;
    const promise = new Promise<Blob>((resolve, reject) => {
      resolvePromise = resolve;
      rejectPromise = reject;
    });

    this.blobPending.set(safeIndex, promise);
    this.networkQueue.set(safeIndex, {
      index: safeIndex,
      urgent,
      resolve: resolvePromise,
      reject: rejectPromise,
    });
    this.pumpNetworkQueue();
    this.updateDebug();
    return promise;
  }

  private markInitialDecoded(index: number): void {
    if (index > this.initialBatchEnd || this.initialDecoded.has(index)) return;
    this.initialDecoded.add(index);
    const progress = clamp(this.initialDecoded.size / this.initialRequired, 0, 1);
    this.loaderProgress.style.transform = `scaleX(${progress})`;
    this.loader.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
    if (this.initialDecoded.size >= this.initialRequired) this.dismissLoader();
  }

  private dismissLoader(): void {
    if (this.loaderDismissed) return;
    this.loaderDismissed = true;
    this.loader.dataset.hidden = 'true';
  }

  private async loadFrame(index: number, options: { initial?: boolean } = {}): Promise<DecodedSource> {
    if (!this.manifest) throw new Error('Frame manifest is not ready.');
    const safeIndex = clamp(Math.round(index), 0, this.manifest.lastFrame);
    const cached = this.cache.get(safeIndex);
    if (cached) {
      cached.usedAt = ++this.accessCounter;
      if (options.initial) this.markInitialDecoded(safeIndex);
      return cached.source;
    }

    const pending = this.decodePending.get(safeIndex);
    if (pending) return pending;

    const promise = this.getFrameBlob(safeIndex)
      .then((blob) => this.decodeBlob(blob))
      .then((source) => {
        this.touchCache(safeIndex, source);
        if (options.initial) this.markInitialDecoded(safeIndex);
        this.evictFrames();
        if (safeIndex === this.targetFrame || this.renderedFrame < 0) this.requestTick();
        return source;
      })
      .finally(() => {
        this.decodePending.delete(safeIndex);
        this.updateDebug();
      });

    this.decodePending.set(safeIndex, promise);
    return promise;
  }

  private queuePrefetch(index: number, priority: number): void {
    if (!this.manifest) return;
    const safeIndex = Math.round(index);
    if (safeIndex < 0 || safeIndex > this.manifest.lastFrame) return;
    if (
      this.cache.has(safeIndex) ||
      this.decodePending.has(safeIndex) ||
      this.blobPending.has(safeIndex) ||
      this.warmed.has(safeIndex)
    ) return;

    const currentPriority = this.prefetchQueue.get(safeIndex);
    if (currentPriority === undefined || priority < currentPriority) {
      this.prefetchQueue.set(safeIndex, priority);
    }
    this.pumpPrefetchQueue();
  }

  private nextPrefetchEntry(): [number, number] | null {
    let selectedIndex: number | null = null;
    let selectedPriority = Number.POSITIVE_INFINITY;
    for (const [index, priority] of this.prefetchQueue) {
      if (priority < selectedPriority) {
        selectedIndex = index;
        selectedPriority = priority;
      }
    }
    return selectedIndex === null ? null : [selectedIndex, selectedPriority];
  }

  private pumpPrefetchQueue(): void {
    if (document.hidden || this.destroyed) return;
    while (this.prefetchActive < this.prefetchConcurrency && this.prefetchQueue.size) {
      const entry = this.nextPrefetchEntry();
      if (!entry) return;
      const [index] = entry;
      this.prefetchQueue.delete(index);
      this.prefetchActive += 1;
      this.updateDebug();

      this.getFrameBlob(index, false)
        .then(() => this.warmed.add(index))
        .catch((error: unknown) => this.reportLoadError(error))
        .finally(() => {
          this.prefetchActive -= 1;
          this.updateDebug();
          this.pumpPrefetchQueue();
        });
    }
  }

  private prunePrefetchQueue(): void {
    if (!this.manifest) return;
    const forward = this.scrollDirection >= 0;
    const ahead = this.isMobile() ? 32 : 48;
    const behind = this.isMobile() ? 8 : 12;
    const rangeStart = forward ? this.targetFrame - behind : this.targetFrame - ahead;
    const rangeEnd = forward ? this.targetFrame + ahead : this.targetFrame + behind;

    for (const index of this.prefetchQueue.keys()) {
      const isOpeningBatch = index <= this.initialBatchEnd;
      if (!isOpeningBatch && (index < rangeStart || index > rangeEnd)) {
        this.prefetchQueue.delete(index);
      }
    }
    this.updateDebug();
  }

  private schedulePrefetchWindow(index: number): void {
    const direction = this.scrollDirection >= 0 ? 1 : -1;
    const ahead = this.isMobile() ? 32 : 48;
    const behind = this.isMobile() ? 8 : 12;

    for (let distance = 1; distance <= 12; distance += 1) {
      this.queuePrefetch(index + direction * distance, distance);
    }
    for (let distance = 1; distance <= behind; distance += 1) {
      this.queuePrefetch(index - direction * distance, 100 + distance);
    }

    const enqueueFarFrames = () => {
      this.idlePrefetchHandle = null;
      for (let distance = 13; distance <= ahead; distance += 1) {
        this.queuePrefetch(index + direction * distance, 200 + distance);
      }
    };

    if (this.idlePrefetchHandle !== null) {
      if ('cancelIdleCallback' in window) (window as any).cancelIdleCallback(this.idlePrefetchHandle);
      else clearTimeout(this.idlePrefetchHandle);
    }

    if ('requestIdleCallback' in window) {
      this.idlePrefetchHandle = (window as any).requestIdleCallback(enqueueFarFrames, { timeout: 500 });
    } else {
      this.idlePrefetchHandle = setTimeout(enqueueFarFrames, 80) as any;
    }

    this.prunePrefetchQueue();
  }

  private scheduleDecodedNeighborhood(index: number): void {
    if (!this.manifest) return;
    const direction = this.scrollDirection >= 0 ? 1 : -1;
    const priorities = [
      index,
      index + direction,
      index - direction,
      index + direction * 2,
    ];
    for (const candidate of priorities) {
      if (candidate >= 0 && candidate <= this.manifest.lastFrame) {
        void this.loadFrame(candidate).catch((error: unknown) => this.reportLoadError(error));
      }
    }
  }

  private nearestLoadedFrame(index: number): number | undefined {
    if (this.cache.has(index)) return index;
    for (let distance = 1; distance <= this.cacheLimit + 4; distance += 1) {
      const backward = index - distance;
      const forward = index + distance;
      if (this.scrollDirection >= 0) {
        if (this.cache.has(forward)) return forward;
        if (this.cache.has(backward)) return backward;
      } else {
        if (this.cache.has(backward)) return backward;
        if (this.cache.has(forward)) return forward;
      }
    }
    if (this.cache.has(this.renderedFrame)) return this.renderedFrame;
    return this.cache.keys().next().value;
  }

  private renderFrame(index: number, force = false): boolean {
    const entry = this.cache.get(index);
    if (!entry || (!force && this.renderedFrame === index)) return false;
    entry.usedAt = ++this.accessCounter;
    this.drawCover(entry.source);
    this.renderedFrame = index;
    this.updateDebug();
    return true;
  }

  private updateTargetFromScroll(): void {
    if (this.reducedMotion || !this.manifest) return;
    const storyRect = this.story.getBoundingClientRect();
    const storyTop = window.scrollY + storyRect.top;
    const sceneHeight = this.sticky.getBoundingClientRect().height;
    const scrollStart = storyTop - this.headerOffset;
    const scrollable = Math.max(1, this.story.offsetHeight - sceneHeight);
    const progress = clamp((window.scrollY - scrollStart) / scrollable, 0, 1);
    const nextTarget = Math.round(progress * this.manifest.lastFrame);

    if (window.__scrollSequenceDebug) window.__scrollSequenceDebug.progress = progress;

    if (nextTarget !== this.targetFrame) {
      const frameDelta = nextTarget - this.targetFrame;
      this.scrollDirection = frameDelta > 0 ? 1 : -1;
      this.targetFrame = nextTarget;
      this.pruneNetworkQueue();

      // A fast wheel gesture, scrollbar drag, anchor jump, or restored scroll position can
      // move across many frames at once. Prioritize the destination rather than decoding
      // every intermediate frame, which would waste bandwidth and delay visual feedback.
      if (Math.abs(frameDelta) > 18) {
        this.smoothFrame = nextTarget;
        this.prefetchQueue.clear();
        if (this.idlePrefetchHandle !== null) {
          if ('cancelIdleCallback' in window) (window as any).cancelIdleCallback(this.idlePrefetchHandle);
          else clearTimeout(this.idlePrefetchHandle);
          this.idlePrefetchHandle = null;
        }
      }

      this.scheduleDecodedNeighborhood(nextTarget);
      this.schedulePrefetchWindow(nextTarget);
      this.evictFrames();
      this.updateDebug();
    }
  }

  private tick = () => {
    this.rafId = 0;
    if (this.destroyed || !this.manifest) return;
    if (this.resizePending) this.resizeCanvas();
    this.updateTargetFromScroll();

    const difference = this.targetFrame - this.smoothFrame;
    const smoothing = 0.26;
    this.smoothFrame = Math.abs(difference) > 18
      ? this.targetFrame
      : Math.abs(difference) < 0.08
        ? this.targetFrame
        : this.smoothFrame + difference * smoothing;
    const desiredFrame = clamp(Math.round(this.smoothFrame), 0, this.manifest.lastFrame);

    this.scheduleDecodedNeighborhood(desiredFrame);
    const drawableFrame = this.nearestLoadedFrame(desiredFrame);
    if (drawableFrame !== undefined) this.renderFrame(drawableFrame);

    if (Math.abs(this.targetFrame - this.smoothFrame) >= 0.08 || this.decodePending.has(this.targetFrame)) {
      this.requestTick();
    }
  };

  private requestTick(): void {
    if (!this.rafId) this.rafId = requestAnimationFrame(this.tick);
  }

  private async preloadOpeningFrames(): Promise<void> {
    if (!this.manifest) return;
    this.initialRequired = Math.min(8, this.manifest.frameCount);
    this.initialBatchEnd = Math.min(30, this.manifest.lastFrame);

    const firstSource = await this.loadFrame(0, { initial: true });
    this.resizeCanvas();
    this.drawCover(firstSource);
    this.renderedFrame = 0;
    this.updateDebug();

    const decodedQueue = Array.from({ length: Math.max(0, this.initialRequired - 1) }, (_, index) => index + 1);
    const workers = Array.from({ length: Math.min(3, decodedQueue.length) }, async () => {
      while (decodedQueue.length) {
        const index = decodedQueue.shift();
        if (index !== undefined) await this.loadFrame(index, { initial: true }).catch((error: unknown) => this.reportLoadError(error));
      }
    });
    void Promise.all(workers);

    for (let index = 0; index <= this.initialBatchEnd; index += 1) {
      this.queuePrefetch(index, 20 + index);
    }
    this.schedulePrefetchWindow(0);
    this.requestTick();
  }
}
