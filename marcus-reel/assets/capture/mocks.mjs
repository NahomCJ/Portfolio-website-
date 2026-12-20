// Sample-data mocks for the Marcus marketing dashboards (no backend needed).
// Usage:
//   import { installMocks, CONTEXT_OPTIONS } from './mocks.mjs'
//   const ctx = await browser.newContext({ ...CONTEXT_OPTIONS, viewport: {...}, deviceScaleFactor: 2 })
//   await installMocks(ctx, { autopilotOn: false, suggestDelayMs: 2500, log: false })
// Everything is "Northside Roasters", an Austin specialty coffee roaster.
// State (autopilot on/off, ad statuses, new lead searches) lives per installMocks call.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const MEDIA_DIR = path.join(HERE, 'media')   // served at /mock-media/*

// Browser timezone the autopilot schedule below is written for (Austin, CST = UTC-6 in Dec).
export const CONTEXT_OPTIONS = { timezoneId: 'America/Chicago', locale: 'en-US' }

export const USER = { id: 1, email: 'demo@marcus-ai.co', name: 'Nahom' }
export async function seedStorage(ctx) {
  await ctx.addInitScript((user) => {
    localStorage.setItem('marcus_jwt', 'demo')
    localStorage.setItem('marcus_user', JSON.stringify(user))
    localStorage.setItem('marcus_cookie_consent', JSON.stringify({ v: 1, necessary: true, analytics: false, marketing: false, ts: 1 }))
    localStorage.setItem('marcus_marketing_brand', '1')
  }, USER)
}

const PID = '1'
const NAME = 'Northside Roasters'
const SITE = 'https://northsideroasters.com'
const TAGLINE = 'Slow mornings. Bold coffee.'
const COLORS = ['#2B1D14', '#6F4E37', '#C8A27A', '#F3E9DC', '#E4572E']
const ONE_LINER = 'Small-batch specialty coffee roasted in East Austin, sold by the bag, by subscription and at our Manor Rd café.'
const DESCRIPTION = `${NAME}: ${ONE_LINER}\nAudience: Austin coffee lovers 25-45, home-espresso people and remote workers who want better beans than the grocery store.\nGoal: grow online subscriptions and café foot traffic.\nWebsite: ${SITE}`

const CV = f => `/card-videos/${f}`
const V = {
  coffeeWoman: CV('13929641-13929641-hd_1080_1920_24fps.mp4'),
  creator1: CV('6944165-6944165-hd_1080_1920_24fps.mp4'),
  creator2: CV('9032179-9032179-hd_1080_1920_25fps.mp4'),
  creator3: CV('8370531-8370531-hd_1080_1920_30fps.mp4'),
  creator4: CV('6763107-6763107-hd_1080_1920_25fps.mp4'),
  creator5: CV('9032413-9032413-hd_1080_1920_25fps.mp4'),
  creator6: CV('4962733-4962733-hd_1080_1920_25fps.mp4'),
  creator7: CV('8993470-8993470-hd_1080_1920_30fps.mp4'),
  beans: CV('26885213-12025949_1920_1080_25fps.mp4'),
}
const poster = url => url.replace(/\.mp4$/, '.poster.webp')
const at = (url, t = 1) => `${url}#t=${t}`

const DAY = 86400000
const iso = (msAgo) => new Date(Date.now() - msAgo).toISOString()
const ymd = d => d.toISOString().slice(0, 10)

// ── Fixtures ────────────────────────────────────────────────────────────────

const PROJECT = {
  id: PID, name: NAME, description: DESCRIPTION, platform: 'marketing', kind: 'marketing',
  created_at: iso(34 * DAY), updated_at: iso(2 * 3600e3), files: [],
}

const UGC_ASSETS = [
  ['u1', V.coffeeWoman, 'POV: your first sip of our Ethiopia Guji', 3],
  ['u2', V.creator1, 'I quit chain coffee for 30 days', 5],
  ['u3', V.creator2, '3 reasons our cold brew sells out by noon', 6],
  ['u4', V.creator3, 'Roast day: come behind the counter', 8],
  ['u5', V.creator4, 'Honest review: the Northside subscription', 9],
  ['u6', V.creator5, 'Why your home espresso tastes bitter', 11],
].map(([id, url, title, d]) => ({
  id, kind: 'ugc', title, body: `${title}. ${TAGLINE}`, source: 'ugc-studio',
  media: [{ type: 'video', url: at(url, 1.2), poster: poster(url) }], created_at: iso(d * DAY),
}))

const BRAND_ASSETS = [
  ['b1', '/mock-media/palette.jpg', 'Palette · Roast & Cream', 4],
  ['b2', '/mock-media/beans1.jpg', 'Campaign poster · "Slow mornings"', 5],
  ['b3', '/mock-media/cafe1.jpg', 'Campaign poster · Manor Rd café', 6],
  ['b4', '/mock-media/beans2.jpg', 'Subscription launch visual', 7],
].map(([id, url, title, d]) => ({
  id, kind: 'brand', title, body: TAGLINE, source: 'brand-studio',
  media: [{ type: 'image', url }], created_at: iso(d * DAY),
}))

const VIDEO_ASSETS = [{
  id: 'v2', kind: 'video', title: `${NAME} launch film · 15s cut`, body: TAGLINE, source: 'auto-video',
  media: [{ type: 'video', url: at(V.beans, 6), poster: poster(V.beans) }], created_at: iso(6 * DAY),
}]

const BOARDS = [
  { id: 'bb1', kind: 'brand', title: 'Northside Roasters · Brand board', created_at: iso(12 * DAY), updated_at: iso(4 * DAY) },
  { id: 'bb2', kind: 'brand', title: 'Holiday blend campaign', created_at: iso(3 * DAY), updated_at: iso(2 * DAY) },
]

