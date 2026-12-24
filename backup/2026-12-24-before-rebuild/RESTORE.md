# Backup — 24 Dec 2026, before the immersive rebuild

Exact state of lay-l.com before the rebuild started: commit `033d9fb` on `main`.

Contents
- `fortuneteller.html.bak`, `lyrics.html.bak`, `lyrics-sync.js.bak`, `index.html.bak` — the live pages as they were.
- `build-scripts/` — the scripts that generate those pages (they read the originals from commit 8788897).
- Every image, card, audio file and video stays in the repository root; nothing was deleted.

To restore the old fortune teller page: copy `fortuneteller.html.bak` to `/fortuneteller.html`
(and the other `.bak` files to their names), commit and push. Or: `git checkout 033d9fb -- fortuneteller.html lyrics.html lyrics-sync.js`.
