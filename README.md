# PGGIC Nauranga — Scroll Animation Website

This project integrates the existing React/TypeScript college webpage with a complete 300-frame WebP scroll sequence and rebrands the content for **Pandit Guru Prasad Gaya Prasad Inter College (PGGIC), Nauranga, Kanpur Nagar**.

## Content status

The website uses only basic facts found consistently across the supplied public directory profiles: college name, Nauranga/Ghatampur location, Bhitergaon block classification, UDISE code `09340803605`, establishment year `2013`, co-educational day-school profile, and Classes `VI–XII`.

Session-specific or administrative details—including current principal/management names, phone number, email address, fees, admission dates, subject combinations, board affiliation, transport, scholarships, results, facilities and official photographs—are deliberately not invented. Confirm these details with the college before publishing.

Representative Unsplash photographs remain as clearly identified design placeholders. Replace them with approved campus photographs when supplied.

See `CONTENT_SOURCES.md` for the source list and verification notes.

## Standard Vite workflow

```bash
npm install
npm run dev -- --host 0.0.0.0 --port 4173
```

Production build:

```bash
npm run build
npm run preview -- --host 0.0.0.0 --port 4173
```

## Dependency-free local validation workflow

The repository also includes a local validation server for environments where the npm registry is unavailable. It compiles the same source components and does not replace the production Vite architecture.

```bash
npm run dev:local
```

Open `http://localhost:4173`.

Run integration tests while the server is active:

```bash
npm run test:local
```

## Frame delivery

- Frame manifest: `public/frames-manifest.json`
- Frame directory: `public/frames_30fps/`
- Sequence: `frame_0000.webp` through `frame_0299.webp`
- Startup decode: 8 frames
- Opening network window: frames 0–30
- Desktop/tablet forward prefetch: up to 48 nearby frames
- Mobile forward prefetch: up to 32 nearby frames
- Decoded cache: 18 frames desktop/tablet, 10 frames mobile
- Distant decoded frames are closed and evicted automatically

To serve the sequence from a CDN, set `window.SCROLL_SEQUENCE_CONFIG.assetBaseUrl` in `index.html`. The CDN root must contain `frames_30fps/frame_0000.webp` through `frame_0299.webp`.

## Updating official photographs

Replace the placeholder URLs in `src/data/schoolData.ts` with approved image files stored under `public/images/college/`. Use descriptive filenames and preserve the current aspect ratios to avoid layout shifts.
