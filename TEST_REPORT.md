# PGGIC Nauranga Integration Test Report

## Source and architecture

- Framework: React + TypeScript + Vite.
- Styling: Tailwind CSS utility classes plus project-specific CSS.
- Navigation: state-driven page views in `App.tsx`; no duplicate router or parallel page tree was introduced.
- Animation: modular canvas player in `src/animation/frameSequence.ts` and React wrapper in `src/components/ScrollFrameScene.tsx`.
- Frame source: 300 continuous high-quality WebP files, `frame_0000.webp` through `frame_0299.webp`.
- Content source notes: `CONTENT_SOURCES.md`.

## Automated verification

- 300/300 frame files exist in continuous numerical order.
- 300/300 frame URLs return HTTP 200 from the local server.
- First scroll endpoint renders frame 0.
- Final scroll endpoint renders frame 299.
- Reverse scrolling returns to frame 0.
- Startup prefetch remains within frame 48 on desktop/tablet and frame 32 on mobile.
- Decoded cache limit is 18 on desktop/tablet and 10 on mobile.
- Reduced-motion mode renders representative frame 149.
- Desktop 1440×900: no horizontal overflow or header/canvas overlap.
- Tablet 1024×768: no horizontal overflow or header/canvas overlap.
- Mobile 390×844: no horizontal overflow or header/canvas overlap.
- Desktop primary navigation opens the About page.
- Desktop admission-enquiry modal opens and closes correctly.
- Mobile navigation opens and reaches the Contact page.
- No local asset 404s or browser page errors were found during testing.
- Runtime page text contains PGGIC branding and no Shivam Inter College branding.

## Visual review

- Desktop and mobile hero screenshots were reviewed after the final content update.
- Header, hero copy and calls-to-action do not overlap.
- Text contrast remains readable over the frame animation.
- Mobile content stays inside the viewport with no horizontal clipping.
- The image sequence keeps cover-style aspect-ratio handling without stretching.

## Content safeguards

- Verified public-profile facts are separated from unverified session-specific details.
- The website does not invent an official phone number, email, principal name, fees, admission dates, board affiliation, subject streams, results or facilities.
- Representative stock photography is visibly described as placeholder imagery pending approved college photographs.
- The enquiry forms prepare notes locally and do not claim to transmit data to the college.

## Build validation note

The Vite project structure and dependency declarations are intact. Source syntax and runtime behavior were validated through the included standalone source compiler, local server and headless browser test harness. On a normal machine with npm registry access, use the standard Vite commands documented in `README.md`.
