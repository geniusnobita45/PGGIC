import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let ts;
let compile;
let tailwindPackageRoot;
try {
  ts = require('typescript');
  ({ compile } = require('tailwindcss'));
  tailwindPackageRoot = path.dirname(require.resolve('tailwindcss/package.json'));
} catch {
  ts = require('/opt/nvm/versions/node/v22.16.0/lib/node_modules/typescript/lib/typescript.js');
  ({ compile } = require('/opt/nvm/versions/node/v22.16.0/lib/node_modules/tailwindcss/dist/lib.js'));
  tailwindPackageRoot = '/opt/nvm/versions/node/v22.16.0/lib/node_modules/tailwindcss';
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcRoot = path.join(root, 'src');
const outRoot = path.join(root, '.standalone');

async function walk(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(full));
    else if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith('.d.ts')) files.push(full);
  }
  return files;
}

function moduleId(file) {
  return `/${path.relative(root, file).replaceAll(path.sep, '/').replace(/\.(ts|tsx)$/, '')}`;
}

const sourceFiles = await walk(srcRoot);
const modules = [];
const diagnostics = [];
for (const file of sourceFiles) {
  const source = await fs.readFile(file, 'utf8');
  const result = ts.transpileModule(source, {
    fileName: file,
    reportDiagnostics: true,
    compilerOptions: {
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.React,
      esModuleInterop: true,
      allowSyntheticDefaultImports: true,
      isolatedModules: true,
    },
  });
  if (result.diagnostics?.length) diagnostics.push(...result.diagnostics.map((item) => ({ file, item })));
  modules.push({ id: moduleId(file), code: result.outputText });
}

if (diagnostics.length) {
  for (const { file, item } of diagnostics) {
    const message = ts.flattenDiagnosticMessageText(item.messageText, '\n');
    console.error(`${path.relative(root, file)}: ${message}`);
  }
  throw new Error(`Standalone transpilation failed with ${diagnostics.length} diagnostic(s).`);
}

const runtime = String.raw`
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
`;

const moduleCode = modules.map(({ id, code }) => `modules[${JSON.stringify(id)}] = function(module, exports, require) {\n${code}\n};`).join('\n');
const bundle = `${runtime}\n${moduleCode}\nload('/src/main');\n})();\n`;

const candidates = new Set();
for (const file of sourceFiles) {
  const source = await fs.readFile(file, 'utf8');
  const tokens = source.match(/[!@A-Za-z0-9_:\-./%#\[\](),&]+/g) || [];
  for (let token of tokens) {
    token = token.replace(/^[,.;]+|[,.;]+$/g, '');
    if (token && token.length < 180) candidates.add(token);
  }
}

const twRoot = tailwindPackageRoot;
const theme = await fs.readFile(path.join(twRoot, 'theme.css'), 'utf8');
const preflight = await fs.readFile(path.join(twRoot, 'preflight.css'), 'utf8');
const tailwind = await compile(`${theme}\n@tailwind utilities;`);
const utilities = tailwind.build([...candidates]);
const customCss = (await fs.readFile(path.join(srcRoot, 'index.css'), 'utf8')).replace(/^@import\s+["']tailwindcss["'];?\s*/m, '');
const css = `${preflight}\n${utilities}\n${customCss}`;

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="theme-color" content="#031428" />
  <meta name="description" content="Pandit Guru Prasad Gaya Prasad Inter College, Nauranga, Ghatampur — a co-educational day school serving Classes VI–XII in Kanpur Nagar, Uttar Pradesh." />
  <title>PGGIC Nauranga | Pandit Guru Prasad Gaya Prasad Inter College</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Plus+Jakarta+Sans:ital,wght@0,300..800;1,300..800&family=Great+Vibes&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/standalone.css" />
  <script>window.SCROLL_SEQUENCE_CONFIG = window.SCROLL_SEQUENCE_CONFIG || {};</script>
</head>
<body class="bg-slate-50 text-slate-800 font-sans antialiased selection:bg-amber-400 selection:text-slate-900">
  <div id="root"></div>
  <script src="/standalone.js"></script>
</body>
</html>`;

await fs.mkdir(outRoot, { recursive: true });
await Promise.all([
  fs.writeFile(path.join(outRoot, 'standalone.js'), bundle),
  fs.writeFile(path.join(outRoot, 'standalone.css'), css),
  fs.writeFile(path.join(outRoot, 'index.html'), html),
]);
console.log(`Standalone build generated from ${sourceFiles.length} source modules.`);
console.log(`CSS candidates: ${candidates.size}; bundle: ${(Buffer.byteLength(bundle) / 1024).toFixed(1)} KiB.`);