const LAUNCH = {
  active: false, free: false, locked: [], more_steps: ['brand', 'ugc', 'video'],
  plan: { name: NAME, one_liner: ONE_LINER, overview: { audience: 'Austin coffee lovers 25-45 and home-espresso people' } },
  steps: {
    brand: { status: 'done', progress: 100, run_id: 'r1', plan_id: 'lp1', run_active: false, run_status: 'done',
      result: { colors: COLORS, tagline: TAGLINE, images: [] } },
    ugc: { status: 'done', progress: 100, run_id: 'r1', plan_id: 'lp1', run_active: false, run_status: 'done',
      result: { videos: [
        { video_url: at(V.creator6, 1.5), hook: 'Rating Austin coffee so you don’t have to' },
        { video_url: at(V.creator7, 1.5), hook: 'My 6am ritual with Northside beans' },
      ] } },
    video: { status: 'done', progress: 100, run_id: 'r1', plan_id: 'lp1', run_active: false, run_status: 'done',
      result: { download_path: at(V.beans, 1.5), film: true } },
  },
}

const CATALOG = [
  { id: 'reddit', label: 'Reddit', color: '#FF4500', noun: 'subreddit', video: false, has_title: true, max_chars: 40000 },
  { id: 'instagram', label: 'Instagram', color: '#FF0069', noun: 'hashtag', video: true, has_title: false, max_chars: 2200 },
  { id: 'tiktok', label: 'TikTok', color: '#000000', noun: 'hashtag', video: true, has_title: true, max_chars: 0 },
  { id: 'facebook', label: 'Facebook', color: '#0866FF', noun: 'group', video: true, has_title: false, max_chars: 5000 },
  { id: 'x', label: 'X / Twitter', color: '#000000', noun: 'hashtag', video: true, has_title: false, max_chars: 280 },
  { id: 'linkedin', label: 'LinkedIn', color: '#0A66C2', noun: 'hashtag / group', video: true, has_title: false, max_chars: 3000 },
  { id: 'threads', label: 'Threads', color: '#000000', noun: 'topic', video: true, has_title: false, max_chars: 500 },
  { id: 'youtube', label: 'YouTube', color: '#FF0000', noun: 'topic', video: true, has_title: true, max_chars: 5000 },
  { id: 'pinterest', label: 'Pinterest', color: '#E60023', noun: 'board', video: true, has_title: true, max_chars: 500 },
]

function gtmPlan() {
  const d = n => ymd(new Date(Date.now() + n * DAY))
  const pp = (community, url, body, goal, extra = {}) => ({ community, community_url: url, title: '', body, goal, status: 'draft', ...extra })
  return {
    id: 'gp1', ide_project_id: PID, description: DESCRIPTION,
    brief: {
      name: NAME, one_liner: ONE_LINER,
      audience: 'Austin coffee drinkers 25-45, home-espresso hobbyists and remote workers',
      problem: 'Grocery-store beans are weeks old and taste flat; chain coffee all tastes the same.',
      value_prop: 'Roasted Tuesday, on your doorstep Thursday. Single origins you can’t get anywhere else in Austin.',
      tone: 'Warm, a little nerdy, never snobby',
      differentiators: ['Roasted in small batches every Tuesday in East Austin', 'Free local delivery on subscriptions', 'Café tastings every Saturday on Manor Rd'],
    },
    categories: ['food & drink', 'local business'],
    subreddits: [
      { name: 'Austin', url: 'https://reddit.com/r/Austin', why: 'Locals asking for the best coffee in town every week.', source: 'live' },
      { name: 'Coffee', url: 'https://reddit.com/r/Coffee', why: 'Home brewers who care where beans come from.', source: 'curated', live_match: true },
      { name: 'espresso', url: 'https://reddit.com/r/espresso', why: 'Espresso hobbyists hunting fresh, well-roasted beans.', source: 'curated' },
    ],
    posts: [
      { date: d(1), time: '08:30', subreddit: 'Austin', title: 'We roast in East Austin every Tuesday. Come taste this week’s batch free on Saturday', body: 'Hey Austin! We’re a tiny roastery on Manor Rd…', goal: 'Café foot traffic', format: 'Invite', status: 'scheduled' },
      { date: d(3), time: '09:00', subreddit: 'Coffee', title: 'What we learned roasting 2,000 lbs of Ethiopian coffee this year', body: 'A few things surprised us…', goal: 'Trust', format: 'Story', status: 'scheduled' },
      { date: d(6), time: '10:00', subreddit: 'espresso', title: 'Dialing in a light roast on a home machine: our cheat sheet', body: 'Grind finer than you think…', goal: 'Subscribers', format: 'Guide', status: 'scheduled' },
    ],
    platforms: {
      instagram: { communities: [{ name: '#austincoffee' }, { name: '#specialtycoffee' }, { name: '#atxeats' }], posts: [
        pp('#austincoffee', 'https://instagram.com/explore/tags/austincoffee', 'Slow mornings. Bold coffee. ☕️\nThis week’s roast: Ethiopia Guji, notes of blueberry and dark chocolate. Roasted Tuesday, in your cup by Thursday.\n\nSubscribe and get free delivery anywhere in Austin. Link in bio.\n#austincoffee #specialtycoffee #atx', 'Subscriptions', { status: 'posted', metrics: { likes: 412, comments: 38 } }),
        pp('#specialtycoffee', 'https://instagram.com/explore/tags/specialtycoffee', 'POV: you finally stopped buying grocery-store beans. 🫘\nFresh-roasted in small batches in East Austin.', 'Reach'),
        pp('#atxeats', 'https://instagram.com/explore/tags/atxeats', 'Saturday tasting at Manor Rd, 9-11am. Three single origins, one pour-over bar, zero snobbery. See you there.', 'Café visits'),
      ] },
      tiktok: { communities: [{ name: '#coffeetok' }, { name: '#austintx' }], posts: [
        pp('#coffeetok', 'https://tiktok.com/tag/coffeetok', 'Roast day at Northside: 12 minutes from green to brown, and why the first crack matters.', 'Reach', { title: 'Roast day, start to finish' }),
        pp('#austintx', 'https://tiktok.com/tag/austintx', 'Rating Austin coffee so you don’t have to. Part 4: we put our own cold brew in the ring.', 'Followers', { title: 'Rating Austin coffee pt. 4' }),
      ] },
      facebook: { communities: [{ name: 'Austin Foodies' }, { name: 'East Austin Neighbors' }], posts: [
        pp('Austin Foodies', 'https://facebook.com/groups/austinfoodies', 'New on Manor Rd: free coffee tastings every Saturday morning. Bring a friend, try three single origins, take home a sample bag.', 'Café visits'),
        pp('East Austin Neighbors', 'https://facebook.com/groups/eastaustin', 'Neighbors! We roast coffee two blocks from here. Subscriptions now deliver free across 78702 and 78722.', 'Subscriptions'),
      ] },
      x: { communities: [{ name: '#coffee' }, { name: '#Austin' }], posts: [
        pp('#coffee', 'https://x.com/hashtag/coffee', 'Hot take: most “bitter” coffee is just stale coffee. Roasted Tuesday → your door Thursday. That’s the whole trick.', 'Reach'),
        pp('#Austin', 'https://x.com/hashtag/Austin', 'Austin, what’s your go-to coffee order? Best answer gets a free bag of this week’s roast. ☕️', 'Engagement'),
      ] },
    },
    media: { url: at(V.beans, 1.5), kind: 'video', title: `${NAME} launch film` },
    posts_per_week: 3, auto_refresh: true, upcoming: 3,
    created_at: iso(5 * DAY), updated_at: iso(DAY),
  }
}
function indexPlan(p) { return { ...p, posts: p.posts.map((x, i) => ({ ...x, index: i })) } }

