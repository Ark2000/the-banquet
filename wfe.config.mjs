// wfe build configuration for 赴宴 THE BANQUET.
// `npm run build` → 赴宴.html (release) and work/test.html (QA hooks, unminified).
import fs from 'node:fs'

// Song and Grotesk are re-subset from the system variable fonts when present (fresh corpus);
// otherwise the committed subsets in game/fonts are embedded as they are. Ink's source
// (work/ma.ttf) is not redistributed, so its committed subset is always used.
const SERIF = 'C:/Windows/Fonts/NotoSerifSC-VF.ttf'
const SANS = 'C:/Windows/Fonts/NotoSansSC-VF.ttf'
const font = (family, system, axes, committed, critical) =>
  fs.existsSync(system)
    ? { family, src: system, axes, subset: true, critical, display: 'swap' }
    : { family, src: committed, subset: false, critical, display: 'swap' }

export default {
  id: 'banquet',
  entry: 'game/scripts/main.js',
  html: 'game/index.html',
  css: ['game/style.css'],
  out: '赴宴.html',
  testOut: 'work/test.html',
  target: ['chrome104', 'safari16', 'firefox112'],
  // Pure typed-array bakes (fbm noise) run in Blob workers, cached in IndexedDB.
  bakeEntry: 'game/scripts/bakes.js',
  assets: [
    // Textures and props stream in after the bundle.
    { dir: 'game/packed', match: /\.(webp|glb)$/, prio: 1 },
    // Title art precedes the bundle so the menu paints while the rest of the file is parsed.
    { dir: 'game/packed', files: ['gate.webp', 'title.webp'], prio: 0 },
    // Sounds: compressed Blobs, PCM decoded on demand.
    { dir: 'game/audio', match: /\.ogg$/, idPrefix: 'sfx-', prio: 2 },
  ],
  fonts: [
    // Menu and UI faces are inline so the title screen never shows a fallback.
    font('Song', SERIF, { wght: 540 }, 'game/fonts/Song.woff2', true),
    font('Grotesk', SANS, { wght: 480 }, 'game/fonts/Grotesk.woff2', true),
    // The brush face is only needed by documents and painted signs: a lazy asset ("font-ink").
    { family: 'Ink', src: 'game/fonts/Ink.woff2', subset: false, id: 'font-ink' },
  ],
  subsetCorpus: ['game/**/*.{js,html,css,json}'],
  subsetExtra:
    '零一二三四五六七八九十〇第壹贰叁肆伍陆柒捌玖拾廿百千万億號★·○〇●甲乙丙丁✓◇□■┊…–—△▽＋－',
  licenses: [
    'docs/Research.md',
    'node_modules/three/LICENSE',
    'node_modules/meshoptimizer/LICENSE.md',
    'node_modules/web-fps-engine/LICENSE',
    'docs/CC0.txt',
    'docs/mashanzheng-OFL.txt',
    'docs/notoserifsc-OFL.txt',
    'docs/notosanssc-OFL.txt',
    'docs/Art.md',
  ],
  budgets: { html: 17e6, js: 1.5e6, assetsPrio0: 1.2e6 },
  verify: { noTestHooks: /window\.(qa|QA|game)\s*=/, noExternalUrls: true, roundTrip: true },
}
