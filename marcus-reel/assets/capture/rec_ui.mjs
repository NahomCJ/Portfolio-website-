// Records real Marcus marketing UI interactions (dark theme, mocked data) as clipped @2x JPEG sequences.
import fs from 'node:fs'
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import { installMocks, seedStorage, CONTEXT_OPTIONS } from './mocks.mjs'
const OUT = '/home/user/Portfolio-website-/marcus-reel/assets/ui', BASE = 'http://localhost:5173'
const only = process.argv.slice(2), want = (n) => !only.length || only.includes(n)
const b = await chromium.launch()
async function open(path, opts = {}) {
  const ctx = await b.newContext({ ...CONTEXT_OPTIONS, viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
  await seedStorage(ctx); await ctx.addInitScript(() => localStorage.setItem('marcus_theme', JSON.stringify('dark')))
  await installMocks(ctx, opts)
  // the lead card in this view lists phone + site; Marcus also finds the email ("Find emails"), shown here beside them
  await ctx.addInitScript(() => {
    const add = () => document.querySelectorAll('.my-lf-links').forEach((el) => {
      if (el.dataset.mail) return; const site = [...el.querySelectorAll('a')].find((a) => /^[\w.-]+\.[a-z]{2,}$/i.test(a.textContent.trim()))
      if (!site) return; el.dataset.mail = '1'; const m = document.createElement('a'); m.href = '#'; m.textContent = 'hello@' + site.textContent.replace(/^www\./, '')
      site.before(m)
    })
    new MutationObserver(add).observe(document, { childList: true, subtree: true })
  })
  const page = await ctx.newPage(); await page.goto(BASE + path); await page.waitForTimeout(3500)
  await page.addStyleTag({ content: '*{caret-color:auto} ::-webkit-scrollbar{display:none}' })
  await page.evaluate(() => { for (const el of document.querySelectorAll('body *')) { const s = getComputedStyle(el); if (s.position === 'fixed') { const r = el.getBoundingClientRect(); if (r.right > 1300 && r.bottom > 780 && r.width < 200) el.style.visibility = 'hidden' } } })
  return { ctx, page }
}
function rec(name, clip) {
  const dir = `${OUT}/${name}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true })
  let n = 0; const meta = { clip, targets: {}, marks: {} }
  return {
    shot: async (page) => { await page.screenshot({ path: `${dir}/${String(n).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 88, clip: { x: clip[0], y: clip[1], width: clip[2], height: clip[3] } }); n++ },
    mark: (k) => { meta.marks[k] = n },
    target: async (page, k, loc) => { const r = await loc.first().boundingBox(); meta.targets[k] = [r.x + r.width / 2 - clip[0], r.y + r.height / 2 - clip[1]] },
    done: () => { meta.frames = n; fs.writeFileSync(`${dir}/meta.json`, JSON.stringify(meta)); console.log(name, n, JSON.stringify(meta.targets)) },
  }
}
async function typeRec(page, r, text) { for (const ch of text) { await page.keyboard.type(ch); await page.waitForTimeout(25); await r.shot(page) } }
async function still(name, path, clip, opts) { const { ctx, page } = await open(path, opts); const r = rec(name, clip); await r.shot(page); r.done(); await ctx.close() }

if (want('overview')) await still('overview', '/marketing/c/1', [0, 0, 1440, 900])
if (want('palette')) await still('palette', '/marketing/c/1/brand', [264, 240, 1152, 115])
if (want('boards')) await still('boards', '/marketing/c/1/brand', [264, 380, 1152, 330])
if (want('ugc')) await still('ugc', '/marketing/c/1/ugc', [264, 230, 1152, 420])
if (want('film')) await still('film', '/marketing/c/1/video', [264, 230, 820, 330])
if (want('posted')) await still('posted', '/marketing/c/1/posts', [508, 735, 908, 165])
if (want('when')) await still('when', '/marketing/c/1/autopilot', [264, 340, 1152, 400])

