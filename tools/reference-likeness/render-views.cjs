// Render the scene from fixed viewpoints with the UI hidden, for comparison with
// the reference photographs. Needs the dev server (it uses the dev-only
// window.__setView hook). Usage: node render-views.cjs http://localhost:5173/ out/ours
// Writes <prefix>-top.png and <prefix>-persp.png at 1536 × 1024.
const { chromium } = require('playwright')
const [, , url, out] = process.argv
const VIEWS = {
  top: { pos: [2.6, 78, 6.5], target: [2.6, 0, -0.3] },
  persp: { pos: [3.2, 52, 68], target: [3.2, 0, -1.2] },
}
;(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  const p = await b.newPage({ viewport: { width: 1536, height: 1024 }, deviceScaleFactor: 1 })
  await p.goto(url)
  await p.waitForSelector('.loading-action .btn:not([disabled])', { timeout: 120000 })
  await p.click('.loading-action .btn')
  await p.waitForTimeout(2500)
  await p.addStyleTag({ content: '.ui-layer, .marker, .callout, [class*="marker"], .hint { display: none !important; }' })
  for (const [name, v] of Object.entries(VIEWS)) {
    await p.evaluate(([pos, target]) => window.__setView(pos, target), [v.pos, v.target])
    await p.waitForTimeout(2500)
    await p.screenshot({ path: `${out}-${name}.png` })
  }
  await b.close()
})()
