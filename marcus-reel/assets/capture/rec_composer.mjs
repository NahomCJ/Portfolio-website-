import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const OUT = '/home/user/Portfolio-website-/marcus-reel/assets/seq/composer';
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
await ctx.addInitScript(() => { localStorage.setItem('marcus_jwt', 'demo'); localStorage.setItem('marcus_user', JSON.stringify({ id: 1, email: 'demo@marcus-ai.co', name: 'Nahom' })); localStorage.setItem('marcus_cookie_consent', JSON.stringify({ v: 1, necessary: true, analytics: false, marketing: false, ts: 1 })); });
await ctx.route((u) => u.pathname.startsWith('/api/'), (r) => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
const p = await ctx.newPage(); await p.goto('http://localhost:5173/marketing', { waitUntil: 'load' }); await p.waitForTimeout(6000);
await p.addStyleTag({ content: '*{caret-color:#57068C !important} ::-webkit-scrollbar{display:none}' });
let n = 0; const shot = async () => { await p.screenshot({ path: `${OUT}/${String(n++).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 92 }); };
await shot();
const ta = p.locator('textarea').first(); await ta.click(); await p.waitForTimeout(300); await shot();
for (const ch of 'Grow my coffee brand. I want more online sales.') { await p.keyboard.type(ch); await shot(); }
const site = p.getByPlaceholder('Your website, for a full overview'); await site.click(); await p.waitForTimeout(300); await shot();
for (const ch of 'drinkfizziq.com') { await p.keyboard.type(ch); await shot(); }
console.log('frames', n); await b.close();
