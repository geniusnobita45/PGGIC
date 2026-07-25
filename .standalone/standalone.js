
(() => {
  'use strict';
  const Fragment = Symbol('Fragment');
  const hookStore = new Map();
  let currentHookPath = '';
  let currentHookIndex = 0;
  let rootElement = null;
  let rootContainer = null;
  let renderQueued = false;
  let pendingEffects = [];

  function flattenChildren(input, output = []) {
    for (const child of input) {
      if (Array.isArray(child)) flattenChildren(child, output);
      else if (child !== null && child !== undefined && child !== false && child !== true) output.push(child);
    }
    return output;
  }

  function createElement(type, props, ...children) {
    return { type, props: { ...(props || {}), children: flattenChildren(children) } };
  }

  function useState(initialValue) {
    const key = currentHookPath + ':' + currentHookIndex++;
    if (!hookStore.has(key)) {
      hookStore.set(key, typeof initialValue === 'function' ? initialValue() : initialValue);
    }
    const setState = (nextValue) => {
      const previous = hookStore.get(key);
      const next = typeof nextValue === 'function' ? nextValue(previous) : nextValue;
      if (!Object.is(previous, next)) {
        hookStore.set(key, next);
        scheduleRender();
      }
    };
    return [hookStore.get(key), setState];
  }

  function useRef(initialValue) {
    const key = currentHookPath + ':' + currentHookIndex++;
    if (!hookStore.has(key)) hookStore.set(key, { current: initialValue });
    return hookStore.get(key);
  }

  function useEffect(effect, dependencies) {
    const key = currentHookPath + ':' + currentHookIndex++;
    const previous = hookStore.get(key);
    const changed = !previous || !dependencies || !previous.dependencies ||
      dependencies.length !== previous.dependencies.length ||
      dependencies.some((value, index) => !Object.is(value, previous.dependencies[index]));
    pendingEffects.push({ key, effect, dependencies, changed, previous });
  }

  function setProperty(element, name, value) {
    if (name === 'children' || name === 'key') return;
    if (name === 'ref') {
      if (typeof value === 'function') value(element);
      else if (value && typeof value === 'object') value.current = element;
      return;
    }
    if (name === 'className') {
      element.setAttribute('class', value || '');
      return;
    }
    if (name === 'htmlFor') {
      element.setAttribute('for', value);
      return;
    }
    if (name === 'style' && value && typeof value === 'object') {
      Object.assign(element.style, value);
      return;
    }
    if (name.startsWith('on') && typeof value === 'function') {
      element.addEventListener(name.slice(2).toLowerCase(), value);
      return;
    }
    if (value === false || value === null || value === undefined) return;
    if (value === true) {
      element.setAttribute(name, '');
      if (name in element) {
        try { element[name] = true; } catch {}
      }
      return;
    }
    if (name === 'value' || name === 'checked' || name === 'selected') {
      try { element[name] = value; } catch { element.setAttribute(name, String(value)); }
      return;
    }
    const svgMap = {
      strokeWidth: 'stroke-width', strokeLinecap: 'stroke-linecap', strokeLinejoin: 'stroke-linejoin',
      fillRule: 'fill-rule', clipRule: 'clip-rule', viewBox: 'viewBox', tabIndex: 'tabindex',
    };
    element.setAttribute(svgMap[name] || name, String(value));
  }

  function renderVNode(vnode, parentPath = '0', childIndex = 0) {
    if (vnode === null || vnode === undefined || vnode === false || vnode === true) return document.createComment('');
    if (typeof vnode === 'string' || typeof vnode === 'number') return document.createTextNode(String(vnode));
    if (Array.isArray(vnode)) {
      const fragment = document.createDocumentFragment();
      vnode.forEach((child, index) => fragment.appendChild(renderVNode(child, parentPath, index)));
      return fragment;
    }
    const { type, props = {} } = vnode;
    const path = parentPath + '.' + childIndex + ':' + (typeof type === 'function' ? (type.displayName || type.name || 'Component') : String(type));
    if (type === Fragment) {
      const fragment = document.createDocumentFragment();
      flattenChildren(props.children || []).forEach((child, index) => fragment.appendChild(renderVNode(child, path, index)));
      return fragment;
    }
    if (typeof type === 'function') {
      const previousPath = currentHookPath;
      const previousIndex = currentHookIndex;
      currentHookPath = path;
      currentHookIndex = 0;
      let output;
      try { output = type(props); }
      finally { currentHookPath = previousPath; currentHookIndex = previousIndex; }
      return renderVNode(output, path, 0);
    }
    const svgTags = new Set(['svg', 'path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'g']);
    const element = svgTags.has(type)
      ? document.createElementNS('http://www.w3.org/2000/svg', type)
      : document.createElement(type);
    for (const [name, value] of Object.entries(props)) setProperty(element, name, value);
    flattenChildren(props.children || []).forEach((child, index) => element.appendChild(renderVNode(child, path, index)));
    return element;
  }

  function flushEffects() {
    const effects = pendingEffects;
    pendingEffects = [];
    for (const item of effects) {
      if (!item.changed) continue;
      try { item.previous?.cleanup?.(); } catch (error) { console.error(error); }
      let cleanup;
      try { cleanup = item.effect(); } catch (error) { console.error(error); }
      hookStore.set(item.key, { dependencies: item.dependencies, cleanup: typeof cleanup === 'function' ? cleanup : undefined });
    }
  }

  function performRender() {
    renderQueued = false;
    if (!rootContainer) return;
    pendingEffects = [];
    const next = renderVNode(rootElement);
    rootContainer.replaceChildren(next);
    queueMicrotask(flushEffects);
  }

  function scheduleRender() {
    if (renderQueued) return;
    renderQueued = true;
    queueMicrotask(performRender);
  }

  const React = { createElement, Fragment, StrictMode: Fragment, useState, useEffect, useRef, __esModule: true };
  React.default = React;

  function createRoot(container) {
    return {
      render(element) {
        rootElement = element;
        rootContainer = container;
        performRender();
      },
    };
  }

  function Icon(props = {}) {
    const { className = '', size, strokeWidth = 2, ...rest } = props;
    return createElement('svg', {
      className,
      width: size || 24,
      height: size || 24,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      'aria-hidden': rest['aria-label'] ? undefined : 'true',
      ...rest,
    },
      createElement('circle', { cx: 12, cy: 12, r: 8 }),
      createElement('path', { d: 'M8.5 12h7M12 8.5v7' }),
    );
  }

  const lucide = new Proxy({ __esModule: true }, {
    get(target, property) {
      if (property in target) return target[property];
      return Icon;
    },
  });

  const modules = Object.create(null);
  const cache = Object.create(null);
  function normalize(parts) {
    const output = [];
    for (const part of parts) {
      if (!part || part === '.') continue;
      if (part === '..') output.pop(); else output.push(part);
    }
    return '/' + output.join('/');
  }
  function resolve(request, from) {
    if (request === 'react' || request === 'react-dom/client' || request === 'lucide-react') return request;
    if (request.endsWith('.css')) return request;
    if (request.startsWith('.')) {
      const base = from.slice(0, from.lastIndexOf('/'));
      return normalize((base + '/' + request).split('/')).replace(/\.(js|ts|tsx)$/, '');
    }
    return request;
  }
  function load(id, from = '/src/main') {
    const resolved = resolve(id, from);
    if (resolved === 'react') return React;
    if (resolved === 'react-dom/client') return { __esModule: true, createRoot };
    if (resolved === 'lucide-react') return lucide;
    if (resolved.endsWith('.css')) return {};
    if (cache[resolved]) return cache[resolved].exports;
    const factory = modules[resolved];
    if (!factory) throw new Error('Module not found: ' + resolved + ' (from ' + from + ')');
    const module = { exports: {} };
    cache[resolved] = module;
    factory(module, module.exports, (request) => load(request, resolved));
    return module.exports;
  }

modules["/src/App"] = function(module, exports, require) {
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = App;
const react_1 = __importStar(require("react"));
const Header_1 = require("./components/Header");
const Footer_1 = require("./components/Footer");
const HomePage_1 = require("./views/HomePage");
const AboutUsPage_1 = require("./views/AboutUsPage");
const AcademicsPage_1 = require("./views/AcademicsPage");
const CampusLifePage_1 = require("./views/CampusLifePage");
const FacilitiesGalleryPage_1 = require("./views/FacilitiesGalleryPage");
const AdmissionsPage_1 = require("./views/AdmissionsPage");
const ContactUsPage_1 = require("./views/ContactUsPage");
const ApplyModal_1 = require("./components/ApplyModal");
const ProspectusModal_1 = require("./components/ProspectusModal");
const VirtualTourModal_1 = require("./components/VirtualTourModal");
const ImageLightboxModal_1 = require("./components/ImageLightboxModal");
function App() {
    const [activeTab, setActiveTab] = (0, react_1.useState)('home');
    const [applyModalOpen, setApplyModalOpen] = (0, react_1.useState)(false);
    const [prospectusModalOpen, setProspectusModalOpen] = (0, react_1.useState)(false);
    const [virtualTourOpen, setVirtualTourOpen] = (0, react_1.useState)(false);
    const [selectedImage, setSelectedImage] = (0, react_1.useState)(null);
    // Scroll to top whenever tab changes
    (0, react_1.useEffect)(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [activeTab]);
    const handleSelectImage = (title, src) => {
        setSelectedImage({ title, src });
    };
    return (react_1.default.createElement("div", { className: "min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-amber-400 selection:text-slate-900" },
        react_1.default.createElement(Header_1.Header, { activeTab: activeTab, setActiveTab: setActiveTab, onOpenApplyModal: () => setApplyModalOpen(true) }),
        react_1.default.createElement("main", { className: "flex-1" },
            activeTab === 'home' && (react_1.default.createElement(HomePage_1.HomePage, { setActiveTab: setActiveTab, onOpenApplyModal: () => setApplyModalOpen(true), onOpenVirtualTour: () => setVirtualTourOpen(true), onSelectImage: handleSelectImage })),
            activeTab === 'about' && (react_1.default.createElement(AboutUsPage_1.AboutUsPage, { setActiveTab: setActiveTab, onOpenApplyModal: () => setApplyModalOpen(true) })),
            activeTab === 'academics' && (react_1.default.createElement(AcademicsPage_1.AcademicsPage, { setActiveTab: setActiveTab, onOpenApplyModal: () => setApplyModalOpen(true) })),
            activeTab === 'admissions' && (react_1.default.createElement(AdmissionsPage_1.AdmissionsPage, { onOpenApplyModal: () => setApplyModalOpen(true), onOpenProspectus: () => setProspectusModalOpen(true) })),
            activeTab === 'campus-life' && (react_1.default.createElement(CampusLifePage_1.CampusLifePage, { setActiveTab: setActiveTab, onOpenApplyModal: () => setApplyModalOpen(true), onSelectImage: handleSelectImage })),
            (activeTab === 'facilities' || activeTab === 'gallery') && (react_1.default.createElement(FacilitiesGalleryPage_1.FacilitiesGalleryPage, { setActiveTab: setActiveTab, onOpenApplyModal: () => setApplyModalOpen(true), onSelectImage: handleSelectImage })),
            activeTab === 'contact' && (react_1.default.createElement(ContactUsPage_1.ContactUsPage, { setActiveTab: setActiveTab, onOpenApplyModal: () => setApplyModalOpen(true) }))),
        react_1.default.createElement(Footer_1.Footer, { setActiveTab: setActiveTab }),
        react_1.default.createElement(ApplyModal_1.ApplyModal, { isOpen: applyModalOpen, onClose: () => setApplyModalOpen(false) }),
        react_1.default.createElement(ProspectusModal_1.ProspectusModal, { isOpen: prospectusModalOpen, onClose: () => setProspectusModalOpen(false) }),
        react_1.default.createElement(VirtualTourModal_1.VirtualTourModal, { isOpen: virtualTourOpen, onClose: () => setVirtualTourOpen(false) }),
        react_1.default.createElement(ImageLightboxModal_1.ImageLightboxModal, { isOpen: !!selectedImage, onClose: () => setSelectedImage(null), title: selectedImage?.title || 'Gallery Preview', imageSrc: selectedImage?.src || '' })));
}

};
modules["/src/animation/frameSequence"] = function(module, exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FrameSequencePlayer = void 0;
const clamp = (value, minimum, maximum) => Math.min(maximum, Math.max(minimum, value));
class FrameSequencePlayer {
    constructor(elements) {
        this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.connection = navigator.connection;
        this.userConfig = window.SCROLL_SEQUENCE_CONFIG ?? {};
        this.manifest = null;
        this.targetFrame = 0;
        this.smoothFrame = 0;
        this.renderedFrame = -1;
        this.lastScrollY = window.scrollY;
        this.scrollDirection = 1;
        this.rafId = 0;
        this.resizePending = true;
        this.destroyed = false;
        this.headerOffset = 0;
        this.cacheLimit = 18;
        this.cache = new Map();
        this.decodePending = new Map();
        this.accessCounter = 0;
        this.blobPending = new Map();
        this.networkQueue = new Map();
        this.networkActive = 0;
        this.networkLimit = 4;
        this.warmed = new Set();
        this.prefetchQueue = new Map();
        this.prefetchActive = 0;
        this.prefetchConcurrency = 3;
        this.idlePrefetchHandle = null;
        this.requestedFrames = new Set();
        this.initialDecoded = new Set();
        this.initialRequired = 8;
        this.initialBatchEnd = 30;
        this.loaderDismissed = false;
        this.headerResizeObserver = null;
        this.onScroll = () => {
            const currentY = window.scrollY;
            this.scrollDirection = currentY >= this.lastScrollY ? 1 : -1;
            this.lastScrollY = currentY;
            this.requestTick();
        };
        this.onResize = () => {
            this.resizePending = true;
            this.updateRuntimeLimits();
            this.measureHeader();
            this.evictFrames();
            this.requestTick();
        };
        this.onVisibilityChange = () => {
            if (!document.hidden) {
                this.pumpNetworkQueue();
                this.pumpPrefetchQueue();
                this.requestTick();
            }
        };
        this.tick = () => {
            this.rafId = 0;
            if (this.destroyed || !this.manifest)
                return;
            if (this.resizePending)
                this.resizeCanvas();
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
            if (drawableFrame !== undefined)
                this.renderFrame(drawableFrame);
            if (Math.abs(this.targetFrame - this.smoothFrame) >= 0.08 || this.decodePending.has(this.targetFrame)) {
                this.requestTick();
            }
        };
        this.story = elements.story;
        this.sticky = elements.sticky;
        this.canvas = elements.canvas;
        this.loader = elements.loader;
        this.loaderProgress = elements.loaderProgress;
        const context = this.canvas.getContext('2d', {
            alpha: false,
            desynchronized: true,
        });
        if (!context)
            throw new Error('Canvas 2D is unavailable.');
        this.context = context;
    }
    async initialize() {
        this.updateRuntimeLimits();
        this.measureHeader();
        this.observeHeader();
        const response = await fetch('/frames-manifest.json', { cache: 'no-cache' });
        if (!response.ok)
            throw new Error(`Frame manifest failed with HTTP ${response.status}.`);
        const manifest = (await response.json());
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
        }
        else {
            await this.preloadOpeningFrames();
        }
        window.addEventListener('scroll', this.onScroll, { passive: true });
        window.addEventListener('resize', this.onResize, { passive: true });
        document.addEventListener('visibilitychange', this.onVisibilityChange);
        if (window.__scrollSequenceDebug)
            window.__scrollSequenceDebug.ready = true;
        this.updateDebug();
    }
    destroy() {
        this.destroyed = true;
        window.removeEventListener('scroll', this.onScroll);
        window.removeEventListener('resize', this.onResize);
        document.removeEventListener('visibilitychange', this.onVisibilityChange);
        this.headerResizeObserver?.disconnect();
        if (this.rafId)
            cancelAnimationFrame(this.rafId);
        if (this.idlePrefetchHandle !== null) {
            if ('cancelIdleCallback' in window)
                window.cancelIdleCallback(this.idlePrefetchHandle);
            else
                window.clearTimeout(this.idlePrefetchHandle);
        }
        for (const entry of this.cache.values())
            this.closeDecodedSource(entry.source);
        this.cache.clear();
    }
    isMobile() {
        return window.matchMedia('(max-width: 767px)').matches;
    }
    updateRuntimeLimits() {
        const saveData = Boolean(this.connection?.saveData);
        this.cacheLimit = saveData ? 8 : this.isMobile() ? 10 : 18;
        this.prefetchConcurrency = saveData ? 1 : this.isMobile() ? 2 : 3;
    }
    measureHeader() {
        const header = document.querySelector('#site-header');
        this.headerOffset = header ? Math.round(header.getBoundingClientRect().height) : 0;
        this.story.style.setProperty('--header-offset', `${this.headerOffset}px`);
    }
    observeHeader() {
        const header = document.querySelector('#site-header');
        if (!header || !('ResizeObserver' in window))
            return;
        this.headerResizeObserver = new ResizeObserver(() => {
            this.measureHeader();
            this.resizePending = true;
            this.requestTick();
        });
        this.headerResizeObserver.observe(header);
    }
    frameUrl(index) {
        if (!this.manifest)
            throw new Error('Frame manifest is not ready.');
        const relativePath = `/${this.manifest.files[index]}`;
        const base = String(this.userConfig.assetBaseUrl ?? '').trim();
        if (!base)
            return relativePath;
        const normalizedBase = base.endsWith('/') ? base : `${base}/`;
        return new URL(this.manifest.files[index], normalizedBase).href;
    }
    updateDebug() {
        const debug = window.__scrollSequenceDebug;
        if (!debug || !this.manifest)
            return;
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
    resizeCanvas() {
        const rect = this.canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const width = Math.max(1, Math.round(rect.width * dpr));
        const height = Math.max(1, Math.round(rect.height * dpr));
        if (this.canvas.width !== width || this.canvas.height !== height) {
            this.canvas.width = width;
            this.canvas.height = height;
        }
        this.resizePending = false;
        if (this.renderedFrame >= 0)
            this.renderFrame(this.renderedFrame, true);
    }
    drawCover(source) {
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
    touchCache(index, source) {
        this.cache.set(index, { source, usedAt: ++this.accessCounter });
        this.updateDebug();
    }
    closeDecodedSource(source) {
        source.close?.();
    }
    evictFrames() {
        if (!this.manifest || this.cache.size <= this.cacheLimit)
            return;
        const forward = this.scrollDirection >= 0;
        const rangeStart = this.targetFrame - (forward ? 5 : 10);
        const rangeEnd = this.targetFrame + (forward ? 10 : 5);
        const candidates = [...this.cache.entries()]
            .filter(([index]) => index !== this.renderedFrame && (index < rangeStart || index > rangeEnd))
            .sort((a, b) => a[1].usedAt - b[1].usedAt);
        while (this.cache.size > this.cacheLimit && candidates.length) {
            const candidate = candidates.shift();
            if (!candidate)
                break;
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
                if (!candidate)
                    break;
                const [index, entry] = candidate;
                this.closeDecodedSource(entry.source);
                this.cache.delete(index);
            }
        }
        this.updateDebug();
    }
    async decodeBlob(blob) {
        if ('createImageBitmap' in window) {
            return createImageBitmap(blob, {
                premultiplyAlpha: 'none',
                colorSpaceConversion: 'default',
            });
        }
        return new Promise((resolve, reject) => {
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
    isAbortError(error) {
        return error instanceof DOMException && error.name === 'AbortError';
    }
    reportLoadError(error) {
        if (!this.isAbortError(error))
            console.error(error);
    }
    selectNetworkRequest() {
        let selected = null;
        for (const request of this.networkQueue.values()) {
            if (!selected) {
                selected = request;
                continue;
            }
            if (request.urgent !== selected.urgent) {
                if (request.urgent)
                    selected = request;
                continue;
            }
            const requestDistance = Math.abs(request.index - this.targetFrame);
            const selectedDistance = Math.abs(selected.index - this.targetFrame);
            if (requestDistance < selectedDistance)
                selected = request;
        }
        return selected;
    }
    pumpNetworkQueue() {
        if (this.destroyed || document.hidden)
            return;
        while (this.networkActive < this.networkLimit && this.networkQueue.size) {
            const request = this.selectNetworkRequest();
            if (!request)
                return;
            this.networkQueue.delete(request.index);
            this.networkActive += 1;
            this.requestedFrames.add(request.index);
            this.updateDebug();
            fetch(this.frameUrl(request.index), { cache: 'force-cache' })
                .then((response) => {
                if (!response.ok)
                    throw new Error(`Frame ${request.index} failed with HTTP ${response.status}.`);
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
    pruneNetworkQueue() {
        if (!this.manifest)
            return;
        const maximumDistance = this.isMobile() ? 24 : 36;
        for (const [index, request] of this.networkQueue) {
            const keepOpeningFrame = this.targetFrame <= this.initialBatchEnd && index <= this.initialBatchEnd;
            if (keepOpeningFrame || Math.abs(index - this.targetFrame) <= maximumDistance)
                continue;
            this.networkQueue.delete(index);
            this.blobPending.delete(index);
            request.reject(new DOMException('Superseded by a newer scroll target.', 'AbortError'));
        }
        this.updateDebug();
    }
    getFrameBlob(index, urgent = false) {
        if (!this.manifest)
            return Promise.reject(new Error('Frame manifest is not ready.'));
        const safeIndex = clamp(Math.round(index), 0, this.manifest.lastFrame);
        const pending = this.blobPending.get(safeIndex);
        if (pending) {
            const queued = this.networkQueue.get(safeIndex);
            if (urgent && queued)
                queued.urgent = true;
            this.pumpNetworkQueue();
            return pending;
        }
        let resolvePromise;
        let rejectPromise;
        const promise = new Promise((resolve, reject) => {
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
    markInitialDecoded(index) {
        if (index > this.initialBatchEnd || this.initialDecoded.has(index))
            return;
        this.initialDecoded.add(index);
        const progress = clamp(this.initialDecoded.size / this.initialRequired, 0, 1);
        this.loaderProgress.style.transform = `scaleX(${progress})`;
        this.loader.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
        if (this.initialDecoded.size >= this.initialRequired)
            this.dismissLoader();
    }
    dismissLoader() {
        if (this.loaderDismissed)
            return;
        this.loaderDismissed = true;
        this.loader.dataset.hidden = 'true';
    }
    async loadFrame(index, options = {}) {
        if (!this.manifest)
            throw new Error('Frame manifest is not ready.');
        const safeIndex = clamp(Math.round(index), 0, this.manifest.lastFrame);
        const cached = this.cache.get(safeIndex);
        if (cached) {
            cached.usedAt = ++this.accessCounter;
            if (options.initial)
                this.markInitialDecoded(safeIndex);
            return cached.source;
        }
        const pending = this.decodePending.get(safeIndex);
        if (pending)
            return pending;
        const promise = this.getFrameBlob(safeIndex)
            .then((blob) => this.decodeBlob(blob))
            .then((source) => {
            this.touchCache(safeIndex, source);
            if (options.initial)
                this.markInitialDecoded(safeIndex);
            this.evictFrames();
            if (safeIndex === this.targetFrame || this.renderedFrame < 0)
                this.requestTick();
            return source;
        })
            .finally(() => {
            this.decodePending.delete(safeIndex);
            this.updateDebug();
        });
        this.decodePending.set(safeIndex, promise);
        return promise;
    }
    queuePrefetch(index, priority) {
        if (!this.manifest)
            return;
        const safeIndex = Math.round(index);
        if (safeIndex < 0 || safeIndex > this.manifest.lastFrame)
            return;
        if (this.cache.has(safeIndex) ||
            this.decodePending.has(safeIndex) ||
            this.blobPending.has(safeIndex) ||
            this.warmed.has(safeIndex))
            return;
        const currentPriority = this.prefetchQueue.get(safeIndex);
        if (currentPriority === undefined || priority < currentPriority) {
            this.prefetchQueue.set(safeIndex, priority);
        }
        this.pumpPrefetchQueue();
    }
    nextPrefetchEntry() {
        let selectedIndex = null;
        let selectedPriority = Number.POSITIVE_INFINITY;
        for (const [index, priority] of this.prefetchQueue) {
            if (priority < selectedPriority) {
                selectedIndex = index;
                selectedPriority = priority;
            }
        }
        return selectedIndex === null ? null : [selectedIndex, selectedPriority];
    }
    pumpPrefetchQueue() {
        if (document.hidden || this.destroyed)
            return;
        while (this.prefetchActive < this.prefetchConcurrency && this.prefetchQueue.size) {
            const entry = this.nextPrefetchEntry();
            if (!entry)
                return;
            const [index] = entry;
            this.prefetchQueue.delete(index);
            this.prefetchActive += 1;
            this.updateDebug();
            this.getFrameBlob(index, false)
                .then(() => this.warmed.add(index))
                .catch((error) => this.reportLoadError(error))
                .finally(() => {
                this.prefetchActive -= 1;
                this.updateDebug();
                this.pumpPrefetchQueue();
            });
        }
    }
    prunePrefetchQueue() {
        if (!this.manifest)
            return;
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
    schedulePrefetchWindow(index) {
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
            if ('cancelIdleCallback' in window)
                window.cancelIdleCallback(this.idlePrefetchHandle);
            else
                window.clearTimeout(this.idlePrefetchHandle);
        }
        if ('requestIdleCallback' in window) {
            this.idlePrefetchHandle = window.requestIdleCallback(enqueueFarFrames, { timeout: 500 });
        }
        else {
            this.idlePrefetchHandle = window.setTimeout(enqueueFarFrames, 80);
        }
        this.prunePrefetchQueue();
    }
    scheduleDecodedNeighborhood(index) {
        if (!this.manifest)
            return;
        const direction = this.scrollDirection >= 0 ? 1 : -1;
        const priorities = [
            index,
            index + direction,
            index - direction,
            index + direction * 2,
        ];
        for (const candidate of priorities) {
            if (candidate >= 0 && candidate <= this.manifest.lastFrame) {
                void this.loadFrame(candidate).catch((error) => this.reportLoadError(error));
            }
        }
    }
    nearestLoadedFrame(index) {
        if (this.cache.has(index))
            return index;
        for (let distance = 1; distance <= this.cacheLimit + 4; distance += 1) {
            const backward = index - distance;
            const forward = index + distance;
            if (this.scrollDirection >= 0) {
                if (this.cache.has(forward))
                    return forward;
                if (this.cache.has(backward))
                    return backward;
            }
            else {
                if (this.cache.has(backward))
                    return backward;
                if (this.cache.has(forward))
                    return forward;
            }
        }
        if (this.cache.has(this.renderedFrame))
            return this.renderedFrame;
        return this.cache.keys().next().value;
    }
    renderFrame(index, force = false) {
        const entry = this.cache.get(index);
        if (!entry || (!force && this.renderedFrame === index))
            return false;
        entry.usedAt = ++this.accessCounter;
        this.drawCover(entry.source);
        this.renderedFrame = index;
        this.updateDebug();
        return true;
    }
    updateTargetFromScroll() {
        if (this.reducedMotion || !this.manifest)
            return;
        const storyRect = this.story.getBoundingClientRect();
        const storyTop = window.scrollY + storyRect.top;
        const sceneHeight = this.sticky.getBoundingClientRect().height;
        const scrollStart = storyTop - this.headerOffset;
        const scrollable = Math.max(1, this.story.offsetHeight - sceneHeight);
        const progress = clamp((window.scrollY - scrollStart) / scrollable, 0, 1);
        const nextTarget = Math.round(progress * this.manifest.lastFrame);
        if (window.__scrollSequenceDebug)
            window.__scrollSequenceDebug.progress = progress;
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
                    if ('cancelIdleCallback' in window)
                        window.cancelIdleCallback(this.idlePrefetchHandle);
                    else
                        window.clearTimeout(this.idlePrefetchHandle);
                    this.idlePrefetchHandle = null;
                }
            }
            this.scheduleDecodedNeighborhood(nextTarget);
            this.schedulePrefetchWindow(nextTarget);
            this.evictFrames();
            this.updateDebug();
        }
    }
    requestTick() {
        if (!this.rafId)
            this.rafId = requestAnimationFrame(this.tick);
    }
    async preloadOpeningFrames() {
        if (!this.manifest)
            return;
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
                if (index !== undefined)
                    await this.loadFrame(index, { initial: true }).catch((error) => this.reportLoadError(error));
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
exports.FrameSequencePlayer = FrameSequencePlayer;

};
modules["/src/components/AdmissionsBanner"] = function(module, exports, require) {
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdmissionsBanner = void 0;
const react_1 = __importDefault(require("react"));
const lucide_react_1 = require("lucide-react");
const AdmissionsBanner = ({ onOpenApplyModal }) => {
    return (react_1.default.createElement("section", { className: "bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 px-4 sm:px-6 lg:px-8 py-7 sm:rounded-xl max-w-7xl mx-auto font-sans shadow-md" },
        react_1.default.createElement("div", { className: "flex flex-col md:flex-row items-center justify-between gap-6" },
            react_1.default.createElement("div", { className: "flex items-center gap-4 text-center md:text-left" },
                react_1.default.createElement("div", { className: "hidden sm:flex w-14 h-14 bg-white/90 rounded-xl items-center justify-center shadow-inner shrink-0 border border-amber-300" },
                    react_1.default.createElement(lucide_react_1.ClipboardCheck, { className: "w-8 h-8 text-amber-600" })),
                react_1.default.createElement("div", null,
                    react_1.default.createElement("span", { className: "text-[11px] font-extrabold uppercase tracking-widest text-slate-800/80 block mb-0.5" }, "ADMISSION INFORMATION"),
                    react_1.default.createElement("h3", { className: "text-xl sm:text-2xl font-serif font-bold text-slate-950 tracking-tight" }, "Confirm Current Availability With The College"))),
            react_1.default.createElement("div", { className: "flex flex-col sm:flex-row items-center gap-4 text-center sm:text-right shrink-0" },
                react_1.default.createElement("p", { className: "text-xs sm:text-sm font-medium text-slate-900 max-w-xs" }, "Public profiles list classes VI\u2013XII. Dates, fees and subjects may change by session."),
                react_1.default.createElement("button", { onClick: onOpenApplyModal, className: "bg-[#081B33] hover:bg-[#031428] text-white font-bold text-sm px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 transition-all transform active:scale-95 group" },
                    react_1.default.createElement("span", null, "Start Enquiry"),
                    react_1.default.createElement(lucide_react_1.ArrowRight, { className: "w-4 h-4 text-amber-400 group-hover:translate-x-1 transition-transform" }))))));
};
exports.AdmissionsBanner = AdmissionsBanner;

};
modules["/src/components/ApplyModal"] = function(module, exports, require) {
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApplyModal = void 0;
const react_1 = __importStar(require("react"));
const lucide_react_1 = require("lucide-react");
const schoolData_1 = require("../data/schoolData");
const initialForm = {
    studentName: '',
    gradeApplying: 'Class VI',
    guardianName: '',
    phone: '',
    currentSchool: '',
    questions: '',
};
const ApplyModal = ({ isOpen, onClose }) => {
    const [step, setStep] = (0, react_1.useState)(1);
    const [prepared, setPrepared] = (0, react_1.useState)(false);
    const [formData, setFormData] = (0, react_1.useState)(initialForm);
    if (!isOpen)
        return null;
    const handleChange = (event) => {
        setFormData((current) => ({ ...current, [event.target.name]: event.target.value }));
    };
    const resetAndClose = () => {
        setStep(1);
        setPrepared(false);
        setFormData(initialForm);
        onClose();
    };
    const handleSubmit = (event) => {
        event.preventDefault();
        setPrepared(true);
    };
    return (react_1.default.createElement("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 animate-fade-in font-sans", role: "dialog", "aria-modal": "true", "aria-labelledby": "admission-enquiry-title" },
        react_1.default.createElement("div", { className: "bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-100 flex flex-col max-h-[90vh]" },
            react_1.default.createElement("div", { className: "bg-[#081B33] text-white p-5 flex items-center justify-between border-b border-slate-800" },
                react_1.default.createElement("div", { className: "flex items-center gap-3" },
                    react_1.default.createElement("div", { className: "w-9 h-9 bg-amber-500 text-slate-950 rounded-lg flex items-center justify-center font-bold font-serif" }, "PG"),
                    react_1.default.createElement("div", null,
                        react_1.default.createElement("h3", { id: "admission-enquiry-title", className: "font-serif text-lg font-bold" }, "Admission Enquiry Notes"),
                        react_1.default.createElement("p", { className: "text-xs text-amber-400" },
                            "Classes ",
                            schoolData_1.SCHOOL_PROFILE.classes,
                            " \u00B7 Front-end prototype"))),
                react_1.default.createElement("button", { onClick: resetAndClose, className: "p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors", "aria-label": "Close enquiry form" },
                    react_1.default.createElement(lucide_react_1.X, { className: "w-5 h-5" }))),
            react_1.default.createElement("div", { className: "p-6 overflow-y-auto space-y-6" }, prepared ? (react_1.default.createElement("div", { className: "py-4 space-y-5" },
                react_1.default.createElement("div", { className: "text-center space-y-3" },
                    react_1.default.createElement("div", { className: "w-16 h-16 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center mx-auto" },
                        react_1.default.createElement(lucide_react_1.CheckCircle2, { className: "w-10 h-10" })),
                    react_1.default.createElement("h3", { className: "text-2xl font-serif font-bold text-slate-900" }, "Enquiry Notes Prepared"),
                    react_1.default.createElement("p", { className: "text-sm text-slate-600 max-w-md mx-auto" }, "No data has been sent. Use this summary when visiting the college or contacting its public Facebook page.")),
                react_1.default.createElement("div", { className: "bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-700 space-y-2" },
                    react_1.default.createElement("p", null,
                        react_1.default.createElement("strong", null, "Student:"),
                        " ",
                        formData.studentName),
                    react_1.default.createElement("p", null,
                        react_1.default.createElement("strong", null, "Class:"),
                        " ",
                        formData.gradeApplying),
                    react_1.default.createElement("p", null,
                        react_1.default.createElement("strong", null, "Guardian:"),
                        " ",
                        formData.guardianName),
                    react_1.default.createElement("p", null,
                        react_1.default.createElement("strong", null, "Phone:"),
                        " ",
                        formData.phone),
                    react_1.default.createElement("p", null,
                        react_1.default.createElement("strong", null, "Current school:"),
                        " ",
                        formData.currentSchool || 'Not provided'),
                    react_1.default.createElement("p", null,
                        react_1.default.createElement("strong", null, "Questions:"),
                        " ",
                        formData.questions || 'Please confirm admission dates, fees, subjects and required documents.')),
                react_1.default.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3" },
                    react_1.default.createElement("a", { href: schoolData_1.SCHOOL_PROFILE.facebook, target: "_blank", rel: "noreferrer", className: "bg-[#081B33] hover:bg-slate-900 text-white font-bold text-xs px-5 py-3 rounded-lg flex items-center justify-center gap-2" },
                        react_1.default.createElement(lucide_react_1.Facebook, { className: "w-4 h-4 text-amber-400" }),
                        " Open Facebook Page"),
                    react_1.default.createElement("a", { href: schoolData_1.SCHOOL_PROFILE.directions, target: "_blank", rel: "noreferrer", className: "border border-slate-300 hover:border-amber-400 text-slate-800 font-bold text-xs px-5 py-3 rounded-lg flex items-center justify-center gap-2" },
                        react_1.default.createElement(lucide_react_1.MapPin, { className: "w-4 h-4 text-amber-600" }),
                        " Open Map Search")),
                react_1.default.createElement("button", { type: "button", onClick: () => setPrepared(false), className: "w-full text-xs font-bold text-amber-700 hover:text-amber-800" }, "Edit enquiry notes"))) : (react_1.default.createElement("form", { onSubmit: handleSubmit, className: "space-y-5" },
                react_1.default.createElement("div", { className: "bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2 text-xs text-amber-950" },
                    react_1.default.createElement(lucide_react_1.AlertCircle, { className: "w-4 h-4 shrink-0 mt-0.5" }),
                    react_1.default.createElement("p", null, "This prototype does not connect to a school database. Confirm all session-specific details directly with the college.")),
                react_1.default.createElement("div", { className: "flex items-center justify-between text-[11px] text-slate-500 border-b border-slate-100 pb-3" },
                    react_1.default.createElement("span", { className: step === 1 ? 'text-amber-700 font-bold' : '' }, "1. Student"),
                    react_1.default.createElement("span", { className: step === 2 ? 'text-amber-700 font-bold' : '' }, "2. Guardian & Questions")),
                step === 1 && (react_1.default.createElement("div", { className: "space-y-4 animate-fade-in" },
                    react_1.default.createElement("div", null,
                        react_1.default.createElement("label", { htmlFor: "student-name", className: "block text-xs font-semibold text-slate-700 mb-1" }, "Student Full Name *"),
                        react_1.default.createElement("div", { className: "relative" },
                            react_1.default.createElement(lucide_react_1.User, { className: "w-4 h-4 text-slate-400 absolute left-3 top-3" }),
                            react_1.default.createElement("input", { id: "student-name", type: "text", name: "studentName", required: true, value: formData.studentName, onChange: handleChange, placeholder: "Student name", className: "w-full pl-10 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" }))),
                    react_1.default.createElement("div", null,
                        react_1.default.createElement("label", { htmlFor: "grade-applying", className: "block text-xs font-semibold text-slate-700 mb-1" }, "Class To Enquire About *"),
                        react_1.default.createElement("div", { className: "relative" },
                            react_1.default.createElement(lucide_react_1.BookOpen, { className: "w-4 h-4 text-slate-400 absolute left-3 top-3" }),
                            react_1.default.createElement("select", { id: "grade-applying", name: "gradeApplying", value: formData.gradeApplying, onChange: handleChange, className: "w-full pl-10 pr-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-amber-400" }, ['VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'].map((grade) => react_1.default.createElement("option", { key: grade },
                                "Class ",
                                grade))))),
                    react_1.default.createElement("div", null,
                        react_1.default.createElement("label", { htmlFor: "current-school", className: "block text-xs font-semibold text-slate-700 mb-1" }, "Current / Previous School"),
                        react_1.default.createElement("input", { id: "current-school", type: "text", name: "currentSchool", value: formData.currentSchool, onChange: handleChange, placeholder: "Optional", className: "w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" })),
                    react_1.default.createElement("div", { className: "flex justify-end pt-2" },
                        react_1.default.createElement("button", { type: "button", onClick: () => setStep(2), disabled: !formData.studentName, className: "bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm px-5 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50" },
                            "Continue ",
                            react_1.default.createElement(lucide_react_1.ArrowRight, { className: "w-4 h-4" }))))),
                step === 2 && (react_1.default.createElement("div", { className: "space-y-4 animate-fade-in" },
                    react_1.default.createElement("div", null,
                        react_1.default.createElement("label", { htmlFor: "guardian-name", className: "block text-xs font-semibold text-slate-700 mb-1" }, "Parent / Guardian Name *"),
                        react_1.default.createElement("input", { id: "guardian-name", type: "text", name: "guardianName", required: true, value: formData.guardianName, onChange: handleChange, placeholder: "Guardian name", className: "w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" })),
                    react_1.default.createElement("div", null,
                        react_1.default.createElement("label", { htmlFor: "guardian-phone", className: "block text-xs font-semibold text-slate-700 mb-1" }, "Phone Number *"),
                        react_1.default.createElement("div", { className: "relative" },
                            react_1.default.createElement(lucide_react_1.Phone, { className: "w-4 h-4 text-slate-400 absolute left-3 top-3" }),
                            react_1.default.createElement("input", { id: "guardian-phone", type: "tel", name: "phone", required: true, value: formData.phone, onChange: handleChange, placeholder: "Phone number", className: "w-full pl-10 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" }))),
                    react_1.default.createElement("div", null,
                        react_1.default.createElement("label", { htmlFor: "enquiry-questions", className: "block text-xs font-semibold text-slate-700 mb-1" }, "Questions To Confirm"),
                        react_1.default.createElement("textarea", { id: "enquiry-questions", name: "questions", rows: 4, value: formData.questions, onChange: handleChange, placeholder: "Admission dates, fees, subjects, documents, facilities...", className: "w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" })),
                    react_1.default.createElement("div", { className: "flex justify-between pt-2" },
                        react_1.default.createElement("button", { type: "button", onClick: () => setStep(1), className: "bg-slate-100 text-slate-700 font-semibold text-sm px-4 py-2 rounded-lg hover:bg-slate-200" }, "Back"),
                        react_1.default.createElement("button", { type: "submit", disabled: !formData.guardianName || !formData.phone, className: "bg-[#081B33] hover:bg-slate-900 text-white font-bold text-sm px-6 py-2.5 rounded-lg flex items-center gap-2 shadow-md disabled:opacity-50" }, "Prepare Summary"))))))))));
};
exports.ApplyModal = ApplyModal;

};
modules["/src/components/Footer"] = function(module, exports, require) {
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Footer = void 0;
const react_1 = __importDefault(require("react"));
const lucide_react_1 = require("lucide-react");
const schoolData_1 = require("../data/schoolData");
const Footer = ({ setActiveTab }) => {
    const currentYear = new Date().getFullYear();
    return (react_1.default.createElement("footer", { className: "bg-[#031428] text-slate-300 pt-16 pb-8 border-t border-slate-800/80 font-sans" },
        react_1.default.createElement("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" },
            react_1.default.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-slate-800" },
                react_1.default.createElement("div", { className: "space-y-4" },
                    react_1.default.createElement("button", { type: "button", onClick: () => setActiveTab('home'), className: "flex items-center gap-3 group text-left" },
                        react_1.default.createElement("div", { className: "w-11 h-11 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full p-[2px]" },
                            react_1.default.createElement("div", { className: "w-full h-full bg-[#031428] rounded-full flex flex-col items-center justify-center border border-amber-300/40" },
                                react_1.default.createElement("span", { className: "font-serif font-black text-amber-400 text-sm" }, "PG"),
                                react_1.default.createElement("span", { className: "text-[6px] text-amber-300 font-bold" }, "IC"))),
                        react_1.default.createElement("div", { className: "flex flex-col" },
                            react_1.default.createElement("span", { className: "font-serif text-sm font-bold text-white tracking-tight leading-tight" }, "PANDIT GURU PRASAD"),
                            react_1.default.createElement("span", { className: "font-serif text-sm font-bold text-white tracking-tight leading-tight" }, "GAYA PRASAD INTER COLLEGE"),
                            react_1.default.createElement("span", { className: "text-[9px] font-bold text-amber-400 tracking-[0.2em] uppercase leading-tight mt-1" }, "NAURANGA \u00B7 KANPUR NAGAR"))),
                    react_1.default.createElement("p", { className: "text-xs leading-relaxed text-slate-400" }, "A co-educational day school serving classes VI\u2013XII in Nauranga, Kanpur Nagar. The website combines verified public profile information with a modern educational presentation."),
                    react_1.default.createElement("a", { href: schoolData_1.SCHOOL_PROFILE.facebook, target: "_blank", rel: "noreferrer", className: "inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-amber-400 transition-colors" },
                        react_1.default.createElement(lucide_react_1.Facebook, { className: "w-4 h-4" }),
                        "Official Facebook page",
                        react_1.default.createElement(lucide_react_1.ExternalLink, { className: "w-3 h-3" }))),
                react_1.default.createElement("div", { className: "space-y-4" },
                    react_1.default.createElement("h4", { className: "text-white font-semibold text-sm tracking-wide" }, "Explore"),
                    react_1.default.createElement("div", { className: "grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-slate-400" }, [
                        ['Home', 'home'],
                        ['About Us', 'about'],
                        ['Academics', 'academics'],
                        ['Admissions', 'admissions'],
                        ['Student Life', 'campus-life'],
                        ['Facilities', 'facilities'],
                        ['Gallery', 'gallery'],
                        ['Contact', 'contact'],
                    ].map(([label, tab]) => (react_1.default.createElement("button", { key: tab, type: "button", onClick: () => setActiveTab(tab), className: "text-left hover:text-amber-400 transition-colors" }, label))))),
                react_1.default.createElement("div", { className: "space-y-4" },
                    react_1.default.createElement("h4", { className: "text-white font-semibold text-sm tracking-wide" }, "College Profile"),
                    react_1.default.createElement("div", { className: "space-y-3 text-xs text-slate-400" },
                        react_1.default.createElement("div", { className: "flex items-start gap-3" },
                            react_1.default.createElement(lucide_react_1.GraduationCap, { className: "w-4 h-4 text-amber-400 shrink-0 mt-0.5" }),
                            react_1.default.createElement("span", null,
                                "Established ",
                                schoolData_1.SCHOOL_PROFILE.established,
                                " \u00B7 Classes ",
                                schoolData_1.SCHOOL_PROFILE.classes)),
                        react_1.default.createElement("div", { className: "flex items-start gap-3" },
                            react_1.default.createElement(lucide_react_1.School, { className: "w-4 h-4 text-amber-400 shrink-0 mt-0.5" }),
                            react_1.default.createElement("span", null,
                                schoolData_1.SCHOOL_PROFILE.type,
                                " \u00B7 UDISE ",
                                schoolData_1.SCHOOL_PROFILE.udise)),
                        react_1.default.createElement("div", { className: "flex items-start gap-3" },
                            react_1.default.createElement(lucide_react_1.MapPin, { className: "w-4 h-4 text-amber-400 shrink-0 mt-0.5" }),
                            react_1.default.createElement("span", null, schoolData_1.SCHOOL_PROFILE.location)))),
                react_1.default.createElement("div", { className: "space-y-4" },
                    react_1.default.createElement("h4", { className: "text-white font-semibold text-sm tracking-wide" }, "Public Information Sources"),
                    react_1.default.createElement("p", { className: "text-xs leading-relaxed text-slate-400" }, "Confirm session-specific admission dates, fees, subject combinations, staff details and facilities directly with the college before publication or enrolment."),
                    react_1.default.createElement("div", { className: "space-y-2 text-xs" },
                        react_1.default.createElement("a", { href: schoolData_1.SCHOOL_PROFILE.publicProfiles.schoolsOrg, target: "_blank", rel: "noreferrer", className: "flex items-center gap-2 text-slate-300 hover:text-amber-400" },
                            "Schools.org.in profile ",
                            react_1.default.createElement(lucide_react_1.ExternalLink, { className: "w-3 h-3" })),
                        react_1.default.createElement("a", { href: schoolData_1.SCHOOL_PROFILE.publicProfiles.ddZone, target: "_blank", rel: "noreferrer", className: "flex items-center gap-2 text-slate-300 hover:text-amber-400" },
                            "School.DD.Zone profile ",
                            react_1.default.createElement(lucide_react_1.ExternalLink, { className: "w-3 h-3" })),
                        react_1.default.createElement("a", { href: schoolData_1.SCHOOL_PROFILE.publicProfiles.justDial, target: "_blank", rel: "noreferrer", className: "flex items-center gap-2 text-slate-300 hover:text-amber-400" },
                            "Justdial listing ",
                            react_1.default.createElement(lucide_react_1.ExternalLink, { className: "w-3 h-3" }))))),
            react_1.default.createElement("div", { className: "pt-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500" },
                react_1.default.createElement("p", null,
                    "\u00A9 ",
                    currentYear,
                    " ",
                    schoolData_1.SCHOOL_PROFILE.name,
                    ". Website prototype."),
                react_1.default.createElement("p", null, "Official photographs and contact details should be approved by the college before launch.")))));
};
exports.Footer = Footer;

};
modules["/src/components/Header"] = function(module, exports, require) {
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Header = void 0;
const react_1 = __importStar(require("react"));
const schoolData_1 = require("../data/schoolData");
const lucide_react_1 = require("lucide-react");
const Header = ({ activeTab, setActiveTab, onOpenApplyModal }) => {
    const [mobileMenuOpen, setMobileMenuOpen] = (0, react_1.useState)(false);
    return (react_1.default.createElement("header", { id: "site-header", className: "sticky top-0 z-50 shadow-lg font-sans" },
        react_1.default.createElement("div", { className: "bg-[#031428] text-slate-300 text-xs py-1.5 px-4 border-b border-slate-800/80 hidden lg:block" },
            react_1.default.createElement("div", { className: "max-w-7xl mx-auto flex justify-between items-center" },
                react_1.default.createElement("div", { className: "flex items-center gap-6" },
                    react_1.default.createElement("span", { className: "flex items-center gap-1.5" },
                        react_1.default.createElement(lucide_react_1.MapPin, { className: "w-3.5 h-3.5 text-amber-400" }),
                        schoolData_1.SCHOOL_PROFILE.location),
                    react_1.default.createElement("span", { className: "flex items-center gap-1.5" },
                        react_1.default.createElement(lucide_react_1.GraduationCap, { className: "w-3.5 h-3.5 text-amber-400" }),
                        "Established ",
                        schoolData_1.SCHOOL_PROFILE.established),
                    react_1.default.createElement("span", { className: "flex items-center gap-1.5" },
                        react_1.default.createElement(lucide_react_1.School, { className: "w-3.5 h-3.5 text-amber-400" }),
                        "UDISE ",
                        schoolData_1.SCHOOL_PROFILE.udise)),
                react_1.default.createElement("div", { className: "flex items-center gap-4 text-xs font-medium" },
                    react_1.default.createElement("button", { onClick: () => setActiveTab('admissions'), className: "hover:text-amber-400 transition-colors" }, "Admission Information"),
                    react_1.default.createElement("span", null, "|"),
                    react_1.default.createElement("button", { onClick: () => setActiveTab('contact'), className: "hover:text-amber-400 transition-colors" }, "Visit & Enquiry")))),
        react_1.default.createElement("div", { className: "bg-[#081B33] text-white py-3 px-4 sm:px-6 lg:px-8 border-b border-slate-800" },
            react_1.default.createElement("div", { className: "max-w-7xl mx-auto flex items-center justify-between" },
                react_1.default.createElement("button", { type: "button", onClick: () => setActiveTab('home'), className: "flex items-center gap-3 cursor-pointer group select-none text-left", "aria-label": "Go to homepage" },
                    react_1.default.createElement("div", { className: "relative w-12 h-12 flex items-center justify-center bg-gradient-to-br from-amber-400 via-yellow-500 to-amber-600 rounded-full p-[2px] shadow-md group-hover:scale-105 transition-transform" },
                        react_1.default.createElement("div", { className: "w-full h-full bg-[#031428] rounded-full flex flex-col items-center justify-center relative overflow-hidden border border-amber-300/40" },
                            react_1.default.createElement("svg", { className: "absolute inset-0 w-full h-full text-amber-400/20", viewBox: "0 0 100 100", fill: "currentColor", "aria-hidden": "true" },
                                react_1.default.createElement("path", { d: "M50,10 A40,40 0 0,0 10,50 A40,40 0 0,0 50,90 A40,40 0 0,0 90,50 A40,40 0 0,0 50,10 Z M50,15 A35,35 0 0,1 85,50 A35,35 0 0,1 50,85 A35,35 0 0,1 15,50 A35,35 0 0,1 50,15 Z" })),
                            react_1.default.createElement("span", { className: "font-serif font-black text-amber-400 text-base tracking-tighter drop-shadow-sm" }, "PG"),
                            react_1.default.createElement("span", { className: "text-[6px] text-amber-300 font-bold uppercase tracking-widest -mt-0.5" }, "IC"))),
                    react_1.default.createElement("div", { className: "flex flex-col max-w-[230px] sm:max-w-[340px]" },
                        react_1.default.createElement("span", { className: "font-serif text-sm sm:text-lg font-bold tracking-tight text-white leading-tight" }, "PANDIT GURU PRASAD GAYA PRASAD"),
                        react_1.default.createElement("span", { className: "text-[9px] sm:text-[10px] font-semibold text-amber-400 tracking-[0.2em] uppercase leading-tight" }, "INTER COLLEGE \u00B7 NAURANGA"))),
                react_1.default.createElement("nav", { className: "hidden md:flex items-center space-x-1 lg:space-x-3 text-sm font-medium", "aria-label": "Primary navigation" }, schoolData_1.NAV_ITEMS.map((item) => {
                    const isActive = activeTab === item.id;
                    return (react_1.default.createElement("button", { key: item.id, onClick: () => setActiveTab(item.id), className: `px-3 py-2 rounded-md transition-all relative ${isActive
                            ? 'text-amber-400 font-semibold'
                            : 'text-slate-200 hover:text-amber-300 hover:bg-slate-800/40'}`, "aria-current": isActive ? 'page' : undefined },
                        item.label,
                        isActive && react_1.default.createElement("span", { className: "absolute bottom-0 left-3 right-3 h-[2.5px] bg-amber-400 rounded-full animate-fade-in" })));
                })),
                react_1.default.createElement("div", { className: "hidden md:flex items-center" },
                    react_1.default.createElement("button", { onClick: onOpenApplyModal, className: "bg-amber-500 hover:bg-amber-400 text-[#031428] font-bold text-sm px-5 py-2.5 rounded-lg shadow-md transition-all flex items-center gap-2 transform active:scale-95" },
                        react_1.default.createElement("span", null, "Admission Enquiry"),
                        react_1.default.createElement(lucide_react_1.ArrowRight, { className: "w-4 h-4" }))),
                react_1.default.createElement("div", { className: "md:hidden flex items-center gap-2" },
                    react_1.default.createElement("button", { onClick: onOpenApplyModal, className: "bg-amber-500 text-[#031428] font-bold text-xs px-3 py-1.5 rounded-md flex items-center gap-1" }, "Enquire"),
                    react_1.default.createElement("button", { onClick: () => setMobileMenuOpen(!mobileMenuOpen), className: "p-2 text-slate-200 hover:text-white rounded-md bg-slate-800/60", "aria-label": "Toggle navigation", "aria-expanded": mobileMenuOpen }, mobileMenuOpen ? react_1.default.createElement(lucide_react_1.X, { className: "w-6 h-6" }) : react_1.default.createElement(lucide_react_1.Menu, { className: "w-6 h-6" }))))),
        mobileMenuOpen && (react_1.default.createElement("div", { className: "md:hidden bg-[#031428] border-b border-slate-800 text-slate-200 px-4 pt-3 pb-6 space-y-2 animate-fade-in" },
            schoolData_1.NAV_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                return (react_1.default.createElement("button", { key: item.id, onClick: () => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                    }, className: `w-full text-left px-4 py-2.5 rounded-lg text-base font-medium flex items-center justify-between ${isActive
                        ? 'bg-amber-500/15 text-amber-400 border-l-4 border-amber-400'
                        : 'hover:bg-slate-800/60 text-slate-300'}`, "aria-current": isActive ? 'page' : undefined },
                    react_1.default.createElement("span", null, item.label),
                    isActive && react_1.default.createElement("div", { className: "w-2 h-2 rounded-full bg-amber-400" })));
            }),
            react_1.default.createElement("div", { className: "pt-4 border-t border-slate-800/80" },
                react_1.default.createElement("button", { onClick: () => {
                        setMobileMenuOpen(false);
                        onOpenApplyModal();
                    }, className: "w-full bg-amber-500 hover:bg-amber-400 text-[#031428] font-bold py-3 rounded-lg flex items-center justify-center gap-2 shadow-md" },
                    react_1.default.createElement("span", null, "Start Admission Enquiry"),
                    react_1.default.createElement(lucide_react_1.ArrowRight, { className: "w-4 h-4" })))))));
};
exports.Header = Header;

};
modules["/src/components/ImageLightboxModal"] = function(module, exports, require) {
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImageLightboxModal = void 0;
const react_1 = __importDefault(require("react"));
const lucide_react_1 = require("lucide-react");
const ImageLightboxModal = ({ isOpen, onClose, title, imageSrc, onPrev, onNext, }) => {
    if (!isOpen)
        return null;
    return (react_1.default.createElement("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4 animate-fade-in font-sans" },
        react_1.default.createElement("div", { className: "relative max-w-5xl w-full flex flex-col items-center" },
            react_1.default.createElement("div", { className: "w-full flex items-center justify-between text-white pb-3" },
                react_1.default.createElement("h4", { className: "font-serif text-lg font-bold text-amber-400" }, title),
                react_1.default.createElement("button", { onClick: onClose, className: "p-2 text-slate-300 hover:text-white bg-slate-900/80 rounded-full" },
                    react_1.default.createElement(lucide_react_1.X, { className: "w-6 h-6" }))),
            react_1.default.createElement("div", { className: "relative w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl flex items-center justify-center border border-slate-800" },
                react_1.default.createElement("img", { src: imageSrc, alt: title, className: "w-full h-full object-contain" }),
                onPrev && (react_1.default.createElement("button", { onClick: onPrev, className: "absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-slate-900/70 text-white hover:bg-amber-500 hover:text-slate-950 rounded-full flex items-center justify-center transition-colors shadow-lg" },
                    react_1.default.createElement(lucide_react_1.ChevronLeft, { className: "w-6 h-6" }))),
                onNext && (react_1.default.createElement("button", { onClick: onNext, className: "absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-slate-900/70 text-white hover:bg-amber-500 hover:text-slate-950 rounded-full flex items-center justify-center transition-colors shadow-lg" },
                    react_1.default.createElement(lucide_react_1.ChevronRight, { className: "w-6 h-6" })))))));
};
exports.ImageLightboxModal = ImageLightboxModal;

};
modules["/src/components/ProspectusModal"] = function(module, exports, require) {
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProspectusModal = void 0;
const react_1 = __importDefault(require("react"));
const lucide_react_1 = require("lucide-react");
const schoolData_1 = require("../data/schoolData");
const ProspectusModal = ({ isOpen, onClose }) => {
    if (!isOpen)
        return null;
    return (react_1.default.createElement("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 animate-fade-in font-sans", role: "dialog", "aria-modal": "true", "aria-labelledby": "information-summary-title" },
        react_1.default.createElement("div", { className: "bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100 p-6 space-y-6" },
            react_1.default.createElement("div", { className: "flex items-center justify-between border-b border-slate-100 pb-4" },
                react_1.default.createElement("div", { className: "flex items-center gap-3" },
                    react_1.default.createElement("div", { className: "w-10 h-10 bg-amber-500/10 text-amber-600 rounded-xl flex items-center justify-center" },
                        react_1.default.createElement(lucide_react_1.BookOpen, { className: "w-6 h-6" })),
                    react_1.default.createElement("div", null,
                        react_1.default.createElement("h3", { id: "information-summary-title", className: "font-serif text-lg font-bold text-slate-900" }, "College Information Summary"),
                        react_1.default.createElement("p", { className: "text-xs text-slate-500" }, schoolData_1.SCHOOL_PROFILE.shortName))),
                react_1.default.createElement("button", { onClick: onClose, className: "p-1 text-slate-400 hover:text-slate-700", "aria-label": "Close information summary" },
                    react_1.default.createElement(lucide_react_1.X, { className: "w-5 h-5" }))),
            react_1.default.createElement("div", { className: "bg-slate-50 border border-slate-200/80 rounded-xl p-4 text-xs text-slate-600 space-y-2" },
                react_1.default.createElement("p", { className: "font-semibold text-slate-800" }, "Verified public-profile details:"),
                react_1.default.createElement("ul", { className: "list-disc list-inside space-y-1" },
                    react_1.default.createElement("li", null,
                        "Established: ",
                        schoolData_1.SCHOOL_PROFILE.established),
                    react_1.default.createElement("li", null,
                        "Classes listed: ",
                        schoolData_1.SCHOOL_PROFILE.classes),
                    react_1.default.createElement("li", null,
                        "Type: ",
                        schoolData_1.SCHOOL_PROFILE.type),
                    react_1.default.createElement("li", null,
                        "UDISE code: ",
                        schoolData_1.SCHOOL_PROFILE.udise),
                    react_1.default.createElement("li", null,
                        "Location: ",
                        schoolData_1.SCHOOL_PROFILE.location))),
            react_1.default.createElement("div", { className: "bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-2 text-xs text-amber-950" },
                react_1.default.createElement(lucide_react_1.AlertCircle, { className: "w-4 h-4 shrink-0 mt-0.5" }),
                react_1.default.createElement("p", null, "No official prospectus file was provided. Fees, subject combinations, admission dates, staff details and facilities must be confirmed directly with the college.")),
            react_1.default.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3" },
                react_1.default.createElement("a", { href: schoolData_1.SCHOOL_PROFILE.publicProfiles.schoolsOrg, target: "_blank", rel: "noreferrer", className: "bg-[#081B33] hover:bg-slate-900 text-white font-bold text-xs px-5 py-2.5 rounded-lg flex items-center justify-center gap-2 shadow-md" },
                    "Schools.org.in ",
                    react_1.default.createElement(lucide_react_1.ExternalLink, { className: "w-4 h-4 text-amber-400" })),
                react_1.default.createElement("a", { href: schoolData_1.SCHOOL_PROFILE.facebook, target: "_blank", rel: "noreferrer", className: "border border-slate-300 hover:border-amber-400 text-slate-800 font-bold text-xs px-5 py-2.5 rounded-lg flex items-center justify-center gap-2" },
                    "Facebook Page ",
                    react_1.default.createElement(lucide_react_1.ExternalLink, { className: "w-4 h-4 text-amber-600" }))))));
};
exports.ProspectusModal = ProspectusModal;

};
modules["/src/components/ScrollFrameScene"] = function(module, exports, require) {
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScrollFrameScene = void 0;
const react_1 = __importStar(require("react"));
const frameSequence_1 = require("../animation/frameSequence");
const ScrollFrameScene = ({ children, ariaLabel = 'Where curiosity becomes innovation', }) => {
    const storyRef = (0, react_1.useRef)(null);
    const stickyRef = (0, react_1.useRef)(null);
    const canvasRef = (0, react_1.useRef)(null);
    const loaderRef = (0, react_1.useRef)(null);
    const loaderProgressRef = (0, react_1.useRef)(null);
    (0, react_1.useEffect)(() => {
        const story = storyRef.current;
        const sticky = stickyRef.current;
        const canvas = canvasRef.current;
        const loader = loaderRef.current;
        const loaderProgress = loaderProgressRef.current;
        if (!story || !sticky || !canvas || !loader || !loaderProgress)
            return;
        const player = new frameSequence_1.FrameSequencePlayer({ story, sticky, canvas, loader, loaderProgress });
        void player.initialize().catch((error) => {
            console.error(error);
            story.dataset.animationError = 'true';
            loaderProgress.style.transform = 'scaleX(1)';
        });
        return () => player.destroy();
    }, []);
    return (react_1.default.createElement("section", { ref: storyRef, className: "scroll-story", "aria-label": ariaLabel },
        react_1.default.createElement("div", { ref: stickyRef, className: "scroll-story__sticky" },
            react_1.default.createElement("canvas", { ref: canvasRef, className: "scroll-story__canvas", "aria-hidden": "true" }),
            react_1.default.createElement("div", { className: "scroll-story__global-veil", "aria-hidden": "true" }),
            react_1.default.createElement("div", { ref: loaderRef, className: "scroll-story__loader", role: "progressbar", "aria-label": "Loading animation frames", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": 0 },
                react_1.default.createElement("span", { ref: loaderProgressRef, className: "scroll-story__loader-progress" }))),
        react_1.default.createElement("div", { className: "scroll-story__chapters" }, children)));
};
exports.ScrollFrameScene = ScrollFrameScene;

};
modules["/src/components/StatsBar"] = function(module, exports, require) {
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StatsBar = void 0;
const react_1 = __importDefault(require("react"));
const schoolData_1 = require("../data/schoolData");
const lucide_react_1 = require("lucide-react");
const iconMap = {
    GraduationCap: lucide_react_1.GraduationCap,
    Users: lucide_react_1.Users,
    UserCheck: lucide_react_1.UserCheck,
    Trophy: lucide_react_1.Trophy,
    School: lucide_react_1.School,
};
const StatsBar = ({ variant = 'light' }) => {
    const isDark = variant === 'dark';
    return (react_1.default.createElement("div", { className: `max-w-7xl mx-auto rounded-xl p-6 sm:p-8 font-sans ${isDark
            ? 'bg-[#081B33] text-white border border-slate-800 shadow-xl'
            : 'bg-white text-slate-800 shadow-xl border border-slate-100'}` },
        react_1.default.createElement("div", { className: "grid grid-cols-2 md:grid-cols-5 gap-6 md:gap-2 divide-y md:divide-y-0 md:divide-x divide-slate-200/60 dark:divide-slate-800" }, schoolData_1.STATS_DATA.map((stat, idx) => {
            const IconComponent = iconMap[stat.icon] || lucide_react_1.GraduationCap;
            return (react_1.default.createElement("div", { key: idx, className: `flex items-center gap-3 md:justify-center px-2 pt-4 md:pt-0 ${idx === 0 ? 'border-t-0' : ''}` },
                react_1.default.createElement("div", { className: `w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${isDark ? 'bg-amber-500/10 text-amber-400' : 'bg-amber-50 text-amber-600'}` },
                    react_1.default.createElement(IconComponent, { className: "w-5 h-5" })),
                react_1.default.createElement("div", { className: "flex flex-col" },
                    react_1.default.createElement("span", { className: "text-xl sm:text-2xl font-serif font-bold tracking-tight text-amber-500 leading-none" }, stat.number),
                    react_1.default.createElement("span", { className: `text-xs font-medium mt-1 ${isDark ? 'text-slate-300' : 'text-slate-600'}` }, stat.label))));
        }))));
};
exports.StatsBar = StatsBar;

};
modules["/src/components/VirtualTourModal"] = function(module, exports, require) {
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VirtualTourModal = void 0;
const react_1 = __importDefault(require("react"));
const lucide_react_1 = require("lucide-react");
const schoolData_1 = require("../data/schoolData");
const VirtualTourModal = ({ isOpen, onClose }) => {
    if (!isOpen)
        return null;
    return (react_1.default.createElement("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4 animate-fade-in font-sans", role: "dialog", "aria-modal": "true", "aria-labelledby": "visual-journey-title" },
        react_1.default.createElement("div", { className: "bg-slate-900 text-white rounded-2xl shadow-2xl max-w-3xl w-full overflow-hidden border border-slate-800 flex flex-col max-h-[90vh]" },
            react_1.default.createElement("div", { className: "p-4 bg-slate-950 flex items-center justify-between border-b border-slate-800" },
                react_1.default.createElement("div", { className: "flex items-center gap-2" },
                    react_1.default.createElement(lucide_react_1.Compass, { className: "w-5 h-5 text-amber-400" }),
                    react_1.default.createElement("h3", { id: "visual-journey-title", className: "font-serif font-bold text-base text-white" }, "Scroll Animation Visual Journey")),
                react_1.default.createElement("button", { onClick: onClose, className: "p-1 text-slate-400 hover:text-white rounded-lg", "aria-label": "Close visual journey" },
                    react_1.default.createElement(lucide_react_1.X, { className: "w-5 h-5" }))),
            react_1.default.createElement("div", { className: "relative aspect-video bg-black flex items-center justify-center overflow-hidden group" },
                react_1.default.createElement("img", { src: schoolData_1.IMAGES.heroMain, alt: "Representative learning environment", className: "w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700" }),
                react_1.default.createElement("div", { className: "absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" }),
                react_1.default.createElement("div", { className: "absolute inset-0 flex flex-col items-center justify-center text-center p-6 space-y-4" },
                    react_1.default.createElement("div", { className: "w-16 h-16 bg-amber-500/90 text-slate-950 rounded-full flex items-center justify-center shadow-2xl" },
                        react_1.default.createElement(lucide_react_1.Play, { className: "w-8 h-8 fill-current ml-1" })),
                    react_1.default.createElement("div", null,
                        react_1.default.createElement("h4", { className: "font-serif text-xl font-bold text-white" }, "Where Curiosity Becomes Innovation"),
                        react_1.default.createElement("p", { className: "text-xs text-slate-300 max-w-md mt-1" },
                            "The background animation is a symbolic learning journey created for the website. It is not documentary footage of ",
                            schoolData_1.SCHOOL_PROFILE.shortName,
                            ".")))),
            react_1.default.createElement("div", { className: "p-4 bg-slate-950 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs" }, [
                { name: 'Foundation Learning', icon: lucide_react_1.BookOpen },
                { name: 'Scientific Curiosity', icon: lucide_react_1.FlaskConical },
                { name: 'Participation & Growth', icon: lucide_react_1.Activity },
                { name: 'Community Development', icon: lucide_react_1.Users },
            ].map((item) => (react_1.default.createElement("div", { key: item.name, className: "bg-slate-900 p-2.5 rounded-lg border border-slate-800 flex items-center gap-2" },
                react_1.default.createElement(item.icon, { className: "w-4 h-4 text-amber-400 shrink-0" }),
                react_1.default.createElement("span", { className: "text-slate-300 font-medium" }, item.name))))))));
};
exports.VirtualTourModal = VirtualTourModal;

};
modules["/src/data/schoolData"] = function(module, exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FAQS = exports.GALLERY_ITEMS = exports.STREAMS = exports.JOURNEY_TIMELINE = exports.CORE_VALUES = exports.IMAGES = exports.STATS_DATA = exports.NAV_ITEMS = exports.SCHOOL_PROFILE = void 0;
exports.SCHOOL_PROFILE = {
    name: 'Pandit Guru Prasad Gaya Prasad Inter College',
    shortName: 'PGGIC Nauranga',
    hindiName: 'पंडित गुरु प्रसाद गया प्रसाद इंटर कॉलेज',
    location: 'Nauranga, Ghatampur, Kanpur Nagar, Uttar Pradesh - 209206',
    locality: 'Nauranga, Ghatampur, Kanpur Nagar',
    established: '2013',
    classes: 'VI–XII',
    type: 'Co-educational day school',
    udise: '09340803605',
    facebook: 'https://www.facebook.com/gayaprasad381658/',
    directions: 'https://www.google.com/maps/search/?api=1&query=Pandit+Guru+Prasad+Gaya+Prasad+Inter+College+Nauranga+Kanpur+Nagar+209206',
    publicProfiles: {
        schoolsOrg: 'https://schools.org.in/kanpur-nagar/09340803605/pandit-guru-prasad-gaya-prasad-inter-college.html',
        ddZone: 'https://school.dd.zone/schools/pandit-guru-prasad-gaya-prasad-ic-nauranga-ghatampur',
        justDial: 'https://www.justdial.com/Ghatampur/Pandit-Guru-Prasad-Gaya-Prasad-Inter-College-Nauranga/0512PX512-X512-171001123904-B2J1_BZDET',
    },
};
exports.NAV_ITEMS = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About Us' },
    { id: 'academics', label: 'Academics' },
    { id: 'admissions', label: 'Admissions' },
    { id: 'campus-life', label: 'Student Life' },
    { id: 'facilities', label: 'Facilities' },
    { id: 'gallery', label: 'Gallery' },
    { id: 'contact', label: 'Contact' },
];
exports.STATS_DATA = [
    { number: '2013', label: 'Established', icon: 'GraduationCap' },
    { number: 'VI–XII', label: 'Classes Listed', icon: 'Users' },
    { number: 'Co-Ed', label: 'Day School', icon: 'UserCheck' },
    { number: 'Nauranga', label: 'Kanpur Nagar', icon: 'School' },
    { number: '09340803605', label: 'UDISE Code', icon: 'Trophy' },
];
// The current project uses curated education imagery as visual placeholders.
// Replace these URLs with official college photographs supplied by the institution before launch.
exports.IMAGES = {
    heroMain: 'https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?q=80&w=1600&auto=format&fit=crop',
    heroStudents: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1600&auto=format&fit=crop',
    principal: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=1000&auto=format&fit=crop',
    facultyGroup: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?q=80&w=1200&auto=format&fit=crop',
    smartClassroom: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?q=80&w=1000&auto=format&fit=crop',
    scienceLab: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=1000&auto=format&fit=crop',
    computerLab: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1000&auto=format&fit=crop',
    library: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?q=80&w=1000&auto=format&fit=crop',
    auditorium: 'https://images.unsplash.com/photo-1469488865564-c2de10f69f96?q=80&w=1000&auto=format&fit=crop',
    transport: 'https://images.unsplash.com/photo-1557223562-6c77ef16210f?q=80&w=1000&auto=format&fit=crop',
    sportsGround: 'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?q=80&w=1000&auto=format&fit=crop',
    medicalRoom: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?q=80&w=1000&auto=format&fit=crop',
    culturalEvent: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?q=80&w=1000&auto=format&fit=crop',
    trophyWin: 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?q=80&w=1000&auto=format&fit=crop',
    sportsDay: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?q=80&w=1000&auto=format&fit=crop',
    studentsStudying: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1000&auto=format&fit=crop',
    chessPlayer: 'https://images.unsplash.com/photo-1529699211952-734e80c4d42b?q=80&w=1000&auto=format&fit=crop',
    runningTrack: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?q=80&w=1000&auto=format&fit=crop',
    debateComp: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?q=80&w=1000&auto=format&fit=crop',
    campusAerial: 'https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=1000&auto=format&fit=crop',
    yogaDay: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?q=80&w=1000&auto=format&fit=crop',
    studentAvatar: 'https://images.unsplash.com/photo-1529390079861-591de354faf5?q=80&w=300&auto=format&fit=crop',
};
exports.CORE_VALUES = [
    {
        title: 'Discipline',
        description: 'Building regular study habits, punctuality and responsible conduct.',
        icon: 'ShieldCheck',
    },
    {
        title: 'Learning',
        description: 'Strengthening understanding through consistent classroom practice and guidance.',
        icon: 'Award',
    },
    {
        title: 'Respect',
        description: 'Valuing teachers, classmates, families and the wider community.',
        icon: 'Users',
    },
    {
        title: 'Curiosity',
        description: 'Encouraging questions, observation and thoughtful problem-solving.',
        icon: 'Lightbulb',
    },
    {
        title: 'Community',
        description: 'Growing together through participation, cooperation and shared responsibility.',
        icon: 'HeartHandshake',
    },
    {
        title: 'Accountability',
        description: 'Taking ownership of choices, effort and academic progress.',
        icon: 'CheckCircle2',
    },
];
exports.JOURNEY_TIMELINE = [
    { year: '2013', text: 'The college was established in Nauranga, Kanpur Nagar.' },
    { year: 'VI–VIII', text: 'Middle-school learning builds strong academic foundations.' },
    { year: 'IX–X', text: 'Secondary classes focus on subject understanding and examination readiness.' },
    { year: 'XI–XII', text: 'Senior-secondary study supports focused academic progression.' },
    { year: 'Co-Ed', text: 'The public school profile lists the institution as co-educational.' },
    { year: 'Today', text: 'The college continues serving students from Nauranga and nearby communities.' },
];
exports.STREAMS = [
    {
        id: 'middle',
        title: 'Middle School · VI–VIII',
        subjects: 'Foundation-building across languages, mathematics, science, social studies and general learning.',
        icon: 'BookOpenCheck',
    },
    {
        id: 'secondary',
        title: 'Secondary · IX–X',
        subjects: 'Structured subject learning, regular practice and preparation for secondary-level examinations.',
        icon: 'Atom',
    },
    {
        id: 'senior-secondary',
        title: 'Senior Secondary · XI–XII',
        subjects: 'Focused study for higher-secondary learners. Confirm current subjects and combinations with the college office.',
        icon: 'Building2',
    },
    {
        id: 'development',
        title: 'Student Development',
        subjects: 'Academic discipline, communication, participation and responsible citizenship alongside classroom learning.',
        icon: 'Laptop',
    },
];
exports.GALLERY_ITEMS = [
    { id: '1', title: 'Learning Environment', category: 'Campus', image: exports.IMAGES.campusAerial },
    { id: '2', title: 'Collaborative Study', category: 'Academics', image: exports.IMAGES.studentsStudying },
    { id: '3', title: 'Science Learning', category: 'Academics', image: exports.IMAGES.scienceLab },
    { id: '4', title: 'Cultural Participation', category: 'Events', image: exports.IMAGES.culturalEvent },
    { id: '5', title: 'Student Achievement', category: 'Achievements', image: exports.IMAGES.trophyWin },
    { id: '6', title: 'Sports and Fitness', category: 'Sports', image: exports.IMAGES.sportsGround },
    { id: '7', title: 'Digital Learning', category: 'Academics', image: exports.IMAGES.computerLab },
    { id: '8', title: 'Speaking and Expression', category: 'Events', image: exports.IMAGES.debateComp },
];
exports.FAQS = [
    {
        question: 'Which classes are listed for the college?',
        answer: 'Public school-directory information lists classes VI through XII. Families should confirm current class availability directly with the college before applying.',
    },
    {
        question: 'Where is the college located?',
        answer: 'The college is listed in Nauranga, Bhitergaon block, Kanpur Nagar district, Uttar Pradesh, PIN 209206.',
    },
    {
        question: 'Is the college co-educational?',
        answer: 'Yes. Public school profiles list the institution as a co-educational day school.',
    },
    {
        question: 'What is the UDISE code?',
        answer: 'The listed UDISE code is 09340803605.',
    },
    {
        question: 'How can I confirm fees, subjects or admission dates?',
        answer: 'These details may change by session. Please visit the college office or contact the institution through its official Facebook page before making any decision.',
    },
    {
        question: 'Are the photographs on this prototype official?',
        answer: 'The current design uses representative education photographs. Replace them with approved college photographs before publishing the final website.',
    },
];

};
modules["/src/main"] = function(module, exports, require) {
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const client_1 = require("react-dom/client");
const App_1 = __importDefault(require("./App"));
require("./index.css");
const root = document.getElementById('root');
if (!root)
    throw new Error('Root element was not found.');
(0, client_1.createRoot)(root).render(react_1.default.createElement(react_1.default.StrictMode, null,
    react_1.default.createElement(App_1.default, null)));

};
modules["/src/views/AboutUsPage"] = function(module, exports, require) {
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AboutUsPage = void 0;
const react_1 = __importDefault(require("react"));
const schoolData_1 = require("../data/schoolData");
const StatsBar_1 = require("../components/StatsBar");
const lucide_react_1 = require("lucide-react");
const valueIconMap = {
    ShieldCheck: lucide_react_1.ShieldCheck,
    Award: lucide_react_1.Award,
    Users: lucide_react_1.Users,
    Lightbulb: lucide_react_1.Lightbulb,
    HeartHandshake: lucide_react_1.HeartHandshake,
    CheckCircle2: lucide_react_1.CheckCircle2,
};
const AboutUsPage = ({ setActiveTab, onOpenApplyModal }) => {
    return (react_1.default.createElement("div", { className: "space-y-0 font-sans text-slate-800" },
        react_1.default.createElement("section", { className: "relative bg-[#081B33] text-white pt-12 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden min-h-[480px] flex items-center" },
            react_1.default.createElement("div", { className: "absolute inset-0 z-0 opacity-20" },
                react_1.default.createElement("img", { src: schoolData_1.IMAGES.heroMain, alt: "Representative college learning environment", className: "w-full h-full object-cover" }),
                react_1.default.createElement("div", { className: "absolute inset-0 bg-gradient-to-r from-[#031428] via-[#081B33] to-transparent" })),
            react_1.default.createElement("div", { className: "max-w-7xl mx-auto relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center" },
                react_1.default.createElement("div", { className: "lg:col-span-6 space-y-5 text-left" },
                    react_1.default.createElement("span", { className: "text-amber-400 font-extrabold text-xs tracking-widest uppercase bg-amber-500/10 px-3.5 py-1.5 rounded-full border border-amber-400/30 inline-block" },
                        "ESTABLISHED ",
                        schoolData_1.SCHOOL_PROFILE.established,
                        " \u00B7 UDISE ",
                        schoolData_1.SCHOOL_PROFILE.udise),
                    react_1.default.createElement("h1", { className: "text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-white tracking-tight" },
                        "About PGGIC ",
                        react_1.default.createElement("span", { className: "text-amber-400" }, "Nauranga")),
                    react_1.default.createElement("p", { className: "text-slate-300 text-sm sm:text-base leading-relaxed max-w-lg" },
                        schoolData_1.SCHOOL_PROFILE.name,
                        " is listed as a co-educational day school serving classes ",
                        schoolData_1.SCHOOL_PROFILE.classes,
                        " in Nauranga, Kanpur Nagar."),
                    react_1.default.createElement("div", { className: "pt-2" },
                        react_1.default.createElement("button", { onClick: () => document.getElementById('our-story')?.scrollIntoView({ behavior: 'smooth' }), className: "bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 transition-all" },
                            react_1.default.createElement("span", null, "Explore The Profile"),
                            react_1.default.createElement(lucide_react_1.ArrowRight, { className: "w-4 h-4" })))),
                react_1.default.createElement("div", { className: "lg:col-span-6" },
                    react_1.default.createElement("div", { className: "rounded-2xl overflow-hidden border-2 border-amber-400/30 shadow-2xl" },
                        react_1.default.createElement("img", { src: schoolData_1.IMAGES.heroStudents, alt: "Representative students learning together", className: "w-full h-[320px] object-cover" }))))),
        react_1.default.createElement("div", { className: "-mt-12 relative z-20 px-4 sm:px-6 lg:px-8" },
            react_1.default.createElement(StatsBar_1.StatsBar, { variant: "light" })),
        react_1.default.createElement("section", { id: "our-story", className: "py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto" },
            react_1.default.createElement("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-12 items-center" },
                react_1.default.createElement("div", { className: "lg:col-span-5 space-y-6" },
                    react_1.default.createElement("span", { className: "text-amber-600 font-extrabold text-xs tracking-widest uppercase" }, "COLLEGE PROFILE"),
                    react_1.default.createElement("h2", { className: "text-3xl sm:text-4xl font-serif font-bold text-slate-900 tracking-tight leading-tight" }, "Serving Learners In Nauranga Since 2013"),
                    react_1.default.createElement("p", { className: "text-slate-600 text-sm leading-relaxed" }, "Public school directories identify the institution in Nauranga, Bhitergaon block, Kanpur Nagar district. The listed class range is VI\u2013XII, supporting students from middle school through senior secondary education."),
                    react_1.default.createElement("p", { className: "text-slate-600 text-sm leading-relaxed" }, "This website intentionally avoids publishing unverified claims about fees, staff names, examination results, facilities or subject combinations. Those details should be confirmed with the college for the relevant academic session."),
                    react_1.default.createElement("button", { onClick: () => setActiveTab('contact'), className: "bg-[#081B33] hover:bg-slate-900 text-white font-bold text-xs px-6 py-3 rounded-lg flex items-center gap-2 shadow-md transition-all" },
                        react_1.default.createElement("span", null, "View Location & Sources"),
                        react_1.default.createElement(lucide_react_1.ArrowRight, { className: "w-4 h-4 text-amber-400" }))),
                react_1.default.createElement("div", { className: "lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4" },
                    react_1.default.createElement("div", { className: "rounded-2xl overflow-hidden shadow-md border border-slate-200 h-full" },
                        react_1.default.createElement("img", { src: schoolData_1.IMAGES.heroStudents, alt: "Representative collaborative learning", className: "w-full h-full object-cover min-h-[260px]" })),
                    react_1.default.createElement("div", { className: "space-y-4" },
                        react_1.default.createElement("div", { className: "rounded-2xl overflow-hidden shadow-md border border-slate-200 h-40" },
                            react_1.default.createElement("img", { src: schoolData_1.IMAGES.campusAerial, alt: "Representative campus view", className: "w-full h-full object-cover" })),
                        react_1.default.createElement("div", { className: "rounded-2xl overflow-hidden shadow-md border border-slate-200 h-40" },
                            react_1.default.createElement("img", { src: schoolData_1.IMAGES.studentsStudying, alt: "Representative classroom learning", className: "w-full h-full object-cover" })))))),
        react_1.default.createElement("section", { className: "py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto" },
            react_1.default.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6" },
                react_1.default.createElement("div", { className: "bg-slate-50 border border-slate-200/80 rounded-2xl p-8 flex items-start gap-5 hover:border-amber-300 transition-colors shadow-sm" },
                    react_1.default.createElement("div", { className: "w-14 h-14 rounded-full bg-[#081B33] text-amber-400 flex items-center justify-center shrink-0" },
                        react_1.default.createElement(lucide_react_1.Target, { className: "w-7 h-7" })),
                    react_1.default.createElement("div", { className: "space-y-2" },
                        react_1.default.createElement("h3", { className: "font-serif font-bold text-xl text-slate-900" }, "Educational Purpose"),
                        react_1.default.createElement("p", { className: "text-xs sm:text-sm text-slate-600 leading-relaxed" }, "To support consistent academic learning, disciplined study habits and responsible participation across classes VI\u2013XII."))),
                react_1.default.createElement("div", { className: "bg-slate-50 border border-slate-200/80 rounded-2xl p-8 flex items-start gap-5 hover:border-amber-300 transition-colors shadow-sm" },
                    react_1.default.createElement("div", { className: "w-14 h-14 rounded-full bg-[#081B33] text-amber-400 flex items-center justify-center shrink-0" },
                        react_1.default.createElement(lucide_react_1.Eye, { className: "w-7 h-7" })),
                    react_1.default.createElement("div", { className: "space-y-2" },
                        react_1.default.createElement("h3", { className: "font-serif font-bold text-xl text-slate-900" }, "Student Development"),
                        react_1.default.createElement("p", { className: "text-xs sm:text-sm text-slate-600 leading-relaxed" }, "To encourage curiosity, communication, cooperation and preparation for further education and community life."))))),
        react_1.default.createElement("section", { className: "py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto" },
            react_1.default.createElement("div", { className: "bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center" },
                react_1.default.createElement("div", { className: "lg:col-span-5 rounded-xl overflow-hidden border border-slate-200 shadow-md" },
                    react_1.default.createElement("img", { src: schoolData_1.IMAGES.facultyGroup, alt: "Representative teaching and learning environment", className: "w-full h-72 object-cover" })),
                react_1.default.createElement("div", { className: "lg:col-span-7 space-y-5" },
                    react_1.default.createElement("span", { className: "text-amber-600 font-extrabold text-xs tracking-widest uppercase" }, "VERIFIED IDENTITY"),
                    react_1.default.createElement("h3", { className: "text-2xl sm:text-3xl font-serif font-bold text-slate-900" }, "The Facts Used Across This Website"),
                    react_1.default.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700" }, [
                        { icon: lucide_react_1.CalendarDays, label: `Established ${schoolData_1.SCHOOL_PROFILE.established}` },
                        { icon: lucide_react_1.BookOpenCheck, label: `Classes ${schoolData_1.SCHOOL_PROFILE.classes}` },
                        { icon: lucide_react_1.School, label: schoolData_1.SCHOOL_PROFILE.type },
                        { icon: lucide_react_1.MapPin, label: schoolData_1.SCHOOL_PROFILE.location },
                    ].map((item) => (react_1.default.createElement("div", { key: item.label, className: "flex items-start gap-3 p-3 bg-white border border-slate-200 rounded-xl" },
                        react_1.default.createElement(item.icon, { className: "w-4 h-4 text-amber-600 shrink-0 mt-0.5" }),
                        react_1.default.createElement("span", null, item.label))))),
                    react_1.default.createElement("p", { className: "text-xs text-slate-500 leading-relaxed" }, "Principal, faculty and management names were not consistently verified in the supplied public sources, so they have not been invented or displayed.")))),
        react_1.default.createElement("section", { className: "py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8" },
            react_1.default.createElement("div", { className: "text-center" },
                react_1.default.createElement("h2", { className: "text-3xl font-serif font-bold text-slate-900" }, "Values For Learning")),
            react_1.default.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" }, schoolData_1.CORE_VALUES.map((value) => {
                const Icon = valueIconMap[value.icon] || lucide_react_1.ShieldCheck;
                return (react_1.default.createElement("div", { key: value.title, className: "bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:border-amber-400 transition-colors flex items-start gap-4" },
                    react_1.default.createElement("div", { className: "w-12 h-12 rounded-full bg-[#081B33] text-amber-400 flex items-center justify-center shrink-0" },
                        react_1.default.createElement(Icon, { className: "w-6 h-6" })),
                    react_1.default.createElement("div", { className: "space-y-1" },
                        react_1.default.createElement("h4", { className: "font-serif font-bold text-base text-slate-900" }, value.title),
                        react_1.default.createElement("p", { className: "text-xs text-slate-600 leading-relaxed" }, value.description))));
            }))),
        react_1.default.createElement("section", { className: "py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10" },
            react_1.default.createElement("div", { className: "text-center" },
                react_1.default.createElement("h2", { className: "text-3xl font-serif font-bold text-slate-900" }, "Academic Journey")),
            react_1.default.createElement("div", { className: "relative" },
                react_1.default.createElement("div", { className: "hidden md:block absolute top-1/2 left-0 right-0 h-1 bg-amber-200 -translate-y-1/2 z-0" }),
                react_1.default.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-6 relative z-10" }, schoolData_1.JOURNEY_TIMELINE.map((item) => (react_1.default.createElement("div", { key: `${item.year}-${item.text}`, className: "bg-white border border-slate-200 rounded-xl p-4 shadow-sm text-center space-y-2 hover:border-amber-400 transition-colors" },
                    react_1.default.createElement("div", { className: "w-12 h-12 rounded-full bg-[#081B33] text-amber-400 flex items-center justify-center mx-auto font-serif font-bold text-xs" }, item.year),
                    react_1.default.createElement("p", { className: "text-[11px] text-slate-600 leading-relaxed" }, item.text))))))),
        react_1.default.createElement("section", { className: "py-12 px-4 sm:px-6 lg:px-8 bg-[#031428] text-white" },
            react_1.default.createElement("div", { className: "max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6" },
                react_1.default.createElement("div", { className: "space-y-1 text-center md:text-left" },
                    react_1.default.createElement("span", { className: "text-amber-400 font-extrabold text-xs tracking-widest uppercase" }, "NEED SESSION-SPECIFIC DETAILS?"),
                    react_1.default.createElement("h3", { className: "text-2xl font-serif font-bold" }, "Confirm Information Directly With The College"),
                    react_1.default.createElement("p", { className: "text-xs text-slate-300" }, "Fees, subjects, admission dates and facilities can change from one session to another.")),
                react_1.default.createElement("button", { onClick: onOpenApplyModal, className: "bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-6 py-3 rounded-lg shadow-md flex items-center gap-2" },
                    react_1.default.createElement("span", null, "Start An Enquiry"),
                    react_1.default.createElement(lucide_react_1.ArrowRight, { className: "w-4 h-4" }))))));
};
exports.AboutUsPage = AboutUsPage;

};
modules["/src/views/AcademicsPage"] = function(module, exports, require) {
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AcademicsPage = void 0;
const react_1 = __importDefault(require("react"));
const schoolData_1 = require("../data/schoolData");
const StatsBar_1 = require("../components/StatsBar");
const AdmissionsBanner_1 = require("../components/AdmissionsBanner");
const lucide_react_1 = require("lucide-react");
const streamIconMap = {
    Atom: lucide_react_1.Atom,
    Building2: lucide_react_1.Building2,
    BookOpenCheck: lucide_react_1.BookOpenCheck,
    Laptop: lucide_react_1.Laptop,
};
const AcademicsPage = ({ setActiveTab, onOpenApplyModal }) => {
    return (react_1.default.createElement("div", { className: "space-y-0 font-sans text-slate-800" },
        react_1.default.createElement("section", { className: "relative bg-[#081B33] text-white pt-12 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden min-h-[480px] flex items-center" },
            react_1.default.createElement("div", { className: "absolute inset-0 z-0 opacity-25" },
                react_1.default.createElement("img", { src: schoolData_1.IMAGES.smartClassroom, alt: "Representative classroom setting", className: "w-full h-full object-cover" }),
                react_1.default.createElement("div", { className: "absolute inset-0 bg-gradient-to-r from-[#031428] via-[#081B33]/90 to-transparent" })),
            react_1.default.createElement("div", { className: "max-w-7xl mx-auto relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center" },
                react_1.default.createElement("div", { className: "lg:col-span-7 space-y-5 text-left" },
                    react_1.default.createElement("span", { className: "text-amber-400 font-extrabold text-xs tracking-widest uppercase bg-amber-500/10 px-3.5 py-1.5 rounded-full border border-amber-400/30 inline-block" },
                        "CLASSES ",
                        schoolData_1.SCHOOL_PROFILE.classes),
                    react_1.default.createElement("h1", { className: "text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-white tracking-tight" }, "Academics"),
                    react_1.default.createElement("p", { className: "text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl" }, "A clear learning journey from middle school to senior secondary, built around subject understanding, regular practice and responsible study habits."),
                    react_1.default.createElement("div", { className: "pt-2" },
                        react_1.default.createElement("button", { onClick: () => document.getElementById('programs-section')?.scrollIntoView({ behavior: 'smooth' }), className: "bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 transition-all" },
                            react_1.default.createElement("span", null, "Explore The Learning Stages"),
                            react_1.default.createElement(lucide_react_1.ArrowRight, { className: "w-4 h-4" })))))),
        react_1.default.createElement("section", { id: "programs-section", className: "py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10" },
            react_1.default.createElement("div", { className: "text-left space-y-1" },
                react_1.default.createElement("span", { className: "text-amber-600 font-extrabold text-xs tracking-widest uppercase" }, "ACADEMIC STAGES"),
                react_1.default.createElement("h2", { className: "text-3xl font-serif font-bold text-slate-900" }, "Learning From Class VI To XII")),
            react_1.default.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" }, schoolData_1.STREAMS.map((stream) => {
                const Icon = streamIconMap[stream.icon] || lucide_react_1.BookOpen;
                return (react_1.default.createElement("div", { key: stream.id, className: "bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:border-amber-400 hover:shadow-md transition-all flex flex-col justify-between space-y-4" },
                    react_1.default.createElement("div", { className: "space-y-3" },
                        react_1.default.createElement("div", { className: "w-12 h-12 rounded-full bg-[#081B33] text-amber-400 flex items-center justify-center" },
                            react_1.default.createElement(Icon, { className: "w-6 h-6" })),
                        react_1.default.createElement("h3", { className: "font-serif font-bold text-lg text-slate-900" }, stream.title),
                        react_1.default.createElement("p", { className: "text-xs text-slate-600 leading-relaxed" }, stream.subjects)),
                    react_1.default.createElement("button", { onClick: onOpenApplyModal, className: "text-xs font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1 pt-2" },
                        react_1.default.createElement("span", null, "Confirm Current Details"),
                        react_1.default.createElement(lucide_react_1.ArrowRight, { className: "w-3.5 h-3.5" }))));
            }))),
        react_1.default.createElement("section", { className: "py-16 px-4 sm:px-6 lg:px-8 bg-slate-100/70 border-y border-slate-200/80" },
            react_1.default.createElement("div", { className: "max-w-7xl mx-auto space-y-10" },
                react_1.default.createElement("div", { className: "space-y-1" },
                    react_1.default.createElement("span", { className: "text-amber-600 font-extrabold text-xs tracking-widest uppercase" }, "LEARNING APPROACH"),
                    react_1.default.createElement("h2", { className: "text-3xl font-serif font-bold text-slate-900" }, "Strong Foundations For Continued Progress")),
                react_1.default.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-4" }, [
                    { title: 'Concept Clarity', desc: 'Understanding key ideas before moving to advanced topics.', icon: lucide_react_1.Brain },
                    { title: 'Practice & Revision', desc: 'Regular written work, revision and feedback to strengthen learning.', icon: lucide_react_1.Sparkles },
                    { title: 'Problem Solving', desc: 'Applying knowledge through questions, examples and structured thinking.', icon: lucide_react_1.Target },
                    { title: 'Communication', desc: 'Developing expression, listening and participation across subjects.', icon: lucide_react_1.Compass },
                    { title: 'Guided Progress', desc: 'Encouraging students to reflect on effort and improve consistently.', icon: lucide_react_1.UserCheck },
                ].map((item) => (react_1.default.createElement("div", { key: item.title, className: "bg-white p-5 rounded-xl border border-slate-200/90 shadow-sm space-y-2 text-left hover:border-amber-400 transition-colors" },
                    react_1.default.createElement(item.icon, { className: "w-6 h-6 text-amber-500" }),
                    react_1.default.createElement("h4", { className: "font-serif font-bold text-sm text-slate-900" }, item.title),
                    react_1.default.createElement("p", { className: "text-[11px] text-slate-600 leading-relaxed" }, item.desc))))))),
        react_1.default.createElement("section", { className: "py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10" },
            react_1.default.createElement("div", { className: "space-y-1" },
                react_1.default.createElement("span", { className: "text-amber-600 font-extrabold text-xs tracking-widest uppercase" }, "LEARNING ENVIRONMENT"),
                react_1.default.createElement("h2", { className: "text-3xl font-serif font-bold text-slate-900" }, "From Classroom Understanding To Independent Study")),
            react_1.default.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" }, [
                { title: 'Classroom Learning', desc: 'Teacher-guided lessons, discussion and written practice across the listed class range.', image: schoolData_1.IMAGES.smartClassroom },
                { title: 'Science Understanding', desc: 'Observation, explanation and activity-based learning where resources are available.', image: schoolData_1.IMAGES.scienceLab },
                { title: 'Reading & Reference', desc: 'Using textbooks and reference material to deepen comprehension and revision.', image: schoolData_1.IMAGES.library },
                { title: 'Physical Development', desc: 'Participation in games and physical activity as part of balanced student life.', image: schoolData_1.IMAGES.sportsGround },
                { title: 'Assessment Preparation', desc: 'Regular revision, practice and examination readiness appropriate to each class.', image: schoolData_1.IMAGES.studentsStudying },
                { title: 'Achievement Through Effort', desc: 'Recognising progress, discipline and consistent academic participation.', image: schoolData_1.IMAGES.trophyWin },
            ].map((card) => (react_1.default.createElement("div", { key: card.title, className: "bg-white rounded-xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition-all space-y-3" },
                react_1.default.createElement("div", { className: "h-44 overflow-hidden" },
                    react_1.default.createElement("img", { src: card.image, alt: `Representative image for ${card.title}`, className: "w-full h-full object-cover hover:scale-105 transition-transform duration-300" })),
                react_1.default.createElement("div", { className: "p-5 space-y-2" },
                    react_1.default.createElement("h3", { className: "font-serif font-bold text-base text-slate-900" }, card.title),
                    react_1.default.createElement("p", { className: "text-xs text-slate-600 leading-relaxed" }, card.desc)))))),
            react_1.default.createElement("p", { className: "text-[11px] text-slate-500" }, "Subject combinations, laboratory availability and session-specific academic arrangements should be confirmed directly with the college.")),
        react_1.default.createElement("div", { className: "py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto" },
            react_1.default.createElement(StatsBar_1.StatsBar, { variant: "dark" })),
        react_1.default.createElement(AdmissionsBanner_1.AdmissionsBanner, { onOpenApplyModal: onOpenApplyModal }),
        react_1.default.createElement("section", { className: "py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center" },
            react_1.default.createElement("button", { onClick: () => setActiveTab('contact'), className: "inline-flex items-center gap-2 text-xs font-bold text-amber-700 hover:text-amber-800" },
                "View public information sources and location ",
                react_1.default.createElement(lucide_react_1.ArrowRight, { className: "w-4 h-4" })))));
};
exports.AcademicsPage = AcademicsPage;

};
modules["/src/views/AdmissionsPage"] = function(module, exports, require) {
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdmissionsPage = void 0;
const react_1 = __importStar(require("react"));
const schoolData_1 = require("../data/schoolData");
const StatsBar_1 = require("../components/StatsBar");
const AdmissionsBanner_1 = require("../components/AdmissionsBanner");
const lucide_react_1 = require("lucide-react");
const AdmissionsPage = ({ onOpenApplyModal, onOpenProspectus }) => {
    const [openFaqIndex, setOpenFaqIndex] = (0, react_1.useState)(0);
    return (react_1.default.createElement("div", { className: "space-y-0 font-sans text-slate-800" },
        react_1.default.createElement("section", { className: "relative bg-[#081B33] text-white pt-12 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden min-h-[480px] flex items-center" },
            react_1.default.createElement("div", { className: "absolute inset-0 z-0 opacity-25" },
                react_1.default.createElement("img", { src: schoolData_1.IMAGES.heroStudents, alt: "Representative students", className: "w-full h-full object-cover" }),
                react_1.default.createElement("div", { className: "absolute inset-0 bg-gradient-to-r from-[#031428] via-[#081B33]/90 to-transparent" })),
            react_1.default.createElement("div", { className: "max-w-7xl mx-auto relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center" },
                react_1.default.createElement("div", { className: "lg:col-span-7 space-y-5 text-left" },
                    react_1.default.createElement("span", { className: "text-amber-400 font-extrabold text-xs tracking-widest uppercase bg-amber-500/10 px-3.5 py-1.5 rounded-full border border-amber-400/30 inline-block" },
                        "ADMISSION INFORMATION \u00B7 CLASSES ",
                        schoolData_1.SCHOOL_PROFILE.classes),
                    react_1.default.createElement("h1", { className: "text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-white tracking-tight leading-tight" },
                        "Begin With A ",
                        react_1.default.createElement("br", null),
                        react_1.default.createElement("span", { className: "text-amber-400" }, "Verified Enquiry")),
                    react_1.default.createElement("p", { className: "text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl" },
                        "Public directories list ",
                        schoolData_1.SCHOOL_PROFILE.name,
                        " as a co-educational day school for classes ",
                        schoolData_1.SCHOOL_PROFILE.classes,
                        ". Confirm current dates, seats, subjects, documents and fees directly with the college."),
                    react_1.default.createElement("div", { className: "flex flex-wrap items-center gap-4 pt-2" },
                        react_1.default.createElement("button", { onClick: onOpenApplyModal, className: "bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 transition-all" },
                            react_1.default.createElement("span", null, "Start Admission Enquiry"),
                            react_1.default.createElement(lucide_react_1.ArrowRight, { className: "w-4 h-4" })),
                        react_1.default.createElement("button", { onClick: onOpenProspectus, className: "border border-slate-400 hover:border-amber-400 text-slate-200 hover:text-amber-400 font-semibold text-sm px-6 py-2.5 rounded-lg flex items-center gap-2 bg-slate-900/40" },
                            react_1.default.createElement("span", null, "View Information Summary"),
                            react_1.default.createElement(lucide_react_1.Download, { className: "w-4 h-4 text-amber-400" })))))),
        react_1.default.createElement(AdmissionsBanner_1.AdmissionsBanner, { onOpenApplyModal: onOpenApplyModal }),
        react_1.default.createElement("section", { className: "py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10" },
            react_1.default.createElement("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-10 items-center" },
                react_1.default.createElement("div", { className: "lg:col-span-6 space-y-5" },
                    react_1.default.createElement("span", { className: "text-amber-600 font-extrabold text-xs tracking-widest uppercase" }, "BEFORE YOU APPLY"),
                    react_1.default.createElement("h2", { className: "text-3xl font-serif font-bold text-slate-900" }, "Confirm The Current Academic Session"),
                    react_1.default.createElement("p", { className: "text-xs sm:text-sm text-slate-600 leading-relaxed" }, "Admission rules can change. The college office should be treated as the final source for availability, eligibility, subjects, fees and required documents."),
                    react_1.default.createElement("div", { className: "grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2" }, [
                        'Classes VI–XII Listed',
                        'Co-Educational Profile',
                        'Nauranga Campus',
                        'UDISE Verified',
                        'Direct Confirmation Required',
                    ].map((item) => (react_1.default.createElement("div", { key: item, className: "bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-center text-xs font-semibold text-slate-800" }, item))))),
                react_1.default.createElement("div", { className: "lg:col-span-6" },
                    react_1.default.createElement(StatsBar_1.StatsBar, { variant: "light" })))),
        react_1.default.createElement("section", { className: "py-16 px-4 sm:px-6 lg:px-8 bg-slate-100/60 border-y border-slate-200" },
            react_1.default.createElement("div", { className: "max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8" },
                react_1.default.createElement("div", { className: "lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 space-y-4 shadow-sm" },
                    react_1.default.createElement("span", { className: "text-amber-600 font-extrabold text-xs tracking-widest uppercase" }, "PUBLICLY LISTED ELIGIBILITY RANGE"),
                    react_1.default.createElement("h3", { className: "font-serif font-bold text-xl text-slate-900" }, "Who Should Enquire?"),
                    react_1.default.createElement("ul", { className: "space-y-3 text-xs text-slate-700" },
                        react_1.default.createElement("li", { className: "flex items-start gap-2" },
                            react_1.default.createElement(lucide_react_1.CheckCircle2, { className: "w-4 h-4 text-emerald-600 shrink-0 mt-0.5" }),
                            react_1.default.createElement("span", null, "Families seeking admission information for classes VI\u2013XII.")),
                        react_1.default.createElement("li", { className: "flex items-start gap-2" },
                            react_1.default.createElement(lucide_react_1.CheckCircle2, { className: "w-4 h-4 text-emerald-600 shrink-0 mt-0.5" }),
                            react_1.default.createElement("span", null, "Students moving from another recognised school who may require transfer documentation.")),
                        react_1.default.createElement("li", { className: "flex items-start gap-2" },
                            react_1.default.createElement(lucide_react_1.CheckCircle2, { className: "w-4 h-4 text-emerald-600 shrink-0 mt-0.5" }),
                            react_1.default.createElement("span", null, "Class XI applicants who need to confirm current subject combinations and eligibility.")),
                        react_1.default.createElement("li", { className: "flex items-start gap-2" },
                            react_1.default.createElement(lucide_react_1.CheckCircle2, { className: "w-4 h-4 text-emerald-600 shrink-0 mt-0.5" }),
                            react_1.default.createElement("span", null, "Parents who can visit the Nauranga campus for final verification.")))),
                react_1.default.createElement("div", { className: "lg:col-span-8 space-y-4" },
                    react_1.default.createElement("span", { className: "text-amber-600 font-extrabold text-xs tracking-widest uppercase" }, "LEARNING STAGES"),
                    react_1.default.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4" }, schoolData_1.STREAMS.map((stage) => (react_1.default.createElement("div", { key: stage.id, className: "bg-white p-4 rounded-xl border border-slate-200 space-y-2 shadow-sm" },
                        react_1.default.createElement("h4", { className: "font-serif font-bold text-sm text-slate-900" }, stage.title),
                        react_1.default.createElement("p", { className: "text-[11px] text-slate-600 leading-relaxed" }, stage.subjects),
                        react_1.default.createElement("button", { onClick: onOpenApplyModal, className: "text-[11px] font-bold text-amber-600 flex items-center gap-1 pt-1" },
                            react_1.default.createElement("span", null, "Ask The College"),
                            " ",
                            react_1.default.createElement(lucide_react_1.ArrowRight, { className: "w-3 h-3" }))))))))),
        react_1.default.createElement("section", { className: "py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10" },
            react_1.default.createElement("div", { className: "text-center space-y-1" },
                react_1.default.createElement("span", { className: "text-amber-600 font-extrabold text-xs tracking-widest uppercase" }, "SUGGESTED ENQUIRY PROCESS"),
                react_1.default.createElement("h2", { className: "text-3xl font-serif font-bold text-slate-900" }, "Simple Steps Before Admission")),
            react_1.default.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 text-center" }, [
                { step: '1', title: 'Check Class', desc: 'Confirm that the required class is accepting enquiries.' },
                { step: '2', title: 'Visit College', desc: 'Meet the office team at the Nauranga campus.' },
                { step: '3', title: 'Verify Details', desc: 'Confirm subjects, eligibility, fees and dates.' },
                { step: '4', title: 'Prepare Documents', desc: 'Collect the documents requested by the college.' },
                { step: '5', title: 'Complete Process', desc: 'Submit the official form and follow college instructions.' },
            ].map((item) => (react_1.default.createElement("div", { key: item.step, className: "bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 relative shadow-sm hover:border-amber-400 transition-colors" },
                react_1.default.createElement("div", { className: "w-9 h-9 rounded-full bg-[#081B33] text-amber-400 font-bold text-sm flex items-center justify-center mx-auto" }, item.step),
                react_1.default.createElement("h4", { className: "font-serif font-bold text-xs text-slate-900" }, item.title),
                react_1.default.createElement("p", { className: "text-[10px] text-slate-500 leading-tight" }, item.desc)))))),
        react_1.default.createElement("section", { className: "py-16 px-4 sm:px-6 lg:px-8 bg-slate-100/60 border-t border-slate-200" },
            react_1.default.createElement("div", { className: "max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6" },
                react_1.default.createElement("div", { className: "bg-white p-6 rounded-xl border border-slate-200 space-y-3 shadow-sm" },
                    react_1.default.createElement("div", { className: "flex items-center gap-2 text-amber-600" },
                        react_1.default.createElement(lucide_react_1.FileText, { className: "w-5 h-5" }),
                        react_1.default.createElement("h3", { className: "font-serif font-bold text-base text-slate-900" }, "Documents To Ask About")),
                    react_1.default.createElement("ul", { className: "space-y-2 text-xs text-slate-700" },
                        react_1.default.createElement("li", null, "Previous class marksheet or progress record"),
                        react_1.default.createElement("li", null, "Transfer certificate, where applicable"),
                        react_1.default.createElement("li", null, "Identity and address documents requested by the college"),
                        react_1.default.createElement("li", null, "Recent photographs and the official application form")),
                    react_1.default.createElement("p", { className: "text-[10px] text-slate-500 italic" }, "This is a preparation checklist, not an official document list.")),
                react_1.default.createElement("div", { className: "bg-white p-6 rounded-xl border border-slate-200 space-y-3 shadow-sm" },
                    react_1.default.createElement("div", { className: "flex items-center gap-2 text-amber-600" },
                        react_1.default.createElement(lucide_react_1.ShieldCheck, { className: "w-5 h-5" }),
                        react_1.default.createElement("h3", { className: "font-serif font-bold text-base text-slate-900" }, "Information Not Published Here")),
                    react_1.default.createElement("p", { className: "text-xs text-slate-600 leading-relaxed" }, "The supplied sources did not reliably verify current fees, admission dates, subject combinations, scholarship rules, transport, hostel facilities or seat availability."),
                    react_1.default.createElement("p", { className: "text-xs font-semibold text-slate-800" }, "Please do not make payments based only on this prototype website.")),
                react_1.default.createElement("div", { className: "bg-white p-6 rounded-xl border border-slate-200 space-y-4 shadow-sm" },
                    react_1.default.createElement("div", { className: "flex items-center gap-2 text-amber-600" },
                        react_1.default.createElement(lucide_react_1.MapPin, { className: "w-5 h-5" }),
                        react_1.default.createElement("h3", { className: "font-serif font-bold text-base text-slate-900" }, "Visit & Verify")),
                    react_1.default.createElement("p", { className: "text-xs text-slate-600 leading-relaxed" }, schoolData_1.SCHOOL_PROFILE.location),
                    react_1.default.createElement("a", { href: schoolData_1.SCHOOL_PROFILE.directions, target: "_blank", rel: "noreferrer", className: "inline-flex items-center gap-2 text-xs font-bold text-amber-700 hover:text-amber-800" },
                        "Open map search ",
                        react_1.default.createElement(lucide_react_1.ExternalLink, { className: "w-3.5 h-3.5" }))))),
        react_1.default.createElement("section", { className: "py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8" },
            react_1.default.createElement("div", { className: "space-y-1" },
                react_1.default.createElement("span", { className: "text-amber-600 font-extrabold text-xs tracking-widest uppercase" }, "FREQUENTLY ASKED QUESTIONS"),
                react_1.default.createElement("h2", { className: "text-3xl font-serif font-bold text-slate-900" }, "Verified Answers And Clear Limitations")),
            react_1.default.createElement("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" },
                react_1.default.createElement("div", { className: "lg:col-span-7 space-y-3" }, schoolData_1.FAQS.map((faq, index) => {
                    const isOpen = openFaqIndex === index;
                    return (react_1.default.createElement("div", { key: faq.question, className: "bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm" },
                        react_1.default.createElement("button", { onClick: () => setOpenFaqIndex(isOpen ? null : index), className: "w-full text-left p-4 font-serif font-bold text-sm text-slate-900 flex items-center justify-between gap-4 bg-slate-50/50 hover:bg-slate-100/80 transition-colors", "aria-expanded": isOpen },
                            react_1.default.createElement("span", null, faq.question),
                            isOpen ? react_1.default.createElement(lucide_react_1.ChevronUp, { className: "w-4 h-4 text-amber-600 shrink-0" }) : react_1.default.createElement(lucide_react_1.ChevronDown, { className: "w-4 h-4 text-slate-400 shrink-0" })),
                        isOpen && react_1.default.createElement("div", { className: "p-4 text-xs text-slate-600 leading-relaxed border-t border-slate-100 animate-fade-in" }, faq.answer)));
                })),
                react_1.default.createElement("div", { className: "lg:col-span-5 rounded-2xl overflow-hidden border border-slate-200 shadow-md" },
                    react_1.default.createElement("img", { src: schoolData_1.IMAGES.studentsStudying, alt: "Representative students preparing for class", className: "w-full h-80 object-cover" })))),
        react_1.default.createElement("section", { className: "py-12 px-4 sm:px-6 lg:px-8 bg-[#031428] text-white" },
            react_1.default.createElement("div", { className: "max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6" },
                react_1.default.createElement("div", { className: "space-y-1 text-center md:text-left" },
                    react_1.default.createElement("span", { className: "text-amber-400 font-extrabold text-xs tracking-widest uppercase" }, "NEED CURRENT DETAILS?"),
                    react_1.default.createElement("h3", { className: "text-2xl font-serif font-bold text-white" }, "Use The College\u2019s Public Profiles Or Visit The Campus"),
                    react_1.default.createElement("p", { className: "text-xs text-slate-300" }, "The website enquiry is a front-end prototype and does not replace the official admission process.")),
                react_1.default.createElement("div", { className: "flex items-center gap-4" },
                    react_1.default.createElement("button", { onClick: onOpenApplyModal, className: "bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-5 py-2.5 rounded-lg shadow-md flex items-center gap-2" },
                        react_1.default.createElement("span", null, "Prepare Enquiry"),
                        react_1.default.createElement(lucide_react_1.ArrowRight, { className: "w-3.5 h-3.5" })),
                    react_1.default.createElement("button", { onClick: onOpenProspectus, className: "border border-slate-600 hover:border-amber-400 text-white text-xs font-semibold px-5 py-2.5 rounded-lg flex items-center gap-2" },
                        react_1.default.createElement("span", null, "Information Summary"),
                        react_1.default.createElement(lucide_react_1.BookOpen, { className: "w-3.5 h-3.5 text-amber-400" })))))));
};
exports.AdmissionsPage = AdmissionsPage;

};
modules["/src/views/CampusLifePage"] = function(module, exports, require) {
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CampusLifePage = void 0;
const react_1 = __importDefault(require("react"));
const schoolData_1 = require("../data/schoolData");
const StatsBar_1 = require("../components/StatsBar");
const AdmissionsBanner_1 = require("../components/AdmissionsBanner");
const lucide_react_1 = require("lucide-react");
const CampusLifePage = ({ setActiveTab, onOpenApplyModal, onSelectImage, }) => {
    return (react_1.default.createElement("div", { className: "space-y-0 font-sans text-slate-800" },
        react_1.default.createElement("section", { className: "relative bg-[#081B33] text-white pt-12 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden min-h-[480px] flex items-center" },
            react_1.default.createElement("div", { className: "absolute inset-0 z-0 opacity-25" },
                react_1.default.createElement("img", { src: schoolData_1.IMAGES.heroStudents, alt: "Representative student life", className: "w-full h-full object-cover" }),
                react_1.default.createElement("div", { className: "absolute inset-0 bg-gradient-to-r from-[#031428] via-[#081B33]/90 to-transparent" })),
            react_1.default.createElement("div", { className: "max-w-7xl mx-auto relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center" },
                react_1.default.createElement("div", { className: "lg:col-span-7 space-y-5 text-left" },
                    react_1.default.createElement("span", { className: "text-amber-400 font-extrabold text-xs tracking-widest uppercase bg-amber-500/10 px-3.5 py-1.5 rounded-full border border-amber-400/30 inline-block" }, "STUDENT LIFE AT PGGIC NAURANGA"),
                    react_1.default.createElement("h1", { className: "text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-white tracking-tight leading-tight" },
                        "Learn. Participate. ",
                        react_1.default.createElement("br", null),
                        "Grow. Together."),
                    react_1.default.createElement("p", { className: "text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl" }, "Student life can extend learning through discussion, cultural participation, teamwork, physical activity and responsibility within the college community."),
                    react_1.default.createElement("div", { className: "flex flex-wrap items-center gap-4 pt-2" },
                        react_1.default.createElement("button", { onClick: () => document.getElementById('life-grid')?.scrollIntoView({ behavior: 'smooth' }), className: "bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm px-6 py-3 rounded-lg shadow-lg flex items-center gap-2" },
                            react_1.default.createElement("span", null, "Explore Student Development"),
                            react_1.default.createElement(lucide_react_1.ArrowRight, { className: "w-4 h-4" })),
                        react_1.default.createElement("button", { onClick: () => setActiveTab('gallery'), className: "border border-slate-400 hover:border-amber-400 text-slate-200 hover:text-amber-400 font-semibold text-sm px-6 py-2.5 rounded-lg flex items-center gap-2 bg-slate-900/40" },
                            react_1.default.createElement("span", null, "View Gallery"),
                            react_1.default.createElement(lucide_react_1.Play, { className: "w-4 h-4 fill-current text-amber-400" })))))),
        react_1.default.createElement("div", { className: "-mt-12 relative z-20 px-4 sm:px-6 lg:px-8" },
            react_1.default.createElement(StatsBar_1.StatsBar, { variant: "light" })),
        react_1.default.createElement("section", { id: "life-grid", className: "py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10" },
            react_1.default.createElement("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" },
                react_1.default.createElement("div", { className: "lg:col-span-4 space-y-4" },
                    react_1.default.createElement("span", { className: "text-amber-600 font-extrabold text-xs tracking-widest uppercase" }, "BEYOND THE LESSON"),
                    react_1.default.createElement("h2", { className: "text-3xl font-serif font-bold text-slate-900 leading-tight" }, "Experiences That Support Learning"),
                    react_1.default.createElement("p", { className: "text-slate-600 text-xs sm:text-sm leading-relaxed" }, "The college\u2019s public Facebook presence shows school celebrations and student participation. Specific annual activities should be confirmed with the college.")),
                react_1.default.createElement("div", { className: "lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" }, [
                    { title: 'Physical Activity', desc: 'Fitness, teamwork and participation.', image: schoolData_1.IMAGES.sportsGround, icon: lucide_react_1.Activity },
                    { title: 'Reading', desc: 'Independent study and wider knowledge.', image: schoolData_1.IMAGES.library, icon: lucide_react_1.BookOpen },
                    { title: 'Collaborative Learning', desc: 'Discussion, cooperation and peer support.', image: schoolData_1.IMAGES.studentsStudying, icon: lucide_react_1.Users },
                    { title: 'Cultural Expression', desc: 'Confidence, creativity and celebration.', image: schoolData_1.IMAGES.culturalEvent, icon: lucide_react_1.Palette },
                    { title: 'Communication', desc: 'Speaking, listening and thoughtful expression.', image: schoolData_1.IMAGES.debateComp, icon: lucide_react_1.MessageCircle },
                    { title: 'Recognition', desc: 'Appreciating effort and improvement.', image: schoolData_1.IMAGES.trophyWin, icon: lucide_react_1.Trophy },
                    { title: 'Curiosity', desc: 'Observation, questions and exploration.', image: schoolData_1.IMAGES.scienceLab, icon: lucide_react_1.Sparkles },
                    { title: 'Community', desc: 'Respect, responsibility and belonging.', image: schoolData_1.IMAGES.heroStudents, icon: lucide_react_1.HeartHandshake },
                ].map((card) => (react_1.default.createElement("div", { key: card.title, className: "bg-white rounded-xl overflow-hidden border border-slate-200 shadow-sm hover:border-amber-400 hover:shadow-md transition-all group flex flex-col justify-between" },
                    react_1.default.createElement("div", { className: "h-28 overflow-hidden relative" },
                        react_1.default.createElement("img", { src: card.image, alt: `Representative ${card.title}`, className: "w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" })),
                    react_1.default.createElement("div", { className: "p-3 space-y-1" },
                        react_1.default.createElement("div", { className: "flex items-center gap-1.5 text-slate-900" },
                            react_1.default.createElement("div", { className: "w-6 h-6 rounded-md bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0" },
                                react_1.default.createElement(card.icon, { className: "w-3.5 h-3.5" })),
                            react_1.default.createElement("h4", { className: "font-serif font-bold text-xs" }, card.title)),
                        react_1.default.createElement("p", { className: "text-[10px] text-slate-500 font-medium" }, card.desc)),
                    react_1.default.createElement("div", { className: "px-3 pb-3 pt-1 flex justify-end" },
                        react_1.default.createElement(lucide_react_1.ArrowRight, { className: "w-3.5 h-3.5 text-amber-500 group-hover:translate-x-1 transition-transform" })))))))),
        react_1.default.createElement("section", { className: "py-12 px-4 sm:px-6 lg:px-8 bg-slate-100/60 border-y border-slate-200" },
            react_1.default.createElement("div", { className: "max-w-7xl mx-auto space-y-6" },
                react_1.default.createElement("div", { className: "flex items-center justify-between" },
                    react_1.default.createElement("div", null,
                        react_1.default.createElement("span", { className: "text-amber-600 font-extrabold text-xs tracking-widest uppercase" }, "VISUAL GALLERY"),
                        react_1.default.createElement("h3", { className: "text-2xl font-serif font-bold text-slate-900" }, "Representative Student Experiences")),
                    react_1.default.createElement("button", { onClick: () => setActiveTab('gallery'), className: "text-xs font-bold text-slate-800 hover:text-amber-600 flex items-center gap-1" },
                        react_1.default.createElement("span", null, "View Full Gallery"),
                        react_1.default.createElement(lucide_react_1.ArrowRight, { className: "w-4 h-4" }))),
                react_1.default.createElement("div", { className: "grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3" }, [
                    { title: 'Sports', image: schoolData_1.IMAGES.sportsGround },
                    { title: 'Reading', image: schoolData_1.IMAGES.library },
                    { title: 'Cultural Activity', image: schoolData_1.IMAGES.culturalEvent },
                    { title: 'Science Learning', image: schoolData_1.IMAGES.scienceLab },
                    { title: 'Team Activity', image: schoolData_1.IMAGES.sportsDay },
                    { title: 'Strategy Game', image: schoolData_1.IMAGES.chessPlayer },
                    { title: 'Fitness', image: schoolData_1.IMAGES.runningTrack },
                ].map((photo) => (react_1.default.createElement("button", { type: "button", key: photo.title, onClick: () => onSelectImage(photo.title, photo.image), className: "h-32 rounded-xl overflow-hidden border border-slate-200 hover:border-amber-400 group" },
                    react_1.default.createElement("img", { src: photo.image, alt: `Representative ${photo.title}`, className: "w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" }))))),
                react_1.default.createElement("p", { className: "text-[11px] text-slate-500" },
                    "These images are design placeholders, not official photographs of ",
                    schoolData_1.SCHOOL_PROFILE.shortName,
                    "."))),
        react_1.default.createElement("section", { className: "py-16 px-4 sm:px-6 lg:px-8 bg-[#031428] text-white" },
            react_1.default.createElement("div", { className: "max-w-7xl mx-auto space-y-8" },
                react_1.default.createElement("div", { className: "text-left space-y-1" },
                    react_1.default.createElement("span", { className: "text-amber-400 font-extrabold text-xs tracking-widest uppercase" }, "STUDENT DEVELOPMENT"),
                    react_1.default.createElement("h2", { className: "text-3xl font-serif font-bold text-white" }, "Balanced Growth Through Learning And Participation")),
                react_1.default.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" }, [
                    { title: 'Academic Responsibility', desc: 'Regular attendance, preparation and consistent effort.', icon: lucide_react_1.BookOpen },
                    { title: 'Respectful Community', desc: 'Cooperation with teachers, classmates and families.', icon: lucide_react_1.HeartHandshake },
                    { title: 'Healthy Participation', desc: 'Taking part in appropriate physical and group activities.', icon: lucide_react_1.Activity },
                    { title: 'Creative Expression', desc: 'Building confidence through communication and cultural participation.', icon: lucide_react_1.Palette },
                ].map((item) => (react_1.default.createElement("div", { key: item.title, className: "bg-slate-900/80 p-5 rounded-xl border border-slate-800 space-y-3" },
                    react_1.default.createElement(item.icon, { className: "w-6 h-6 text-amber-400" }),
                    react_1.default.createElement("h4", { className: "font-serif font-bold text-sm text-white" }, item.title),
                    react_1.default.createElement("p", { className: "text-[11px] text-slate-400 leading-relaxed" }, item.desc))))),
                react_1.default.createElement("p", { className: "text-[11px] text-slate-400" }, "Current clubs, events and activity schedules should be confirmed directly with the college."))),
        react_1.default.createElement(AdmissionsBanner_1.AdmissionsBanner, { onOpenApplyModal: onOpenApplyModal })));
};
exports.CampusLifePage = CampusLifePage;

};
modules["/src/views/ContactUsPage"] = function(module, exports, require) {
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContactUsPage = void 0;
const react_1 = __importStar(require("react"));
const schoolData_1 = require("../data/schoolData");
const lucide_react_1 = require("lucide-react");
const ContactUsPage = ({ setActiveTab, onOpenApplyModal }) => {
    const [formPrepared, setFormPrepared] = (0, react_1.useState)(false);
    const [formData, setFormData] = (0, react_1.useState)({
        fullName: '',
        phone: '',
        queryType: 'Admission Enquiry',
        classApplying: 'Select Class',
        message: '',
    });
    const handleChange = (event) => {
        setFormData((current) => ({ ...current, [event.target.name]: event.target.value }));
    };
    const handleSubmit = (event) => {
        event.preventDefault();
        setFormPrepared(true);
    };
    return (react_1.default.createElement("div", { className: "space-y-0 font-sans text-slate-800" },
        react_1.default.createElement("section", { className: "relative bg-[#081B33] text-white pt-12 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden min-h-[420px] flex items-center" },
            react_1.default.createElement("div", { className: "absolute inset-0 z-0 opacity-20" },
                react_1.default.createElement("img", { src: schoolData_1.IMAGES.heroMain, alt: "Representative college campus", className: "w-full h-full object-cover" }),
                react_1.default.createElement("div", { className: "absolute inset-0 bg-gradient-to-r from-[#031428] via-[#081B33]/90 to-transparent" })),
            react_1.default.createElement("div", { className: "max-w-7xl mx-auto relative z-10 w-full space-y-4" },
                react_1.default.createElement("div", { className: "text-xs font-bold text-amber-400 tracking-wider flex items-center gap-2" },
                    react_1.default.createElement("span", null, "HOME"),
                    react_1.default.createElement("span", null, "/"),
                    react_1.default.createElement("span", null, "CONTACT")),
                react_1.default.createElement("h1", { className: "text-4xl sm:text-5xl font-serif font-bold text-white tracking-tight" }, "Visit & Verify"),
                react_1.default.createElement("p", { className: "text-amber-400 text-lg font-serif font-bold" }, "Contact information should come directly from the college."),
                react_1.default.createElement("p", { className: "text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl" }, "The supplied public sources verify the college identity and location but do not consistently provide an official phone number, email address or office hours. Those fields are intentionally not invented here."))),
        react_1.default.createElement("section", { className: "py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto" },
            react_1.default.createElement("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-12" },
                react_1.default.createElement("div", { className: "lg:col-span-5 space-y-6" },
                    react_1.default.createElement("div", { className: "space-y-2" },
                        react_1.default.createElement("h2", { className: "text-3xl font-serif font-bold text-slate-900" }, "Verified College Details"),
                        react_1.default.createElement("p", { className: "text-xs text-slate-600 leading-relaxed" }, "Use these details to identify the institution, then confirm current information through the public social page or an in-person campus visit.")),
                    react_1.default.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4" },
                        react_1.default.createElement("div", { className: "bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-start gap-3 sm:col-span-2" },
                            react_1.default.createElement("div", { className: "w-10 h-10 rounded-full bg-[#081B33] text-amber-400 flex items-center justify-center shrink-0" },
                                react_1.default.createElement(lucide_react_1.MapPin, { className: "w-5 h-5" })),
                            react_1.default.createElement("div", { className: "space-y-1" },
                                react_1.default.createElement("h4", { className: "font-bold text-xs text-slate-900" }, "Address"),
                                react_1.default.createElement("p", { className: "text-[11px] text-slate-600 leading-relaxed" }, schoolData_1.SCHOOL_PROFILE.location))),
                        react_1.default.createElement("div", { className: "bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-start gap-3" },
                            react_1.default.createElement("div", { className: "w-10 h-10 rounded-full bg-[#081B33] text-amber-400 flex items-center justify-center shrink-0" },
                                react_1.default.createElement(lucide_react_1.School, { className: "w-5 h-5" })),
                            react_1.default.createElement("div", { className: "space-y-1" },
                                react_1.default.createElement("h4", { className: "font-bold text-xs text-slate-900" }, "UDISE Code"),
                                react_1.default.createElement("p", { className: "text-[11px] text-slate-600" }, schoolData_1.SCHOOL_PROFILE.udise))),
                        react_1.default.createElement("div", { className: "bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-start gap-3" },
                            react_1.default.createElement("div", { className: "w-10 h-10 rounded-full bg-[#081B33] text-amber-400 flex items-center justify-center shrink-0" },
                                react_1.default.createElement(lucide_react_1.GraduationCap, { className: "w-5 h-5" })),
                            react_1.default.createElement("div", { className: "space-y-1" },
                                react_1.default.createElement("h4", { className: "font-bold text-xs text-slate-900" }, "Public Profile"),
                                react_1.default.createElement("p", { className: "text-[11px] text-slate-600" },
                                    "Established ",
                                    schoolData_1.SCHOOL_PROFILE.established,
                                    " \u00B7 Classes ",
                                    schoolData_1.SCHOOL_PROFILE.classes,
                                    " \u00B7 Co-Ed")))),
                    react_1.default.createElement("div", { className: "space-y-3 pt-2" },
                        react_1.default.createElement("h4", { className: "font-bold text-xs text-slate-900" }, "Official Social Profile"),
                        react_1.default.createElement("a", { href: schoolData_1.SCHOOL_PROFILE.facebook, target: "_blank", rel: "noreferrer", className: "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 hover:border-amber-500 hover:bg-amber-50 text-xs font-semibold text-slate-700 transition-colors" },
                            react_1.default.createElement(lucide_react_1.Facebook, { className: "w-4 h-4" }),
                            "Open Facebook page",
                            react_1.default.createElement(lucide_react_1.ExternalLink, { className: "w-3.5 h-3.5" })))),
                react_1.default.createElement("div", { className: "lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm" },
                    react_1.default.createElement("h3", { className: "text-2xl font-serif font-bold text-slate-900 mb-1" }, "Prepare An Enquiry"),
                    react_1.default.createElement("p", { className: "text-xs text-slate-500 mb-6" }, "This front-end prototype does not send data. Use it to organise your questions before contacting or visiting the college."),
                    formPrepared ? (react_1.default.createElement("div", { className: "bg-amber-50 border border-amber-200 text-amber-950 p-6 rounded-xl space-y-4" },
                        react_1.default.createElement(lucide_react_1.CheckCircle2, { className: "w-10 h-10 text-amber-600" }),
                        react_1.default.createElement("h4", { className: "font-serif font-bold text-lg" }, "Your Enquiry Notes Are Ready"),
                        react_1.default.createElement("div", { className: "text-xs text-slate-700 space-y-1" },
                            react_1.default.createElement("p", null,
                                react_1.default.createElement("strong", null, "Name:"),
                                " ",
                                formData.fullName),
                            react_1.default.createElement("p", null,
                                react_1.default.createElement("strong", null, "Phone:"),
                                " ",
                                formData.phone),
                            react_1.default.createElement("p", null,
                                react_1.default.createElement("strong", null, "Query:"),
                                " ",
                                formData.queryType),
                            react_1.default.createElement("p", null,
                                react_1.default.createElement("strong", null, "Class:"),
                                " ",
                                formData.classApplying),
                            react_1.default.createElement("p", null,
                                react_1.default.createElement("strong", null, "Message:"),
                                " ",
                                formData.message)),
                        react_1.default.createElement("p", { className: "text-xs text-slate-600" }, "Please take these notes to the college office or use the official Facebook page. No information has been transmitted by this website."),
                        react_1.default.createElement("button", { type: "button", onClick: () => setFormPrepared(false), className: "text-xs font-bold text-amber-800 hover:text-amber-900" }, "Edit enquiry"))) : (react_1.default.createElement("form", { onSubmit: handleSubmit, className: "space-y-4 text-xs" },
                        react_1.default.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4" },
                            react_1.default.createElement("div", null,
                                react_1.default.createElement("label", { htmlFor: "contact-name", className: "block font-semibold text-slate-700 mb-1" }, "Full Name *"),
                                react_1.default.createElement("input", { id: "contact-name", type: "text", name: "fullName", required: true, value: formData.fullName, onChange: handleChange, placeholder: "Your name", className: "w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" })),
                            react_1.default.createElement("div", null,
                                react_1.default.createElement("label", { htmlFor: "contact-phone", className: "block font-semibold text-slate-700 mb-1" }, "Phone Number *"),
                                react_1.default.createElement("input", { id: "contact-phone", type: "tel", name: "phone", required: true, value: formData.phone, onChange: handleChange, placeholder: "Your phone number", className: "w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" }))),
                        react_1.default.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4" },
                            react_1.default.createElement("div", null,
                                react_1.default.createElement("label", { htmlFor: "query-type", className: "block font-semibold text-slate-700 mb-1" }, "Query Type"),
                                react_1.default.createElement("select", { id: "query-type", name: "queryType", value: formData.queryType, onChange: handleChange, className: "w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white" },
                                    react_1.default.createElement("option", null, "Admission Enquiry"),
                                    react_1.default.createElement("option", null, "Class & Subject Information"),
                                    react_1.default.createElement("option", null, "Fee & Document Information"),
                                    react_1.default.createElement("option", null, "Campus Visit"),
                                    react_1.default.createElement("option", null, "General Information"))),
                            react_1.default.createElement("div", null,
                                react_1.default.createElement("label", { htmlFor: "class-applying", className: "block font-semibold text-slate-700 mb-1" }, "Class"),
                                react_1.default.createElement("select", { id: "class-applying", name: "classApplying", value: formData.classApplying, onChange: handleChange, className: "w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white" },
                                    react_1.default.createElement("option", null, "Select Class"),
                                    ['VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'].map((grade) => react_1.default.createElement("option", { key: grade },
                                        "Class ",
                                        grade))))),
                        react_1.default.createElement("div", null,
                            react_1.default.createElement("label", { htmlFor: "contact-message", className: "block font-semibold text-slate-700 mb-1" }, "Questions *"),
                            react_1.default.createElement("textarea", { id: "contact-message", name: "message", required: true, rows: 5, value: formData.message, onChange: handleChange, placeholder: "Write the details you want to confirm with the college...", className: "w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" })),
                        react_1.default.createElement("button", { type: "submit", className: "bg-[#081B33] hover:bg-slate-900 text-white font-bold px-6 py-2.5 rounded-lg flex items-center gap-2 shadow-md transition-all" },
                            react_1.default.createElement("span", null, "Prepare Enquiry Notes"),
                            react_1.default.createElement(lucide_react_1.ArrowRight, { className: "w-4 h-4 text-amber-400" }))))))),
        react_1.default.createElement("section", { className: "py-16 px-4 sm:px-6 lg:px-8 bg-[#031428] text-white" },
            react_1.default.createElement("div", { className: "max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center" },
                react_1.default.createElement("div", { className: "lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl relative h-72" },
                    react_1.default.createElement("div", { className: "absolute inset-0 bg-slate-900/90 flex flex-col justify-between p-4" },
                        react_1.default.createElement("div", { className: "bg-[#081B33] border border-amber-400/40 p-3 rounded-xl flex items-center gap-3" },
                            react_1.default.createElement(lucide_react_1.MapPin, { className: "w-6 h-6 text-amber-400 shrink-0" }),
                            react_1.default.createElement("div", null,
                                react_1.default.createElement("h4", { className: "font-serif font-bold text-sm text-white" }, schoolData_1.SCHOOL_PROFILE.shortName),
                                react_1.default.createElement("p", { className: "text-[10px] text-slate-300" }, schoolData_1.SCHOOL_PROFILE.location))),
                        react_1.default.createElement("span", { className: "text-[11px] text-slate-400 bg-slate-800 px-2.5 py-1 rounded self-start" }, "Nauranga \u00B7 Bhitergaon \u00B7 Kanpur Nagar"))),
                react_1.default.createElement("div", { className: "lg:col-span-4 space-y-4" },
                    react_1.default.createElement("span", { className: "text-amber-400 font-extrabold text-xs tracking-widest uppercase" }, "VISIT THE CAMPUS"),
                    react_1.default.createElement("h3", { className: "text-2xl sm:text-3xl font-serif font-bold text-white" }, "Verify Details In Person"),
                    react_1.default.createElement("p", { className: "text-xs text-slate-300 leading-relaxed" }, "An in-person visit is the most reliable way to confirm admission dates, fees, subjects, documents, office hours and facilities."),
                    react_1.default.createElement("a", { href: schoolData_1.SCHOOL_PROFILE.directions, target: "_blank", rel: "noreferrer", className: "inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-5 py-2.5 rounded-lg shadow-md" },
                        react_1.default.createElement("span", null, "Open Map Search"),
                        react_1.default.createElement(lucide_react_1.Navigation, { className: "w-3.5 h-3.5" }))),
                react_1.default.createElement("div", { className: "lg:col-span-3 rounded-xl overflow-hidden border border-slate-800 hidden lg:block" },
                    react_1.default.createElement("img", { src: schoolData_1.IMAGES.heroStudents, alt: "Representative students", className: "w-full h-64 object-cover" })))),
        react_1.default.createElement("section", { className: "py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10" },
            react_1.default.createElement("div", { className: "text-center" },
                react_1.default.createElement("h2", { className: "text-3xl font-serif font-bold text-slate-900" }, "Useful Next Steps")),
            react_1.default.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" }, [
                { title: 'Admission Information', desc: 'Review verified class-range information and questions to ask.', icon: lucide_react_1.HelpCircle, action: 'View Admissions', tab: 'admissions' },
                { title: 'Academic Stages', desc: 'See the learning journey from class VI to XII.', icon: lucide_react_1.FileText, action: 'View Academics', tab: 'academics' },
                { title: 'Public Sources', desc: 'Use the linked directories and social profile for verification.', icon: lucide_react_1.ExternalLink, action: 'View Sources', tab: 'contact' },
                { title: 'Prepare Enquiry', desc: 'Organise your questions before visiting the campus.', icon: lucide_react_1.MessageSquare, action: 'Open Enquiry', tab: 'contact' },
            ].map((item) => (react_1.default.createElement("div", { key: item.title, className: "bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3 hover:border-amber-400 transition-colors flex flex-col justify-between" },
                react_1.default.createElement("div", { className: "space-y-2" },
                    react_1.default.createElement("div", { className: "w-10 h-10 rounded-xl bg-[#081B33] text-amber-400 flex items-center justify-center" },
                        react_1.default.createElement(item.icon, { className: "w-5 h-5" })),
                    react_1.default.createElement("h4", { className: "font-serif font-bold text-sm text-slate-900" }, item.title),
                    react_1.default.createElement("p", { className: "text-[11px] text-slate-500 leading-relaxed" }, item.desc)),
                react_1.default.createElement("button", { onClick: () => item.title === 'Prepare Enquiry' ? onOpenApplyModal() : setActiveTab(item.tab), className: "text-xs font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1 pt-2" },
                    react_1.default.createElement("span", null, item.action),
                    react_1.default.createElement(lucide_react_1.ArrowRight, { className: "w-3.5 h-3.5" })))))),
            react_1.default.createElement("div", { className: "bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-950" },
                react_1.default.createElement(lucide_react_1.AlertCircle, { className: "w-5 h-5 shrink-0" }),
                react_1.default.createElement("p", null, "Before launch, add an official phone number, email address and office hours only after the college administration approves them.")))));
};
exports.ContactUsPage = ContactUsPage;

};
modules["/src/views/FacilitiesGalleryPage"] = function(module, exports, require) {
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.FacilitiesGalleryPage = void 0;
const react_1 = __importStar(require("react"));
const schoolData_1 = require("../data/schoolData");
const AdmissionsBanner_1 = require("../components/AdmissionsBanner");
const lucide_react_1 = require("lucide-react");
const FacilitiesGalleryPage = ({ setActiveTab, onOpenApplyModal, onSelectImage, }) => {
    const [activeFilter, setActiveFilter] = (0, react_1.useState)('All');
    const filteredItems = activeFilter === 'All' ? schoolData_1.GALLERY_ITEMS : schoolData_1.GALLERY_ITEMS.filter((item) => item.category === activeFilter);
    return (react_1.default.createElement("div", { className: "space-y-0 font-sans text-slate-800" },
        react_1.default.createElement("section", { className: "relative bg-[#081B33] text-white pt-12 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden min-h-[420px] flex items-center" },
            react_1.default.createElement("div", { className: "absolute inset-0 z-0 opacity-20" },
                react_1.default.createElement("img", { src: schoolData_1.IMAGES.heroMain, alt: "Representative educational campus", className: "w-full h-full object-cover" }),
                react_1.default.createElement("div", { className: "absolute inset-0 bg-gradient-to-r from-[#031428] via-[#081B33]/90 to-transparent" })),
            react_1.default.createElement("div", { className: "max-w-7xl mx-auto relative z-10 w-full space-y-4" },
                react_1.default.createElement("div", { className: "text-xs font-bold text-amber-400 tracking-wider flex items-center gap-2" },
                    react_1.default.createElement("span", null, "HOME"),
                    react_1.default.createElement("span", null, "/"),
                    react_1.default.createElement("span", null, "FACILITIES & GALLERY")),
                react_1.default.createElement("h1", { className: "text-4xl sm:text-5xl font-serif font-bold text-white tracking-tight" }, "Facilities & Gallery"),
                react_1.default.createElement("p", { className: "text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl" },
                    "Explore the types of learning spaces that support school education. Exact facilities at ",
                    schoolData_1.SCHOOL_PROFILE.shortName,
                    " must be verified with the college and replaced with official photographs before launch."))),
        react_1.default.createElement("section", { className: "py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10" },
            react_1.default.createElement("div", { className: "text-center space-y-1" },
                react_1.default.createElement("span", { className: "text-amber-600 font-extrabold text-xs tracking-widest uppercase" }, "FACILITY INFORMATION"),
                react_1.default.createElement("h2", { className: "text-3xl font-serif font-bold text-slate-900" }, "Confirm What Is Available On Campus")),
            react_1.default.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" }, [
                { title: 'Classrooms', desc: 'Ask about classroom capacity, furniture, ventilation and teaching resources.', image: schoolData_1.IMAGES.smartClassroom, icon: lucide_react_1.Users },
                { title: 'Science Resources', desc: 'Confirm current practical-learning resources for the relevant classes and subjects.', image: schoolData_1.IMAGES.scienceLab, icon: lucide_react_1.FlaskConical },
                { title: 'Digital Resources', desc: 'Ask whether computer or digital-learning facilities are currently available.', image: schoolData_1.IMAGES.computerLab, icon: lucide_react_1.Laptop },
                { title: 'Reading Resources', desc: 'Confirm library, textbook and reference-material availability for students.', image: schoolData_1.IMAGES.library, icon: lucide_react_1.BookOpen },
                { title: 'Sports Space', desc: 'Ask about available games, physical-education activities and play areas.', image: schoolData_1.IMAGES.sportsGround, icon: lucide_react_1.Activity },
                { title: 'Student Activities', desc: 'Confirm cultural, speaking, creative and group activities for the current session.', image: schoolData_1.IMAGES.culturalEvent, icon: lucide_react_1.Camera },
                { title: 'Safety & Support', desc: 'Ask the college about supervision, first aid, drinking water and campus safety arrangements.', image: schoolData_1.IMAGES.medicalRoom, icon: lucide_react_1.ShieldCheck },
                { title: 'Campus Access', desc: `Visit the college at ${schoolData_1.SCHOOL_PROFILE.locality} to inspect facilities directly.`, image: schoolData_1.IMAGES.campusAerial, icon: lucide_react_1.MapPin },
            ].map((facility) => (react_1.default.createElement("div", { key: facility.title, className: "bg-white rounded-xl overflow-hidden border border-slate-200 shadow-sm hover:border-amber-400 hover:shadow-md transition-all flex flex-col justify-between" },
                react_1.default.createElement("div", null,
                    react_1.default.createElement("div", { className: "p-4 flex items-center gap-3" },
                        react_1.default.createElement("div", { className: "w-10 h-10 rounded-xl bg-[#081B33] text-amber-400 flex items-center justify-center shrink-0" },
                            react_1.default.createElement(facility.icon, { className: "w-5 h-5" })),
                        react_1.default.createElement("h3", { className: "font-serif font-bold text-sm text-slate-900" }, facility.title)),
                    react_1.default.createElement("div", { className: "h-36 overflow-hidden" },
                        react_1.default.createElement("img", { src: facility.image, alt: `Representative ${facility.title}`, className: "w-full h-full object-cover hover:scale-105 transition-transform duration-300" })),
                    react_1.default.createElement("div", { className: "p-4" },
                        react_1.default.createElement("p", { className: "text-xs text-slate-600 leading-relaxed" }, facility.desc))),
                react_1.default.createElement("div", { className: "p-4 pt-0" },
                    react_1.default.createElement("button", { onClick: onOpenApplyModal, className: "text-xs font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1" },
                        react_1.default.createElement("span", null, "Ask The College"),
                        react_1.default.createElement(lucide_react_1.ArrowRight, { className: "w-3.5 h-3.5" }))))))),
            react_1.default.createElement("div", { className: "bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-950 leading-relaxed" }, "The supplied sources do not provide a verified, complete facility inventory. This section is written as a confirmation guide rather than as a list of guaranteed amenities.")),
        react_1.default.createElement("section", { className: "py-16 px-4 sm:px-6 lg:px-8 bg-slate-100/60 border-t border-slate-200" },
            react_1.default.createElement("div", { className: "max-w-7xl mx-auto space-y-8" },
                react_1.default.createElement("div", { className: "text-center space-y-1" },
                    react_1.default.createElement("span", { className: "text-amber-600 font-extrabold text-xs tracking-widest uppercase" }, "DESIGN GALLERY"),
                    react_1.default.createElement("h2", { className: "text-3xl font-serif font-bold text-slate-900" }, "Replace With Approved College Photographs")),
                react_1.default.createElement("div", { className: "flex flex-wrap items-center justify-center gap-2" }, ['All', 'Campus', 'Academics', 'Events', 'Sports', 'Achievements'].map((category) => {
                    const isSelected = activeFilter === category;
                    return (react_1.default.createElement("button", { key: category, onClick: () => setActiveFilter(category), className: `px-4 py-2 rounded-lg text-xs font-semibold transition-all ${isSelected ? 'bg-[#081B33] text-white shadow-sm' : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'}` }, category));
                })),
                react_1.default.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4" }, filteredItems.map((item) => (react_1.default.createElement("button", { type: "button", key: item.id, onClick: () => onSelectImage(item.title, item.image), className: "group relative h-48 rounded-xl overflow-hidden border border-slate-200 shadow-sm cursor-pointer text-left" },
                    react_1.default.createElement("img", { src: item.image, alt: `Representative ${item.title}`, className: "w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" }),
                    react_1.default.createElement("span", { className: "absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3" },
                        react_1.default.createElement("span", { className: "text-xs font-bold text-white" }, item.title)))))),
                react_1.default.createElement("div", { className: "text-center pt-4" },
                    react_1.default.createElement("button", { onClick: () => setActiveTab('contact'), className: "bg-white border border-slate-300 hover:border-amber-400 text-slate-800 font-bold text-xs px-6 py-2.5 rounded-lg flex items-center gap-2 mx-auto shadow-sm" },
                        react_1.default.createElement("span", null, "Share Official Photos For Replacement"),
                        react_1.default.createElement(lucide_react_1.ArrowRight, { className: "w-3.5 h-3.5 text-amber-500" }))))),
        react_1.default.createElement(AdmissionsBanner_1.AdmissionsBanner, { onOpenApplyModal: onOpenApplyModal })));
};
exports.FacilitiesGalleryPage = FacilitiesGalleryPage;

};
modules["/src/views/HomePage"] = function(module, exports, require) {
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HomePage = void 0;
const react_1 = __importDefault(require("react"));
const lucide_react_1 = require("lucide-react");
const AdmissionsBanner_1 = require("../components/AdmissionsBanner");
const ScrollFrameScene_1 = require("../components/ScrollFrameScene");
const StatsBar_1 = require("../components/StatsBar");
const schoolData_1 = require("../data/schoolData");
const pillars = [
    { label: 'Academic Foundations', icon: lucide_react_1.BookOpen },
    { label: 'Discipline & Values', icon: lucide_react_1.UserCheck },
    { label: 'Curiosity & Growth', icon: lucide_react_1.Lightbulb },
    { label: 'Community Learning', icon: lucide_react_1.Globe },
];
const streamIconMap = {
    Atom: lucide_react_1.Atom,
    Building2: lucide_react_1.Building2,
    BookOpenCheck: lucide_react_1.BookOpenCheck,
    Laptop: lucide_react_1.Laptop,
};
const HomePage = ({ setActiveTab, onOpenApplyModal, onOpenVirtualTour, onSelectImage, }) => {
    return (react_1.default.createElement("div", { className: "space-y-0 font-sans" },
        react_1.default.createElement(ScrollFrameScene_1.ScrollFrameScene, null,
            react_1.default.createElement("article", { className: "scroll-story__chapter scroll-story__chapter--left", "data-frame-range": "0-59" },
                react_1.default.createElement("div", { className: "scroll-story__content max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8" },
                    react_1.default.createElement("div", { className: "max-w-2xl space-y-6 text-left" },
                        react_1.default.createElement("span", { className: "text-amber-300 font-extrabold text-xs tracking-[0.22em] uppercase bg-amber-500/10 px-3.5 py-1.5 rounded-full border border-amber-300/30 inline-block backdrop-blur-sm" },
                            "ESTABLISHED ",
                            schoolData_1.SCHOOL_PROFILE.established,
                            " \u00B7 NAURANGA, KANPUR NAGAR"),
                        react_1.default.createElement("h1", { className: "text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-white tracking-tight leading-[1.12] text-balance" },
                            "Learning Rooted In ",
                            react_1.default.createElement("br", null),
                            react_1.default.createElement("span", { className: "text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-500" }, "Knowledge And Values")),
                        react_1.default.createElement("p", { className: "text-slate-100 text-sm sm:text-base leading-relaxed max-w-xl drop-shadow-sm" },
                            schoolData_1.SCHOOL_PROFILE.name,
                            " is a co-educational day school in Nauranga serving classes ",
                            schoolData_1.SCHOOL_PROFILE.classes,
                            ", with a focus on steady learning, discipline and student development."),
                        react_1.default.createElement("div", { className: "flex flex-wrap items-center gap-4 pt-2" },
                            react_1.default.createElement("button", { onClick: () => setActiveTab('about'), className: "bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 transition-all transform active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300" },
                                react_1.default.createElement("span", null, "Discover The College"),
                                react_1.default.createElement(lucide_react_1.ArrowRight, { className: "w-4 h-4" })),
                            react_1.default.createElement("button", { onClick: onOpenVirtualTour, className: "border-2 border-white/60 hover:border-amber-400 text-white hover:text-amber-300 font-semibold text-sm px-6 py-2.5 rounded-lg flex items-center gap-2.5 transition-all bg-slate-950/30 backdrop-blur-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300" },
                                react_1.default.createElement("span", null, "View Visual Journey"),
                                react_1.default.createElement(lucide_react_1.Play, { className: "w-4 h-4 fill-current text-amber-400" })))))),
            react_1.default.createElement("article", { className: "scroll-story__chapter scroll-story__chapter--right", "data-frame-range": "60-119" },
                react_1.default.createElement("div", { className: "scroll-story__content max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 flex items-center justify-end" },
                    react_1.default.createElement("div", { className: "max-w-xl space-y-6 text-left" },
                        react_1.default.createElement("span", { className: "text-amber-300 font-extrabold text-xs tracking-widest uppercase" }, "ABOUT PGGIC NAURANGA"),
                        react_1.default.createElement("h2", { className: "text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight leading-tight text-balance" }, "Supporting Learners From Middle To Senior Secondary"),
                        react_1.default.createElement("p", { className: "text-slate-100 text-sm leading-relaxed drop-shadow-sm" },
                            "Public school records list the college in Nauranga, Bhitergaon block, with classes VI\u2013XII and UDISE code ",
                            schoolData_1.SCHOOL_PROFILE.udise,
                            ". The website presents this verified profile through a modern, accessible experience."),
                        react_1.default.createElement("div", { className: "grid grid-cols-2 gap-3 pt-2" }, pillars.map((item) => (react_1.default.createElement("div", { key: item.label, className: "flex items-center gap-3 p-3 rounded-xl bg-[#031428]/50 border border-white/15 backdrop-blur-md shadow-lg" },
                            react_1.default.createElement("div", { className: "w-10 h-10 rounded-lg bg-amber-500/15 text-amber-300 flex items-center justify-center shrink-0" },
                                react_1.default.createElement(item.icon, { className: "w-5 h-5" })),
                            react_1.default.createElement("span", { className: "text-xs font-bold text-white" }, item.label))))),
                        react_1.default.createElement("button", { onClick: () => setActiveTab('about'), className: "bg-[#081B33]/85 hover:bg-slate-950 text-white font-bold text-xs px-6 py-3 rounded-lg flex items-center gap-2 shadow-md transition-all border border-white/15 backdrop-blur-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300" },
                            react_1.default.createElement("span", null, "Read The College Profile"),
                            react_1.default.createElement(lucide_react_1.ArrowRight, { className: "w-4 h-4 text-amber-400" }))))),
            react_1.default.createElement("article", { className: "scroll-story__chapter scroll-story__chapter--wide", "data-frame-range": "120-239" },
                react_1.default.createElement("div", { className: "scroll-story__content max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 space-y-7" },
                    react_1.default.createElement("div", { className: "flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 max-w-5xl" },
                        react_1.default.createElement("div", null,
                            react_1.default.createElement("span", { className: "text-amber-300 font-extrabold text-xs tracking-widest uppercase" }, "ACADEMIC JOURNEY"),
                            react_1.default.createElement("h2", { className: "text-3xl sm:text-4xl font-serif font-bold text-white mt-1 text-balance" }, "Learning Across Classes VI\u2013XII")),
                        react_1.default.createElement("button", { onClick: () => setActiveTab('academics'), className: "text-xs font-bold text-white hover:text-amber-300 flex items-center gap-1 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300" },
                            react_1.default.createElement("span", null, "Explore Academics"),
                            react_1.default.createElement(lucide_react_1.ArrowRight, { className: "w-4 h-4" }))),
                    react_1.default.createElement("div", { className: "grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4" }, schoolData_1.STREAMS.map((stream) => {
                        const Icon = streamIconMap[stream.icon] || lucide_react_1.BookOpen;
                        return (react_1.default.createElement("div", { key: stream.id, className: "rounded-xl p-4 sm:p-5 border border-white/15 bg-[#031428]/62 backdrop-blur-md shadow-xl space-y-3 flex flex-col justify-between" },
                            react_1.default.createElement("div", { className: "space-y-3" },
                                react_1.default.createElement("div", { className: "w-11 h-11 rounded-xl bg-amber-500/15 text-amber-300 flex items-center justify-center border border-amber-300/15" },
                                    react_1.default.createElement(Icon, { className: "w-5 h-5" })),
                                react_1.default.createElement("h3", { className: "font-serif font-bold text-base text-white" }, stream.title),
                                react_1.default.createElement("p", { className: "text-xs text-slate-200 leading-relaxed" }, stream.subjects)),
                            react_1.default.createElement("button", { onClick: () => setActiveTab('academics'), className: "text-xs font-bold text-amber-300 hover:text-amber-200 flex items-center gap-1 pt-1 self-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300" },
                                react_1.default.createElement("span", null, "Learn More"),
                                react_1.default.createElement(lucide_react_1.ArrowRight, { className: "w-3.5 h-3.5" }))));
                    })))),
            react_1.default.createElement("article", { className: "scroll-story__chapter scroll-story__chapter--left", "data-frame-range": "240-299" },
                react_1.default.createElement("div", { className: "scroll-story__content max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center" },
                    react_1.default.createElement("div", { className: "lg:col-span-5 space-y-5" },
                        react_1.default.createElement("span", { className: "text-amber-300 font-extrabold text-xs tracking-widest uppercase" }, "STUDENT LIFE"),
                        react_1.default.createElement("h2", { className: "text-3xl sm:text-4xl font-serif font-bold text-white leading-tight" },
                            "Learn. Participate. ",
                            react_1.default.createElement("br", null),
                            "Grow. Together."),
                        react_1.default.createElement("p", { className: "text-sm text-slate-100 leading-relaxed max-w-lg drop-shadow-sm" }, "Classroom learning is strengthened by communication, cultural participation, physical activity and shared responsibility within the college community."),
                        react_1.default.createElement("button", { onClick: () => setActiveTab('campus-life'), className: "border border-white/40 hover:border-amber-400 text-white hover:text-amber-300 text-xs font-bold px-5 py-2.5 rounded-lg flex items-center gap-2 transition-all bg-slate-950/35 backdrop-blur-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300" },
                            react_1.default.createElement("span", null, "Explore Student Life"),
                            react_1.default.createElement(lucide_react_1.ArrowRight, { className: "w-4 h-4 text-amber-400" }))),
                    react_1.default.createElement("div", { className: "lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3 self-end" }, [
                        { title: 'Study', image: schoolData_1.IMAGES.studentsStudying },
                        { title: 'Reading', image: schoolData_1.IMAGES.library },
                        { title: 'Science', image: schoolData_1.IMAGES.scienceLab },
                        { title: 'Activities', image: schoolData_1.IMAGES.culturalEvent },
                    ].map((item) => (react_1.default.createElement("button", { type: "button", key: item.title, onClick: () => setActiveTab('campus-life'), className: "relative h-32 sm:h-44 rounded-xl overflow-hidden group border border-white/20 shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300", "aria-label": `Explore ${item.title}` },
                        react_1.default.createElement("img", { src: item.image, alt: "", className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" }),
                        react_1.default.createElement("span", { className: "absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" }),
                        react_1.default.createElement("span", { className: "absolute bottom-3 left-3 right-3 text-center text-sm font-serif font-bold text-white tracking-wide" }, item.title)))))))),
        react_1.default.createElement("div", { className: "-mt-12 relative z-20 px-4 sm:px-6 lg:px-8 pointer-events-none" },
            react_1.default.createElement("div", { className: "pointer-events-auto" },
                react_1.default.createElement(StatsBar_1.StatsBar, { variant: "light" }))),
        react_1.default.createElement(AdmissionsBanner_1.AdmissionsBanner, { onOpenApplyModal: onOpenApplyModal }),
        react_1.default.createElement("section", { className: "py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10" },
            react_1.default.createElement("div", { className: "lg:col-span-7 space-y-6" },
                react_1.default.createElement("div", { className: "flex items-center justify-between gap-4" },
                    react_1.default.createElement("div", null,
                        react_1.default.createElement("span", { className: "text-amber-600 font-extrabold text-xs tracking-widest uppercase" }, "VISUAL GALLERY"),
                        react_1.default.createElement("h3", { className: "text-2xl font-serif font-bold text-slate-900" }, "Learning, Participation And Growth")),
                    react_1.default.createElement("button", { onClick: () => setActiveTab('gallery'), className: "text-xs font-bold text-slate-700 hover:text-amber-600 flex items-center gap-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500" },
                        react_1.default.createElement("span", null, "View Gallery"),
                        react_1.default.createElement(lucide_react_1.ArrowRight, { className: "w-3.5 h-3.5" }))),
                react_1.default.createElement("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-3" }, [
                    { title: 'Learning Environment', image: schoolData_1.IMAGES.campusAerial },
                    { title: 'Sports and Fitness', image: schoolData_1.IMAGES.sportsDay },
                    { title: 'Student Achievement', image: schoolData_1.IMAGES.trophyWin },
                    { title: 'Cultural Participation', image: schoolData_1.IMAGES.culturalEvent },
                ].map((image) => (react_1.default.createElement("button", { type: "button", key: image.title, onClick: () => onSelectImage(image.title, image.image), className: "h-36 rounded-xl overflow-hidden border border-slate-200 group focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500", "aria-label": `Open ${image.title}` },
                    react_1.default.createElement("img", { src: image.image, alt: image.title, className: "w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" }))))),
                react_1.default.createElement("p", { className: "text-[11px] text-slate-500" }, "Representative education imagery is currently used. Replace it with approved PGGIC photographs before the public launch.")),
            react_1.default.createElement("div", { className: "lg:col-span-5 space-y-6" },
                react_1.default.createElement("div", null,
                    react_1.default.createElement("span", { className: "text-amber-600 font-extrabold text-xs tracking-widest uppercase" }, "VERIFIED PROFILE"),
                    react_1.default.createElement("h3", { className: "text-2xl font-serif font-bold text-slate-900" }, "College At A Glance")),
                react_1.default.createElement("div", { className: "bg-slate-50 border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4" },
                    react_1.default.createElement(lucide_react_1.BadgeCheck, { className: "w-8 h-8 text-amber-500" }),
                    react_1.default.createElement("p", { className: "text-xs sm:text-sm text-slate-700 leading-relaxed" }, "The core identity shown on this website is drawn from public school-directory listings and the college\u2019s public social profile."),
                    react_1.default.createElement("div", { className: "space-y-3 pt-2 border-t border-slate-200/80 text-xs text-slate-700" },
                        react_1.default.createElement("div", { className: "flex items-start gap-3" },
                            react_1.default.createElement(lucide_react_1.CalendarDays, { className: "w-4 h-4 text-amber-600 shrink-0 mt-0.5" }),
                            react_1.default.createElement("span", null,
                                "Established in ",
                                schoolData_1.SCHOOL_PROFILE.established)),
                        react_1.default.createElement("div", { className: "flex items-start gap-3" },
                            react_1.default.createElement(lucide_react_1.School, { className: "w-4 h-4 text-amber-600 shrink-0 mt-0.5" }),
                            react_1.default.createElement("span", null,
                                schoolData_1.SCHOOL_PROFILE.type,
                                ", classes ",
                                schoolData_1.SCHOOL_PROFILE.classes)),
                        react_1.default.createElement("div", { className: "flex items-start gap-3" },
                            react_1.default.createElement(lucide_react_1.MapPin, { className: "w-4 h-4 text-amber-600 shrink-0 mt-0.5" }),
                            react_1.default.createElement("span", null, schoolData_1.SCHOOL_PROFILE.location))))))));
};
exports.HomePage = HomePage;

};
load('/src/main');
})();