if (want('composer')) {
  const { ctx, page } = await open('/marketing'); const r = rec('composer', [316, 150, 1048, 158])
  await r.target(page, 'send', page.getByRole('button', { name: 'Send to Marcus' }))
  await r.shot(page); await page.getByRole('textbox', { name: 'What do you want to market?' }).click(); await r.shot(page)
  r.mark('prompt'); await typeRec(page, r, 'Grow my soda brand. I want more online sales.')
  await page.getByRole('textbox', { name: /Your website/ }).click(); r.mark('url'); await r.shot(page)
  await typeRec(page, r, 'fizziq.com'); r.mark('end'); r.done()
  // the reply that follows the send
  const t = rec('thinking', [264, 60, 1152, 780])
  await page.getByRole('button', { name: 'Send to Marcus' }).click()
  for (let i = 0; i < 12; i++) { await page.waitForTimeout(400); await t.shot(page) }
  t.done(); await ctx.close()
}
if (want('posts')) {
  const { ctx, page } = await open('/marketing/c/1/posts'); const r = rec('posts', [264, 330, 1152, 310])
  const btn = page.getByRole('button', { name: /Post it everywhere/ })
  await r.target(page, 'post', btn); await r.shot(page)
  const bb = await btn.first().boundingBox(); await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await page.waitForTimeout(200); r.mark('hover'); await r.shot(page)
  await page.mouse.down(); await r.shot(page); await page.mouse.up(); r.mark('click')
  for (let i = 0; i < 6; i++) { await page.waitForTimeout(300); await r.shot(page) }
  r.done(); await ctx.close()
}
if (want('kpi')) {
  const { ctx, page } = await open('/marketing/c/1/ads'); const r = rec('kpi', [264, 300, 1152, 120])
  await r.target(page, 'revenue', page.getByText('$7,020')); await r.target(page, 'roas', page.getByText('3.2x')); await r.shot(page); r.done(); await ctx.close()
}
if (want('table')) {
  const { ctx, page } = await open('/marketing/c/1/ads'); const r = rec('table', [264, 500, 1152, 400])
  await r.shot(page)
  for (const y of [567, 618, 669, 720, 771, 822, 873]) { await page.mouse.move(900, y); await page.waitForTimeout(150); await r.shot(page) }
  r.done(); await ctx.close()
}
if (want('leads')) {
  const { ctx, page } = await open('/marketing/leads', { scanStepMs: 500 }); const r = rec('leads', [352, 187, 976, 217])
  await r.target(page, 'find', page.getByRole('button', { name: 'Find leads' }))
  await r.shot(page); await page.getByPlaceholder('e.g. dentist, hair salon').click(); r.mark('biz'); await r.shot(page)
  await typeRec(page, r, 'delis'); await page.getByPlaceholder('e.g. Austin, TX').click(); r.mark('where'); await r.shot(page)
  await typeRec(page, r, 'Austin, TX'); r.mark('end'); r.done()
  const l = rec('leadlist', [352, 405, 976, 495])
  await page.getByRole('button', { name: 'Find leads' }).click()
  for (let i = 0; i < 16; i++) { await page.waitForTimeout(350); await l.shot(page) }
  l.done(); await ctx.close()
}
if (want('auto')) {
  const { ctx, page } = await open('/marketing/c/1/autopilot'); const r = rec('auto', [264, 257, 1152, 70])
  const sw = page.getByRole('switch', { name: 'Autopilot on' }); await r.target(page, 'switch', sw); await r.shot(page)
  await sw.first().click(); r.mark('click')
  for (let i = 0; i < 6; i++) { await page.waitForTimeout(120); await r.shot(page) }
  r.done(); await ctx.close()
}
if (want('leadscroll')) {
  const { ctx, page } = await open('/marketing/leads'); const r = rec('leadscroll', [340, 490, 1000, 410])
  await r.shot(page)
  for (let i = 1; i <= 24; i++) { await page.evaluate((y) => { const m = document.querySelector('main.mx-main') || document.scrollingElement; m.scrollTo(0, y) }, i * 28); await page.waitForTimeout(60); await r.shot(page) }
  r.done(); await ctx.close()
}
if (want('leadstatus')) {
  const { ctx, page } = await open('/marketing/leads'); const r = rec('leadstatus', [352, 540, 976, 135])
  const sel = page.locator('select[aria-label^="Status for"]').first(), notes = page.locator('input[aria-label^="Notes for"]').first()
  await r.target(page, 'status', sel); await r.target(page, 'notes', notes); await r.shot(page)
  await sel.selectOption('interested'); r.mark('interested'); await page.waitForTimeout(250); await r.shot(page)
  await notes.click(); r.mark('notes'); await r.shot(page)
  await typeRec(page, r, 'Owner Sam, call Tue 10am'); r.done(); await ctx.close()
}
if (want('leadcsv')) {
  const { ctx, page } = await open('/marketing/leads'); const r = rec('leadcsv', [352, 495, 976, 50])
  const b = page.getByRole('button', { name: 'Download CSV' }); await r.target(page, 'csv', b); await r.shot(page)
  const bb = await b.boundingBox(); await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await page.waitForTimeout(200); await r.shot(page); r.done(); await ctx.close()
}
await b.close()