// Meta ads
const ADS = [
  ['c1', 'Marcus test 1 - POV: first sip of Ethiopia Guji', 'ACTIVE', V.coffeeWoman, 412.3, 1688.4, 2.6, 61],
  ['c2', 'Marcus test 2 - I quit chain coffee for 30 days', 'ACTIVE', V.creator1, 538.9, 2101.7, 2.9, 74],
  ['c3', 'Marcus test 3 - Cold brew sells out by noon', 'ACTIVE', V.creator2, 301.2, 1144.6, 2.3, 41],
  ['c4', 'Marcus test 4 - Launch film · Slow mornings', 'ACTIVE', V.beans, 356.0, 1030.1, 1.8, 30],
  ['c5', 'Marcus test 5 - Roast day behind the counter', 'ACTIVE', V.creator3, 188.4, 301.4, 1.3, 9],
  ['c6', 'Marcus test 6 - Subscription honest review', 'ACTIVE', V.creator4, 274.6, 712.2, 1.7, 20],
  ['c7', 'Marcus test 7 - Why home espresso tastes bitter', 'PAUSED', V.creator5, 96.1, 41.9, 0.9, 1],
].map(([id, name, status, url, spend, revenue, ctr, purchases]) => {
  const impressions = Math.round(spend * 172)
  const clicks = Math.round(impressions * ctr / 100)
  return { id, name, status, ads_manager_url: 'https://adsmanager.facebook.com/',
    creative: { kind: 'video', url },
    metrics: { spend, revenue, roas: +(revenue / spend).toFixed(2), ctr, purchases, impressions, clicks } }
})

function adsPayload(state, preset, daily) {
  const scale = preset === 'last_7d' ? 0.27 : preset === 'maximum' ? 1.6 : 1
  const camps = ADS.map(a => ({ ...a, status: state.adStatus[a.id] || a.status,
    metrics: Object.fromEntries(Object.entries(a.metrics).map(([k, v]) => [k, ['roas', 'ctr'].includes(k) ? v : +(v * scale).toFixed(k === 'spend' || k === 'revenue' ? 2 : 0)])) }))
  const sum = k => camps.reduce((n, c) => n + c.metrics[k], 0)
  const spend = +sum('spend').toFixed(2), revenue = +sum('revenue').toFixed(2)
  const totals = { spend, revenue, roas: +(revenue / spend).toFixed(2), purchases: sum('purchases'), impressions: sum('impressions'), clicks: sum('clicks'),
    ctr: +(sum('clicks') / sum('impressions') * 100).toFixed(2) }
  const out = { campaigns: camps, totals, currency: 'USD', date_preset: preset }
  if (daily) {
    const n = preset === 'last_7d' ? 7 : 30
    const rows = []
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1)
      const s = 45 + 50 * t + 8 * Math.sin(i * 1.7)                       // spend ramps up as winners scale
      const r = s * (1.6 + 1.8 * t) + 30 * Math.sin(i * 0.9 + 1) + (i % 7 === 5 ? 60 : 0)  // weekend bumps
      rows.push({ date: ymd(new Date(Date.now() - (n - i) * DAY)), spend: +s.toFixed(2), revenue: +Math.max(20, r).toFixed(2) })
    }
    out.daily = rows
  }
  return out
}

