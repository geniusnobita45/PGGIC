import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const frameDirectory = path.join(root, 'public', 'frames_30fps');
const outputPath = path.join(root, 'public', 'frames-manifest.json');
const framePattern = /^frame_(\d+)\.(webp|png)$/i;

const directoryEntries = await fs.readdir(frameDirectory, { withFileTypes: true });
const frames = directoryEntries
  .filter((entry) => entry.isFile() && framePattern.test(entry.name))
  .map((entry) => {
    const match = entry.name.match(framePattern);
    return { name: entry.name, number: Number(match[1]), extension: match[2].toLowerCase() };
  })
  .sort((a, b) => a.number - b.number);

if (frames.length === 0) {
  throw new Error(`No frame_XXXX.webp or frame_XXXX.png files found in ${frameDirectory}`);
}

const firstNumber = frames[0].number;
const missing = [];
const duplicates = [];
const seen = new Set();
for (const frame of frames) {
  if (seen.has(frame.number)) duplicates.push(frame.number);
  seen.add(frame.number);
}
for (let number = firstNumber; number <= frames.at(-1).number; number += 1) {
  if (!seen.has(number)) missing.push(number);
}
if (firstNumber !== 0 || missing.length || duplicates.length) {
  throw new Error(
    `Invalid frame sequence. Starts at ${firstNumber}; missing: ${missing.join(', ') || 'none'}; duplicates: ${duplicates.join(', ') || 'none'}`,
  );
}

const extensionSet = new Set(frames.map((frame) => frame.extension));
if (extensionSet.size !== 1) {
  throw new Error(`Mixed frame formats are not supported: ${[...extensionSet].join(', ')}`);
}

const manifest = {
  version: 1,
  frameCount: frames.length,
  firstFrame: 0,
  lastFrame: frames.length - 1,
  format: frames[0].extension,
  directory: 'frames_30fps',
  files: frames.map((frame) => `frames_30fps/${frame.name}`),
};

await fs.writeFile(outputPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
console.log(`Detected ${manifest.frameCount} continuous ${manifest.format.toUpperCase()} frames.`);
console.log(`Wrote ${path.relative(root, outputPath)}.`);
