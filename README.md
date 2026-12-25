# Lakshita Bhatia. — Visual prototype
A no-dependency, responsive HTML/CSS/JavaScript preview for design approval.

## Open in VS Code
1. Extract this ZIP.
2. Open the extracted folder in VS Code.
3. Open `index.html` in a browser, or use a local static preview server.

For local HTTP preview from the VS Code terminal (optional):
```bash
python3 -m http.server 8000
```
Then visit http://localhost:8000. Stop the preview server with Ctrl+C.

## What works
- Public navigation, system-aware themes, remembered theme choice, optional 4.2-second cinematic entrance with a skip button.
- Empty editorial homepage and Collection, Essays, Categories, About, Write to Me and Privacy views.
- Mobile-friendly bottom navigation and reading layout.
- Contact wax-seal animation (demonstration only; no message is transmitted).
- Desktop-only Private Study draft editor: local browser storage, rich-text formatting, formatted paste, live word count, local draft deletion, draft reading preview with adjustable font, table of contents, contrast mode and progress candle.

## Deliberate boundaries
This is a **visual prototype**, not the production website. There is no live admin login, database, analytics, feedback inbox, commenting, likes, server publishing, GitHub sync, article routes or service worker. Drafts reside in localStorage without encryption and should not contain sensitive material. The public library is deliberately empty. No real article has been written or published. The About text is provisional and includes no unapproved academic details. The prototype uses hash navigation; the final project will use individual crawlable article URLs and article metadata. A secure hosted backend is needed for browser-based publishing and author-only access.

The static prototype can be previewed through GitHub Pages, but it should not be treated as the public production website. No recurring cost is introduced by this ZIP.

## Library entrance update
The homepage's collection/empty shelf section and separate Explore the Collection button are removed. The larger The Library button triggers a five-second texture-mapped WebGL walking sequence: a continuous camera advances along a physical aisle, with head sway and perspective. Skip or Escape immediately opens the collection; users with reduced motion preference and browsers without WebGL go straight to it. No audio. The public library is still empty. No live backend has been added.