function optimizePayload(state, keep, apply) {
  const ranked = [...ADS].sort((a, b) => b.metrics.roas - a.metrics.roas)
  const keepIds = ranked.slice(0, keep).map(a => a.id)
  const pause = ranked.slice(keep).filter(a => (state.adStatus[a.id] || a.status) === 'ACTIVE').map(a => a.id)
  const names = Object.fromEntries(ADS.map(a => [a.id, a.name]))
  const tot = xs => { const s = xs.reduce((n, a) => n + a.metrics.spend, 0), r = xs.reduce((n, a) => n + a.metrics.revenue, 0); return { spend: +s.toFixed(2), revenue: +r.toFixed(2), roas: +(r / s).toFixed(2) } }
  const out = { metric: 'roas', keep: keepIds, pause, learning: [], names, before: tot(ADS), after: tot(ranked.slice(0, keep)) }
  if (apply) { pause.forEach(id => { state.adStatus[id] = 'PAUSED' }); return { ...out, paused: pause, errors: [] } }
  return out
}

// Social autopost
const SOCIAL = [
  ['instagram', 'Instagram', 'instagram', ['image', 'video'], 2200, true],
  ['tiktok', 'TikTok', 'tiktok', ['video'], 2200, true],
  ['linkedin', 'LinkedIn', 'linkedin', ['image', 'text', 'video'], 3000, false],
  ['x', 'X', 'twitter', ['image', 'text', 'video'], 280, false],
  ['facebook', 'Facebook', 'facebook', ['image', 'text', 'video'], 5000, false],
  ['threads', 'Threads', 'threads', ['image', 'text', 'video'], 500, false],
  ['youtube', 'YouTube Shorts', 'youtube', ['video'], 5000, true],
  ['pinterest', 'Pinterest', 'pinterest', ['image', 'video'], 500, true],
].map(([id, label, toolkit, media, limit, needs]) => ({
  id, label, toolkit, primary: ['instagram', 'linkedin', 'x'].includes(id), connected: id !== 'pinterest',
  limit, posts_media: media, needs_media: needs, group: 'social', connect: 'one_click', auto_default: true,
  draft_only: false, hub: false, note: null, targets: [],
}))

const CAPTIONS = {
  instagram: `Slow mornings. Bold coffee. ☕️\n\nThis week’s roast is our Ethiopia Guji: blueberry, dark chocolate, a finish that sticks around. Roasted Tuesday in East Austin, in your cup by Thursday.\n\nFree local delivery on every subscription. Link in bio.\n\n#austincoffee #specialtycoffee #coffeetime #atx`,
  tiktok: `POV: your first sip of a coffee that was roasted 48 hours ago ☕️ Austin, you’ve been drinking stale beans. #coffeetok #austintx #specialtycoffee`,
  linkedin: `We started Northside Roasters with one belief: most “bitter” coffee is just old coffee.\n\nTwo years later we roast every Tuesday in East Austin and deliver by Thursday. Our subscribers went from 40 to 600+ this year, almost all by word of mouth.\n\nIf your office runs on coffee, we’d love to send a free tasting box. ☕️`,
  x: `Most “bitter” coffee is just stale coffee. Roasted Tuesday in East Austin → at your door Thursday. ☕️ northsideroasters.com`,
  facebook: `Austin friends: free coffee tastings every Saturday 9-11am at our Manor Rd café. ☕️ Three single origins, one pour-over bar, and a sample bag to take home. Bring a friend!`,
  threads: `Hot take: you don’t hate coffee, you hate stale coffee. Roasted Tuesday, delivered Thursday. Austin, try us. ☕️`,
  youtube: `Roast day at Northside Roasters: from green bean to your cup in 48 hours. #shorts #coffee #austin`,
  pinterest: `Slow mornings, bold coffee: our Ethiopia Guji pour-over recipe.`,
}

const CHANNELS = {
  channels: [
    { channel: 'instagram', visits: 4210, customers: 312, purchases: 148, revenue_cents: 412600 },
    { channel: 'tiktok', visits: 3380, customers: 205, purchases: 96, revenue_cents: 251400 },
    { channel: 'meta', visits: 2140, customers: 160, purchases: 121, revenue_cents: 338900 },
    { channel: 'search', visits: 1820, customers: 98, purchases: 64, revenue_cents: 176300 },
    { channel: 'email', visits: 760, customers: 71, purchases: 52, revenue_cents: 149800 },
    { channel: 'direct', visits: 1290, customers: 66, purchases: 41, revenue_cents: 108200 },
    { channel: 'x', visits: 410, customers: 18, purchases: 7, revenue_cents: 19600 },
    { channel: 'linkedin', visits: 260, customers: 14, purchases: 5, revenue_cents: 31500 },
  ],
}
CHANNELS.totals = ['visits', 'customers', 'purchases', 'revenue_cents'].reduce((o, k) => ({ ...o, [k]: CHANNELS.channels.reduce((n, c) => n + c[k], 0) }), {})

