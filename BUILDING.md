# Frontend build

The permanent museum entry is index.html; rotunda.html is a compatible alternate entry.
Both load museum-loader.js, which selects the modern or WebGL 1 browser bundle.
Import maps are not required to run the site.

After changing JavaScript source:

    npm ci
    npm run build

Commit the source changes, museum-browser.js and museum-legacy.js together.
The modern build uses vendored Three.js r169. The legacy build uses Three.js r162,
the last release with WebGL 1 support, plus its matching GLTF loader.
All dependencies are pinned in package-lock.json.

HTML changes must be applied to both index.html and rotunda.html.
Changes to scripts/build.mjs or source JavaScript require rebuilding both bundles.
When changing generated bundles, increment their version in museum-loader.js
and the loader script version in both HTML entries to avoid stale browser caches.
