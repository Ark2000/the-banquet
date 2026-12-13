# 赴宴 (The Banquet)

First-person psychological horror game built with Three.js / WebGL 2, shipped as a single self-contained offline HTML file (`赴宴.html`).

## Play

Open [`赴宴.html`](./赴宴.html) directly in a modern browser (Chrome, Edge, Safari, or Firefox). All models, textures, fonts, and audio are bundled inside the HTML file—no server or network connection required. Supports Chinese and English, desktop keyboard/mouse, and mobile touch controls.

## Development

```bash
npm install
node tools/build.mjs --fast   # rebuild 赴宴.html using existing font subsets
node tools/build.mjs          # full build (requires fontTools + work/ma.ttf for font subsetting)
```

### Tests

```bash
node tools/release.mjs        # offline CN playthrough
node tools/release.mjs --en   # offline EN playthrough
node tools/touch.mjs          # touch & disabled-storage tests
node tools/menu-fit.mjs       # responsive menu layout tests
```