// Autopilot (schedule in UTC: weekdays 14:00 UTC = 8:00 AM in Austin)
const AP_CONFIG = { posts_per_run: 4, platforms: ['instagram', 'tiktok', 'facebook', 'x'], ad_hooks: 3, email: true, report: true }
function nextRun() {
  const d = new Date(); d.setUTCHours(14, 0, 0, 0)
  if (d <= new Date()) d.setUTCDate(d.getUTCDate() + 1)
  while ([0, 6].includes(d.getUTCDay())) d.setUTCDate(d.getUTCDate() + 1)
  return d.toISOString()
}
function runItems(variant = 0) {
  const posts = [
    { type: 'post', title: 'instagram', body: 'Slow mornings. Bold coffee. ☕️ Our Holiday Blend is back: cherry, cocoa and a little cinnamon. Roasted Tuesday, gone by Friday. Link in bio. #austincoffee' },
    { type: 'post', title: 'tiktok', body: 'Rating Austin coffee so you don’t have to, part 5: the Holiday Blend vs. a $7 chain latte. Blind taste test with strangers on South Congress.' },
    { type: 'post', title: 'facebook', body: 'Saturday tasting is ON: 9-11am at Manor Rd. This week: Holiday Blend, Colombia Huila and our decaf that doesn’t taste like decaf.' },
    { type: 'post', title: 'x', body: 'A bag of coffee is the best $18 gift you can give someone who has everything. Roasted to order, delivered free in Austin. ☕️🎁' },
  ]
  const hooks = [
    { type: 'ad', title: 'Hook 1', body: '“I didn’t know coffee could taste like blueberries until last Tuesday.”' },
    { type: 'ad', title: 'Hook 2', body: '“Your coffee isn’t bitter. It’s just three months old.”' },
    { type: 'ad', title: 'Hook 3', body: '“The last-minute gift every coffee person on your list actually wants.”' },
  ]
  return [
    { type: 'note', title: 'Weekly report', body: `Last 7 days on Meta: $${(612 + variant * 40).toFixed(0)} spent, $${(1904 + variant * 150).toFixed(0)} revenue, ROAS ${(3.1 + variant * 0.1).toFixed(1)}x. “I quit chain coffee for 30 days” is still the winner at 3.9x; “Why home espresso tastes bitter” stayed under 1x, so I kept it paused. Instagram drove the most subscription sign-ups (34).` },
    ...posts, ...hooks,
    { type: 'email', title: 'Subscribers', subject: 'The Holiday Blend is back (and it won’t last)', to: '', body: 'Hi there,\n\nOur Holiday Blend is back for three weeks only: cherry, cocoa and a hint of cinnamon, roasted this Tuesday in East Austin.\n\nSubscribers get first dibs and free delivery. Grab a bag before Friday.\n\nSlow mornings, bold coffee,\nThe Northside team' },
    { type: 'step', title: 'Scale the winner', body: 'Move $15/day from the paused ads to “I quit chain coffee for 30 days”.' },
    { type: 'step', title: 'New UGC batch', body: 'Make 3 more creator ads around the gift angle before Dec 15.' },
  ]
}
function makeRun(id, msAgo, trigger, variant) {
  return { id, automation_id: 'ap1', trigger, input_text: null, status: 'success', summary: 'Wrote this week’s posts, ad hooks, an email and a report.',
    items: runItems(variant), media: [], model: 'claude', tokens_used: 9120, cost_usd: 0.04,
    started_at: iso(msAgo + 60e3), finished_at: iso(msAgo) }
}

// Lead finder
const LEADS_1 = [
  ['Sunrise Bakehouse', 'Bakery', 'Austin', 4.6, 312, '(512) 555-0142', 'https://sunrisebakehouse.com', ['No Instagram posts in 4 months', 'Pair pastries with a coffee subscription bundle']],
  ['Lavender & Loaf Café', 'Café', 'Austin', 4.4, 188, '(512) 555-0187', 'https://lavenderandloaf.com', ['Serves grocery-brand beans', 'Wholesale beans + co-branded UGC ads']],
  ['Barton Springs Bagels', 'Bagel shop', 'Austin', 4.7, 541, '(512) 555-0119', 'https://bartonbagels.com', ['Busy weekend mornings, no drip coffee program', 'Wholesale cold brew on tap']],
  ['Cielo Coffee Bar', 'Coffee shop', 'Austin', 4.2, 96, '(512) 555-0163', 'https://cielocoffeebar.com', ['Website has no online ordering', 'Launch film + local ads to fill weekday afternoons']],
  ['Hyde Park Crumb Co.', 'Bakery', 'Austin', 4.8, 227, '(512) 555-0131', '', ['No website', 'Brand kit and a one-page site to take pre-orders']],
  ['Mueller Morning Café', 'Café', 'Austin', 4.3, 154, '(512) 555-0175', 'https://muellermorning.com', ['Only 2 Google posts this year', 'Weekly posts on autopilot']],
  ['South Lamar Donut Co.', 'Donut shop', 'Austin', 4.5, 403, '(512) 555-0108', 'https://solamardonuts.com', ['TikTok-friendly product, no TikTok', 'Creator-style UGC ads']],
  ['Eastside Pie & Coffee', 'Café', 'Austin', 4.6, 276, '(512) 555-0156', 'https://eastsidepie.com', ['Coffee is an afterthought on the menu', 'House blend with their name on the bag']],
]
const LEADS_2 = [
  ['Rosewood Espresso', 'Café', 'Austin', 4.7, 382, '(512) 555-0221', 'https://rosewoodespresso.com', ['No email list sign-up on site', 'Email + Instagram autopilot']],
  ['Bouldin Creek Coffee House', 'Café', 'Austin', 4.5, 1204, '(512) 555-0234', 'https://bouldincreekcafe.com', ['Huge reviews, weak social', 'UGC ads from their regulars']],
  ['Tarrytown Tea & Coffee', 'Café', 'Austin', 4.4, 141, '(512) 555-0248', 'https://tarrytowntea.com', ['Outdated website photos', 'Fresh brand kit + launch film']],
  ['Zilker Grind', 'Coffee shop', 'Austin', 4.3, 208, '(512) 555-0252', 'https://zilkergrind.com', ['No ads running', 'Meta ads with $10/day tests']],
  ['Cherrywood Corner Café', 'Café', 'Austin', 4.8, 517, '(512) 555-0267', 'https://cherrywoodcorner.com', ['Weekend lines, empty weekdays', 'Weekday happy-hour promo posts']],
  ['Crestview Commons Coffee', 'Café', 'Austin', 4.2, 87, '(512) 555-0271', '', ['No website', 'Brand kit + site + Google profile refresh']],
  ['Windsor Park Beanery', 'Coffee shop', 'Austin', 4.6, 233, '(512) 555-0283', 'https://windsorparkbeanery.com', ['Instagram last posted in summer', 'Posts on autopilot, 4 a week']],
  ['Holly Street Café', 'Café', 'Austin', 4.5, 162, '(512) 555-0296', 'https://hollystreetcafe.com', ['No reviews replies', 'Review-driven UGC ads']],
]
const toLeads = (rows, scanId) => rows.map(([name, category, city, rating, reviews, phone, website, pitch], i) => ({
  id: `${scanId}-l${i + 1}`, scan_id: scanId, name, category, city, rating, reviews, phone, website, pitch,
  call_status: i === 1 ? 'interested' : i === 3 ? 'called' : 'new', notes: i === 1 ? 'Owner Maria, call back Tue' : '', address: `${100 + i * 37} ${['E 6th St', 'Manor Rd', 'S Lamar Blvd', 'Burnet Rd'][i % 4]}, Austin, TX`,
}))

// Marketing hub suggest reply
const SUGGEST = {
  reply: `Here's the plan for ${NAME}. I'll start the brand kit, UGC ads and launch film right away, write posts for every platform your customers use, then run the best pieces as Meta ads and keep it all going on autopilot.`,
  name: NAME, one_liner: ONE_LINER, audience: 'Austin coffee lovers 25-45 and home-espresso people',
  goal: 'More coffee subscriptions and café visits', site_read: true,
  brand: { name: NAME, logo: '', colors: COLORS },
  overview: {
    summary: `${NAME} is an East Austin roastery with a loyal café crowd and great beans, but almost all growth comes from word of mouth. Online, the site sells subscriptions well once people land there; the gap is getting them there.`,
    positioning: 'The freshest coffee in Austin: roasted Tuesday, in your cup by Thursday. Specialty quality without the snobbery.',
    audience: [
      { who: 'Home-espresso hobbyists', wants: 'fresh single origins they can dial in, delivered on a schedule' },
      { who: 'Remote workers in East Austin', wants: 'a café to work from and beans for the days at home' },
      { who: 'Gift buyers', wants: 'a local, good-looking gift for the coffee person who has everything' },
    ],
    working: ['Strong Google reviews (4.8★, 600+)', 'Subscription checkout converts well', 'Saturday tastings bring repeat visitors'],
    missing: ['No paid ads running', 'Instagram posts are irregular (2 this month)', 'No creator-style video content', 'No email to past customers'],
    channels: [
      { name: 'Instagram Reels', when: 'now', why: 'Coffee is visual; Austin food accounts share local spots' },
      { name: 'Meta ads', when: 'now', why: 'Test 5-8 UGC ads at $10/day and keep the winners' },
      { name: 'TikTok', when: 'next', why: 'Roast-day and taste-test videos travel far' },
      { name: 'Local cafés & bakeries (wholesale)', when: 'next', why: 'Lead Finder lists who still serves grocery beans' },
      { name: 'Email', when: 'later', why: 'Holiday Blend and subscription reminders to past buyers' },
    ],
    angles: ['Your coffee isn’t bitter, it’s just old', 'Roasted Tuesday, at your door Thursday', 'The gift for the coffee person who has everything', 'I quit chain coffee for 30 days'],
    next_steps: [
      { tool: 'brand', task: 'Lock in the Roast & Cream palette, type and campaign posters.' },
      { tool: 'ugc', task: '6 creator-style ads around the freshness and gift angles.' },
      { tool: 'video', task: 'A 30s launch film for the site hero and Reels.' },
      { tool: 'posts', task: 'Posts for Instagram, TikTok, Facebook, X and r/Austin.' },
      { tool: 'ads', task: 'Queue every ad as its own $10/day test on Meta.' },
      { tool: 'autopilot', task: 'Weekdays at 8am: 4 posts, 3 ad hooks and a weekly report.' },
      { tool: 'leads', task: 'Find Austin cafés and bakeries for wholesale.' },
    ],
  },
  tools: [
    ['brand', 'Brand kit'], ['ugc', 'UGC ads'], ['video', 'Launch film'], ['posts', 'Posts'],
    ['ads', 'Ads Manager'], ['autopilot', 'Autopilot'], ['leads', 'Lead Finder'],
  ].map(([id, label]) => ({ id, label, why: '', on: true })),
}

// ── Router ──────────────────────────────────────────────────────────────────

export async function installMocks(ctx, opts = {}) {
  const { autopilotOn = false, suggestDelayMs = 2500, log = false, scanStepMs = 3000 } = opts
  const state = {
    adStatus: {},
    autopilot: {
      id: 'ap1', kind: 'marketing_autopilot', name: 'Marketing autopilot', instructions: '', icon: 'sparkle',
      desc: 'Posts, ad hooks, an email and a report on your schedule', input_hint: '', media_kind: 'none',
      enabled: autopilotOn, auto_send: false, config: { ...AP_CONFIG }, schedule: 'days:01234@14:00',
      next_run_at: autopilotOn ? nextRun() : null, last_run_at: iso(1 * DAY), last_run: null,
    },
    runs: [makeRun('run3', 1 * DAY + 3 * 3600e3, 'schedule', 2), makeRun('run2', 3 * DAY + 3 * 3600e3, 'schedule', 1), makeRun('run1', 6 * DAY, 'manual', 0)],
    scans: [{ id: 's1', status: 'done', search_terms: ['bakery', 'café'], location: 'Austin, TX', places_found: 8, created_at: iso(2 * DAY), error: null }],
    scanStarted: {},
    balance: 4820,
    plan: indexPlan(gtmPlan()),
  }

  const json = (route, body, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) })
  const sleep = ms => new Promise(r => setTimeout(r, ms))

  // Local media frames (brand visuals) served from scratchpad/cap/media.
  await ctx.route(u => u.pathname.startsWith('/mock-media/'), route => {
    const f = path.join(MEDIA_DIR, path.basename(new URL(route.request().url()).pathname))
    if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: '' })
    route.fulfill({ status: 200, contentType: f.endsWith('.png') ? 'image/png' : 'image/jpeg', body: fs.readFileSync(f) })
  })
  // Composio logos (external) - avoid hanging requests offline.
  await ctx.route(u => u.hostname === 'logos.composio.dev', route => route.fulfill({ status: 404, body: '' }))

  const scanView = s => {
    if (s.id === 's1') return { scan: s, leads: toLeads(LEADS_1, 's1') }
    const el = Date.now() - state.scanStarted[s.id]
    const all = toLeads(LEADS_2, s.id)
    if (el < scanStepMs) Object.assign(s, { status: 'searching', places_found: 0 })
    else if (el < scanStepMs * 2) Object.assign(s, { status: 'checking', places_found: 5 })
    else Object.assign(s, { status: 'done', places_found: 8 })
    return { scan: s, leads: s.status === 'searching' ? [] : s.status === 'checking' ? all.slice(0, 5) : all }
  }

  await ctx.route(u => u.pathname.startsWith('/api/'), async route => {
    const req = route.request()
    const url = new URL(req.url())
    const p = url.pathname, m = req.method(), q = url.searchParams
    let body = {}
    try { body = req.postDataJSON() || {} } catch { body = {} }
    const hit = (method, re) => m === method && re.test(p)
    const r = (res, status = 200) => { if (log) console.log('  mock', m, p, status); return json(route, res, status) }

    // auth / account
    if (hit('GET', /^\/api\/auth\/me$/)) return r(USER)
    if (hit('GET', /^\/api\/billing\/me$/)) return r({ plan: 'pro', subscription_status: 'active', has_subscription: true, has_payment_method: true })
    if (hit('GET', /^\/api\/health$/)) return r({ status: 'ok' })

    // projects
    if (hit('GET', /^\/api\/ide\/projects$/)) return r({ projects: q.get('kind') === 'marketing' ? [PROJECT] : [] })
    if (hit('POST', /^\/api\/ide\/projects$/)) return r(PROJECT)
    if (hit('GET', /^\/api\/ide\/projects\/[^/]+$/)) return r(PROJECT)
    if (hit('GET', /^\/api\/builder\/projects\/by-ide-project\//)) return r({ projects: BOARDS })
    if (hit('GET', /^\/api\/project-assets\//)) {
      const all = [...UGC_ASSETS, ...BRAND_ASSETS, ...VIDEO_ASSETS]
      return r({ assets: q.get('kind') ? all.filter(a => a.kind === q.get('kind')) : all })
    }
    if (hit('POST', /^\/api\/project-assets\//)) return r({ id: 'new', ...body })
    if (hit('GET', /^\/api\/launch\/projects\/[^/]+$/)) return r(LAUNCH)
    if (hit('POST', /^\/api\/launch\/projects\/[^/]+\/make$/)) return r({ ok: true, run_id: 'r1', step: body.step })
    if (hit('POST', /^\/api\/launch\/runs\/.+\/more$/)) return r({ ok: true })

    // marketing hub composer
    if (hit('POST', /^\/api\/marketing\/suggest$/)) {
      await sleep(body.website ? suggestDelayMs : Math.min(suggestDelayMs, 1500))
      return r(SUGGEST)
    }

    // posts (GTM plan)
    if (hit('GET', /^\/api\/gtm\/projects\/[^/]+\/marketing$/)) return r({ project: { id: PID, name: NAME }, description: DESCRIPTION, recommended: ['instagram', 'tiktok', 'facebook', 'x'] })
    if (hit('POST', /^\/api\/gtm\/projects\/[^/]+\/marketing$/)) return r(state.plan)
    if (hit('GET', /^\/api\/gtm\/platforms$/)) return r({ platforms: CATALOG, autopost: { x: true, instagram: true, facebook: true }, x_username: 'northsideatx' })
    if (hit('GET', /^\/api\/gtm\/plan$/)) return r({ plan: state.plan })
    if (m !== 'GET' && /^\/api\/gtm\/plan\//.test(p)) return r(state.plan)

    // Meta ads
    if (hit('GET', /^\/api\/meta-ads\/status$/)) return r({ configured: true, connected: true, account_name: 'Nahom', settings: { ad_account_id: 'act_2048119', page_id: '1029384756', ad_account_name: 'Northside Roasters · Ads', page_name: NAME, currency: 'USD' } })
    if (hit('GET', /^\/api\/meta-ads\/campaigns$/)) return r(adsPayload(state, q.get('date_preset') || 'last_30d', q.get('daily') === 'true'))
    if (hit('POST', /^\/api\/meta-ads\/optimize$/)) { await sleep(700); return r(optimizePayload(state, Number(body.keep) || 5, !!body.apply)) }
    if (hit('POST', /^\/api\/meta-ads\/campaigns\/[^/]+\/status$/)) { state.adStatus[p.split('/')[4]] = body.status; return r({ ok: true, status: body.status }) }
    if (hit('POST', /^\/api\/meta-ads\/launch-batch$/)) { await sleep(1200); return r({ launched: (body.pieces || []).length, results: [] }) }
    if (hit('GET', /^\/api\/meta-ads\/accounts$/)) return r({ accounts: [{ id: 'act_2048119', name: 'Northside Roasters · Ads', currency: 'USD' }] })

    // social autopost
    if (hit('GET', /^\/api\/social-autopost\/status$/)) return r({ available: true, platforms: SOCIAL, groups: [{ id: 'social', label: 'Social networks' }], settings: { enabled: true, platforms: ['instagram', 'tiktok', 'facebook', 'x'], targets: {} }, active: ['instagram', 'tiktok', 'facebook', 'x'], not_postable: [] })
    if (hit('GET', /^\/api\/social-autopost\/results$/)) return r(CHANNELS)
    if (hit('POST', /^\/api\/social-autopost\/captions$/)) { await sleep(1400); return r({ captions: Object.fromEntries((body.platforms || []).map(id => [id, CAPTIONS[id] || CAPTIONS.x])) }) }
    if (hit('POST', /^\/api\/social-autopost\/publish$/)) {
      await sleep(1500)
      return r({ results: (body.platforms || []).map(id => ({ platform: id, label: SOCIAL.find(s => s.id === id)?.label || id, status: 'published', account: '@northsideroasters', permalink: `https://${id === 'x' ? 'x' : id}.com/northsideroasters` })) })
    }
    if (hit('PUT', /^\/api\/social-autopost\/settings$/)) return r({ enabled: body.enabled, platforms: body.platforms })

    // autopilot
    if (hit('GET', /^\/api\/business-dashboard\/[^/]+\/automations$/)) return r({ automations: [state.autopilot] })
    if (hit('PATCH', /^\/api\/business-dashboard\/[^/]+\/automations\/[^/]+$/)) {
      await sleep(350)
      Object.assign(state.autopilot, body.config ? { config: { ...state.autopilot.config, ...body.config } } : {}, body.schedule ? { schedule: body.schedule } : {},
        body.enabled !== undefined ? { enabled: !!body.enabled } : {})
      state.autopilot.next_run_at = state.autopilot.enabled ? nextRun() : null
      return r(state.autopilot)
    }
    if (hit('POST', /^\/api\/business-dashboard\/[^/]+\/automations$/)) { Object.assign(state.autopilot, { enabled: true, config: body.config || state.autopilot.config, schedule: body.schedule || state.autopilot.schedule, next_run_at: nextRun() }); return r(state.autopilot) }
    if (hit('GET', /^\/api\/business-dashboard\/[^/]+\/automations\/[^/]+\/runs$/)) return r({ runs: state.runs })
    if (hit('POST', /^\/api\/business-dashboard\/[^/]+\/automations\/[^/]+\/run$/)) {
      await sleep(3000)
      const run = { ...makeRun(`run${state.runs.length + 1}`, 0, 'manual', 3) }
      state.runs.unshift(run)
      state.autopilot.last_run = run; state.autopilot.last_run_at = run.finished_at
      return r(state.autopilot)
    }
    if (hit('POST', /^\/api\/business-dashboard\/[^/]+\/automation-runs\/[^/]+\/items\/\d+\/send$/)) return r({ item: { ...runItems(0).find(i => i.type === 'email'), sent: true, to: body.to } })

    // lead finder (customer / non-team)
    if (hit('GET', /^\/api\/leads\/access$/)) return r({
      allowed: true, team: false,
      personal: { balance: state.balance, credits_per_usd: 400, max_terms: 5, max_places_per_term: 100,
        sources: [{ key: 'google_maps', label: 'Google Maps', price_per_place_usd: 0.004, default: true }, { key: 'yelp', label: 'Yelp', price_per_place_usd: 0.003 }] },
    })
    if (hit('GET', /^\/api\/leads\/scans$/)) { state.scans.forEach(s => s.id !== 's1' && scanView(s)); return r({ scans: [...state.scans].reverse() }) }
    if (hit('POST', /^\/api\/leads\/scans$/)) {
      const id = `s${state.scans.length + 1}`
      const max = Number(body.max_places) || 25
      state.scans.push({ id, status: 'searching', search_terms: body.search_terms || ['cafés'], location: body.location || 'Austin, TX', places_found: 0, created_at: new Date().toISOString(), error: null })
      state.scanStarted[id] = Date.now()
      const credits = Math.ceil((body.search_terms || [1]).length * max * 0.004 * 400)
      state.balance -= credits
      return r({ id, reused: false, credits_charged: credits, max_places: max })
    }
    if (hit('GET', /^\/api\/leads\/scans\/[^/]+$/)) {
      const s = state.scans.find(x => x.id === p.split('/')[4])
      return s ? r(scanView(s)) : r({ detail: 'Not found' }, 404)
    }
    if (hit('POST', /^\/api\/leads\/scans\/[^/]+\/step$/)) return r({ ok: true })
    if (hit('PATCH', /^\/api\/leads\/[^/]+$/)) return r({ id: p.split('/')[3], ...body })
    if (hit('GET', /^\/api\/leads\/enrichment\/providers$/)) return r({ providers: [] })
    if (hit('GET', /^\/api\/leads\/clay\/setup$/)) return r({ connected: false })

    if (log) console.log('  404', m, p + url.search)
    return json(route, { detail: 'Not mocked' }, 404)
  })
  return state
}
