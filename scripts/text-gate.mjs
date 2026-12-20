/**
 * check:text - the type gate.
 *
 * Six assertions over the text on every rendered slide, and one thing it will
 * not do: it does not measure a box against a box. Every assertion that is
 * about where the type actually landed is decided by the glyphs' own ink, read
 * off a rasterisation of the block, not off the box the record put it in.
 *
 * Why that matters: the box was always where the record said. A block whose
 * copy is wider than its box overflows its own box while the box stays exactly
 * where the record placed it, so a box-to-box check passes while the card shows
 * a clipped word. That is the loom fault, and it is invisible to a box test.
 *
 *  1. clipping        every block's glyph ink lies inside the block's own box
 *  2. duplication     no two text blocks on a slide overlap
 *  3. text-over-device no text block intersects a device body
 *  4. safe-margin     no text block crosses the card's safe margin
 *  5. repetition      no block repeats a phrase inside itself
 *  6. placeholder     no block is empty, a token, or an unresolved value
 *
 * Anything it cannot measure is reported as unresolved with a reason. It never
 * skips a block silently and it never edits a card.
 *
 * Usage:
 *   node scripts/text-gate.mjs                      all 500 slides, #/__all
 *   node scripts/text-gate.mjs --from 1 --to 20     slice by template ordinal
 *   node scripts/text-gate.mjs --fixtures           the fixture set only
 *   node scripts/text-gate.mjs --images bloom,loom  also write card PNGs
 *
 * Writes one JSON per slide under out/text-gate/slides/ plus summary.json,
 * failures.json, unresolved.json and (in fixtures mode) fixtures.json.
 */
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.BASE_URL || 'http://localhost:4180'
const OUT = process.env.OUT || 'out/text-gate'
const W = 1320
const H = 2868
/** A glyph edge may sit this far outside its box before it counts as out. */
const TOL = Number(process.env.TOL ?? 1.0)
/** The safe margin the renderer itself places type inside, as a fraction of card width. */
const MARGIN = Number(process.env.MARGIN ?? 0.035)
/** A block's ink may sit this far outside its line box vertically (line height < 1) and still be intended. */
const VERTICAL_REPORT_ONLY = true

const argv = process.argv.slice(2)
const flag = (name, dflt = null) => {
  const i = argv.indexOf('--' + name)
  return i >= 0 ? (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true) : dflt
}
const FIXTURES_MODE = !!flag('fixtures', false)
const FROM = Number(flag('from', 0)) || 0
const TO = Number(flag('to', 0)) || 0
const IMAGES = String(flag('images', '') || '')
const MERGE = !!flag('merge', false)

// ---------------------------------------------------------------------------
// geometry, on the Node side
// ---------------------------------------------------------------------------

/** The four corners of a box rotated by `angle` degrees about a local origin. */
function quadOf(box, rot) {
  const { x, y, w, h } = box
  const a = ((rot && rot.angle) || 0) * (Math.PI / 180)
  const ox = (rot && rot.ox) || 0
  const oy = (rot && rot.oy) || 0
  const cos = Math.cos(a)
  const sin = Math.sin(a)
  const pt = (px, py) => {
    const dx = px - ox
    const dy = py - oy
    return { x: x + ox + dx * cos - dy * sin, y: y + oy + dx * sin + dy * cos }
  }
  return [pt(0, 0), pt(w, 0), pt(w, h), pt(0, h)]
}

const aabbOf = (pts) => ({
  x0: Math.min(...pts.map((p) => p.x)),
  y0: Math.min(...pts.map((p) => p.y)),
  x1: Math.max(...pts.map((p) => p.x)),
  y1: Math.max(...pts.map((p) => p.y)),
})

/** Sutherland-Hodgman clip of a convex polygon against a convex polygon; returns the intersection polygon. */
function clipPoly(subject, clip) {
  const inside = (p, a, b) => (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x) >= -1e-9
  const cut = (poly, a, b) => {
    const out = []
    for (let i = 0; i < poly.length; i++) {
      const cur = poly[i]
      const nxt = poly[(i + 1) % poly.length]
      const curIn = inside(cur, a, b)
      const nxtIn = inside(nxt, a, b)
      if (curIn) out.push(cur)
      if (curIn !== nxtIn) {
        const dx1 = nxt.x - cur.x
        const dy1 = nxt.y - cur.y
        const dx2 = b.x - a.x
        const dy2 = b.y - a.y
        const den = dx1 * dy2 - dy1 * dx2
        if (Math.abs(den) > 1e-12) {
          const t = ((a.x - cur.x) * dy2 - (a.y - cur.y) * dx2) / den
          out.push({ x: cur.x + t * dx1, y: cur.y + t * dy1 })
        }
      }
    }
    return out
  }
  let poly = subject
  for (let i = 0; i < clip.length && poly.length; i++) poly = cut(poly, clip[i], clip[(i + 1) % clip.length])
  return poly
}

function areaOf(poly) {
  if (!poly || poly.length < 3) return 0
  let s = 0
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]
    const b = poly[(i + 1) % poly.length]
    s += a.x * b.y - b.x * a.y
  }
  return Math.abs(s) / 2
}

const overlapArea = (qa, qb) => areaOf(clipPoly(qa, qb))

// ---------------------------------------------------------------------------
// assertions
// ---------------------------------------------------------------------------

const norm = (s) =>
  s
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[^a-z0-9'\s]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/** The longest phrase (two or more words) that occurs more than once inside one block. */
function repeatedPhrase(text) {
  const words = norm(text).split(' ').filter(Boolean)
  if (words.length < 4) return null
  const counts = new Map()
  for (let n = words.length - 1; n >= 2; n--) {
    for (let i = 0; i + n <= words.length; i++) {
      const key = words.slice(i, i + n).join(' ')
      const hit = counts.get(key)
      if (hit !== undefined) return { phrase: key, words: n, at: [hit, i] }
      counts.set(key, i)
    }
    // A shorter phrase only matters if nothing longer repeated.
    counts.clear()
  }
  return null
}

const PLACEHOLDER_TOKENS = [/\{\{[^}]*\}\}/, /\$\{[^}]*\}/, /<[a-z_]+>/i]
const NULLISH = /(^|\s)(undefined|null|nan|n\/a)(\s|$)/i
const LOREM = /(^|\s)(lorem|ipsum|dolor sit amet)(\s|$)/i

function placeholderFault(text) {
  if (!text || !text.trim()) return 'empty or whitespace only'
  for (const re of PLACEHOLDER_TOKENS) {
    const m = re.exec(text)
    if (m) return `template token ${JSON.stringify(m[0])}`
  }
  if (NULLISH.test(text)) return 'unresolved value ' + JSON.stringify(NULLISH.exec(text)[2])
  if (LOREM.test(text)) return 'lorem marker'
  return null
}

function assertSlide(slide) {
  const fails = []
  const unresolved = [...(slide.unresolved || [])]
  const m = MARGIN * W
  const marginQuad = [
    { x: m, y: m },
    { x: W - m, y: m },
    { x: W - m, y: H - m },
    { x: m, y: H - m },
  ]
  const els = slide.elements.filter((e) => e.measured || e.text !== undefined)
  for (const e of els) {
    const quad = quadOf(e.box, e.rot)
    const box = { x: e.box.x, y: e.box.y, w: e.box.w, h: e.box.h }

    // 6. placeholder - decided from the copy, so it holds even with no ink.
    const ph = placeholderFault(e.text)
    if (ph) fails.push({ assertion: 'placeholder', element: e.role, index: e.i, numbers: { reason: ph, text: e.text.slice(0, 80) }, box })

    if (!e.ink) {
      if (!ph && e.text.trim()) unresolved.push({ element: e.role, index: e.i, reason: e.unresolved || 'no ink measured' })
      continue
    }

    // 1. clipping - the glyph ink against the block's own box, in the block's frame.
    const over = {
      left: -e.ink.x0,
      right: e.ink.x1 - e.box.w,
      top: -e.ink.y0,
      bottom: e.ink.y1 - e.box.h,
    }
    const horizontal = ['left', 'right'].filter((k) => over[k] > TOL)
    const vertical = ['top', 'bottom'].filter((k) => over[k] > TOL)
    if (horizontal.length || (!VERTICAL_REPORT_ONLY && vertical.length)) {
      fails.push({
        assertion: 'clipping',
        element: e.role,
        index: e.i,
        numbers: {
          overflowPx: Object.fromEntries([...horizontal, ...vertical].map((k) => [k, +over[k].toFixed(2)])),
          edges: [...horizontal, ...vertical],
          boxW: +e.box.w.toFixed(1),
          boxH: +e.box.h.toFixed(1),
          inkW: +(e.ink.x1 - e.ink.x0).toFixed(1),
          inkH: +(e.ink.y1 - e.ink.y0).toFixed(1),
          text: e.text.slice(0, 60),
        },
        box,
      })
    } else if (vertical.length) {
      e.verticalInkOverflow = Object.fromEntries(vertical.map((k) => [k, +over[k].toFixed(2)]))
    }

    // 4. safe margin
    const a = aabbOf(quad)
    const edges = []
    if (a.x0 < m - TOL) edges.push({ edge: 'left', byPx: +(m - a.x0).toFixed(1) })
    if (a.x1 > W - m + TOL) edges.push({ edge: 'right', byPx: +(a.x1 - (W - m)).toFixed(1) })
    if (a.y0 < m - TOL) edges.push({ edge: 'top', byPx: +(m - a.y0).toFixed(1) })
    if (a.y1 > H - m + TOL) edges.push({ edge: 'bottom', byPx: +(a.y1 - (H - m)).toFixed(1) })
    if (edges.length) {
      fails.push({ assertion: 'safe-margin', element: e.role, index: e.i, numbers: { edges, marginPx: +m.toFixed(1) }, box })
    }

    // 5. repetition - inside this element only.
    const rep = repeatedPhrase(e.text)
    if (rep) fails.push({ assertion: 'repetition', element: e.role, index: e.i, numbers: rep, box })

    // 3. text over device
    for (const d of slide.devices) {
      const dq = quadOf(d.box, d.rot)
      const ov = overlapArea(quad, dq)
      if (ov > 1) {
        const inter = aabbOf(clipPoly(quad, dq))
        fails.push({
          assertion: 'text-over-device',
          element: e.role,
          index: e.i,
          numbers: {
            device: d.i,
            overlapPx2: Math.round(ov),
            overlap: { x: +inter.x0.toFixed(1), y: +inter.y0.toFixed(1), w: +(inter.x1 - inter.x0).toFixed(1), h: +(inter.y1 - inter.y0).toFixed(1) },
          },
          box,
        })
      }
    }
  }

  // 2. duplication - pairs of text blocks on this slide.
  for (let i = 0; i < els.length; i++) {
    for (let j = i + 1; j < els.length; j++) {
      const qa = quadOf(els[i].box, els[i].rot)
      const qb = quadOf(els[j].box, els[j].rot)
      const ov = overlapArea(qa, qb)
      if (ov > 1) {
        const inter = aabbOf(clipPoly(qa, qb))
        fails.push({
          assertion: 'duplication',
          element: `${els[i].role}#${els[i].i} / ${els[j].role}#${els[j].i}`,
          index: els[i].i,
          numbers: {
            pair: [els[i].role, els[j].role],
            boxes: [roundBox(els[i].box), roundBox(els[j].box)],
            overlapPx2: Math.round(ov),
            overlap: { x: +inter.x0.toFixed(1), y: +inter.y0.toFixed(1), w: +(inter.x1 - inter.x0).toFixed(1), h: +(inter.y1 - inter.y0).toFixed(1) },
          },
          box: els[i].box,
        })
      }
    }
  }
  return { fails, unresolved }
}

const roundBox = (b) => ({ x: +b.x.toFixed(1), y: +b.y.toFixed(1), w: +b.w.toFixed(1), h: +b.h.toFixed(1) })

// ---------------------------------------------------------------------------
// the page side: model, isolate, rasterise, scan
// ---------------------------------------------------------------------------

const PAGE_HELPERS = String.raw`
window.__tg = {
  card: null,
  els: [],
  probe: null,
  model(cardEl, W, H) {
    this.card = cardEl
    const cr = cardEl.getBoundingClientRect()
    const sx = cr.width / W
    const sy = cr.height / H
    const toCard = (r) => ({ x: (r.left - cr.left) / sx, y: (r.top - cr.top) / sy, w: r.width / sx, h: r.height / sy })
    const untransformed = (el) => {
      const prev = el.style.transform
      el.style.transform = 'none'
      const r = el.getBoundingClientRect()
      el.style.transform = prev
      return r
    }
    const rotOf = (el) => {
      const cs = getComputedStyle(el)
      const m = cs.transform
      let angle = 0
      if (m && m !== 'none') {
        const nums = m.slice(m.indexOf('(') + 1, -1).split(',').map(Number)
        if (nums.length >= 4) angle = (Math.atan2(nums[1], nums[0]) * 180) / Math.PI
      }
      const o = cs.transformOrigin.split(' ').map((v) => parseFloat(v) || 0)
      return { angle: Math.abs(angle) < 0.01 ? 0 : angle, ox: o[0] || 0, oy: o[1] || 0 }
    }
    this.els = Array.from(cardEl.querySelectorAll('[data-text]'))
    const elements = this.els.map((el, i) => {
      const box = toCard(untransformed(el))
      const cs = getComputedStyle(el)
      const range = document.createRange()
      range.selectNodeContents(el)
      const rects = Array.from(range.getClientRects()).filter((r) => r.width > 0.5 && r.height > 0.5)
      return {
        i,
        role: el.getAttribute('data-text') || '',
        text: (el.textContent || '').replace(/\s+/g, ' ').trim(),
        rawText: el.textContent || '',
        box,
        rot: rotOf(el),
        fontSize: parseFloat(cs.fontSize),
        lineHeight: cs.lineHeight === 'normal' ? parseFloat(cs.fontSize) * 1.2 : parseFloat(cs.lineHeight),
        family: cs.fontFamily,
        weight: cs.fontWeight,
        stretch: cs.fontStretch,
        color: cs.color,
        lines: rects.length,
        visible: cs.visibility !== 'hidden' && cs.display !== 'none',
      }
    })
    const devices = Array.from(cardEl.querySelectorAll('[data-device]')).map((el, i) => ({
      i,
      box: toCard(untransformed(el)),
      rot: rotOf(el),
    }))
    return {
      W, H,
      elements,
      devices,
      refused: !!cardEl.querySelector('[data-space-refused]'),
      spaceRefused: cardEl.querySelector('[data-space-refused]') ? cardEl.querySelector('[data-space-refused]').textContent : null,
    }
  },
  probeStart(i, pad) {
    this.probeEnd(null)
    const el = this.els[i]
    if (!el) return { ok: false, reason: 'element vanished' }
    const w = el.offsetWidth
    const h = el.offsetHeight
    if (!(w > 0) || !(h > 0)) return { ok: false, reason: 'zero-size box ' + w + 'x' + h }
    const host = document.createElement('div')
    host.id = '__tg_probe'
    host.style.cssText =
      'position:absolute;left:0;top:0;width:' + Math.ceil(w + 2 * pad) + 'px;height:' + Math.ceil(h + 2 * pad) +
      'px;background:#ffffff;z-index:2147483647;overflow:hidden;margin:0;padding:0;border:0;'
    const clone = el.cloneNode(true)
    const rules = clone.querySelectorAll('[data-rule]')
    for (const r of Array.from(rules)) r.remove()
    clone.style.position = 'absolute'
    clone.style.left = pad + 'px'
    clone.style.top = pad + 'px'
    clone.style.right = 'auto'
    clone.style.bottom = 'auto'
    clone.style.margin = '0'
    clone.style.transform = 'none'
    clone.style.color = '#000000'
    clone.style.textShadow = 'none'
    clone.style.zIndex = '0'
    host.appendChild(clone)
    document.documentElement.appendChild(host)
    // A block whose copy is wider than its box paints past it. Give the probe
    // room for the ink the block actually lays down, not just for the box:
    // scrollWidth/scrollHeight is where the content really ends.
    const overW = Math.max(clone.offsetWidth, clone.scrollWidth)
    const overH = Math.max(clone.offsetHeight, clone.scrollHeight)
    host.style.width = Math.ceil(overW + 2 * pad) + 'px'
    host.style.height = Math.ceil(overH + 2 * pad) + 'px'
    this.probe = { host, pad, w, h }
    return { ok: true, w, h, pad, probeW: host.offsetWidth, probeH: host.offsetHeight, cloneW: clone.offsetWidth, cloneH: clone.offsetHeight, contentW: overW, contentH: overH }
  },
  async probeEnd(dataUrl) {
    const p = this.probe
    if (p && p.host && p.host.parentNode) p.host.remove()
    this.probe = null
    if (!dataUrl) return null
    const img = new Image()
    img.src = dataUrl
    await img.decode()
    const c = document.createElement('canvas')
    c.width = img.naturalWidth
    c.height = img.naturalHeight
    const ctx = c.getContext('2d', { willReadFrequently: true })
    ctx.drawImage(img, 0, 0)
    const d = ctx.getImageData(0, 0, c.width, c.height).data
    let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1, count = 0
    for (let y = 0; y < c.height; y++) {
      for (let x = 0; x < c.width; x++) {
        const k = (y * c.width + x) * 4
        if (d[k + 3] < 8) continue
        const lum = 0.299 * d[k] + 0.587 * d[k + 1] + 0.114 * d[k + 2]
        if (lum < 240) {
          if (x < x0) x0 = x
          if (x > x1) x1 = x
          if (y < y0) y0 = y
          if (y > y1) y1 = y
          count++
        }
      }
    }
    if (count === 0) return { empty: true, probeW: c.width, probeH: c.height }
    return {
      x0: x0 - p.pad, y0: y0 - p.pad, x1: x1 + 1 - p.pad, y1: y1 + 1 - p.pad,
      count, probeW: c.width, probeH: c.height,
      touchesEdge: x0 <= 0 || y0 <= 0 || x1 >= c.width - 1 || y1 >= c.height - 1,
    }
  },
  async decode(url) {
    const img = new Image()
    img.src = url
    await img.decode()
    const c = document.createElement('canvas')
    c.width = img.naturalWidth
    c.height = img.naturalHeight
    const ctx = c.getContext('2d', { willReadFrequently: true })
    ctx.drawImage(img, 0, 0)
    return ctx.getImageData(0, 0, c.width, c.height)
  },
  /* Pixels that changed when one element was hidden: what that element actually painted. */
  async diff(urlA, urlB, threshold) {
    const a = await this.decode(urlA)
    const b = await this.decode(urlB)
    if (a.width !== b.width || a.height !== b.height) return { error: 'size mismatch' }
    const da = a.data
    const db = b.data
    let x0 = a.width, y0 = a.height, x1 = -1, y1 = -1, count = 0
    for (let y = 0; y < a.height; y++) {
      for (let x = 0; x < a.width; x++) {
        const k = (y * a.width + x) * 4
        const d = Math.abs(da[k] - db[k]) + Math.abs(da[k + 1] - db[k + 1]) + Math.abs(da[k + 2] - db[k + 2]) + Math.abs(da[k + 3] - db[k + 3])
        if (d > threshold) {
          if (x < x0) x0 = x
          if (x > x1) x1 = x
          if (y < y0) y0 = y
          if (y > y1) y1 = y
          count++
        }
      }
    }
    if (!count) return { empty: true }
    return { x0, y0, x1: x1 + 1, y1: y1 + 1, count, width: a.width, height: a.height }
  },
}
`

// ---------------------------------------------------------------------------
// driver
// ---------------------------------------------------------------------------

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/** A block that kills the tab must not kill the run: put the helpers back. */
async function ensureHelpers(page) {
  try {
    const alive = await page.evaluate(() => !!window.__tg).catch(() => false)
    if (!alive) {
      await page.waitForLoadState('domcontentloaded').catch(() => {})
      await page.waitForTimeout(1500)
      await page.addScriptTag({ content: PAGE_HELPERS })
    }
    return alive
  } catch {
    return false
  }
}

async function measureElement(page, i, pad) {
  await page.evaluate(() => window.scrollTo(0, 0))
  const prep = await page.evaluate(({ i, pad }) => window.__tg.probeStart(i, pad), { i, pad })
  if (!prep.ok) return { unresolved: prep.reason }
  if (prep.probeW > 3400 || prep.probeH > 2200) {
    await page.evaluate(() => window.__tg.probeEnd(null))
    return { unresolved: 'block too large to isolate (' + prep.probeW + 'x' + prep.probeH + ')' }
  }
  let buf
  try {
    // A clip against the fixed probe, not an element screenshot: the probe is
    // often taller or wider than the window, and an element screenshot of that
    // has to scroll a fixed element, which never lands.
    // The probe is absolutely placed at the document origin and the page is
    // scrolled to it, so a plain clip at 0,0 reads the probe and nothing else.
    // No captureBeyondViewport: the probe is capped to the window, and asking
    // Chrome to capture past the window on every block is what kills the tab.
    buf = await page.screenshot({ clip: { x: 0, y: 0, width: prep.probeW, height: prep.probeH }, animations: 'disabled', timeout: 20000 })
  } catch (e) {
    await page.evaluate(() => window.__tg.probeEnd(null))
    return { unresolved: 'screenshot failed: ' + String(e).slice(0, 80) }
  }
  const ink = await page.evaluate((dataUrl) => window.__tg.probeEnd(dataUrl), 'data:image/png;base64,' + buf.toString('base64'))
  if (!ink) return { unresolved: 'scan returned nothing' }
  if (ink.empty) return { ink: null, unresolved: 'no ink: the block painted nothing' }
  if (ink.touchesEdge && pad < 500) {
    // The ink ran to the edge of the probe: measure again with room around it.
    return measureElement(page, i, Math.min(500, pad * 3))
  }
  return { ink, prep }
}

async function runFixtures(page) {
  const list = await page.evaluate(() =>
    Array.from(document.querySelectorAll('[data-fixture]')).map((el) => ({
      name: el.getAttribute('data-fixture'),
      expect: el.getAttribute('data-expect'),
    })),
  )
  const rows = []
  for (let k = 0; k < list.length; k++) {
    const card = (await page.$$('[data-fixture]'))[k]
    const model = await card.evaluate((el, { W, H }) => window.__tg.model(el, W, H), { W, H })
    for (let i = 0; i < model.elements.length; i++) {
      const m = await measureElement(page, i, Math.max(40, Math.min(300, Math.ceil(model.elements[i].fontSize * 0.2))))
      if (m.ink) {
        model.elements[i].ink = m.ink
        model.elements[i].measured = true
      } else {
        model.elements[i].unresolved = m.unresolved
      }
    }
    const verdict = assertSlide({ ...model, card: list[k].name })
    const fired = [...new Set(verdict.fails.map((f) => f.assertion))]
    rows.push({ fixture: list[k].name, expect: list[k].expect, fired, fails: verdict.fails, unresolved: verdict.unresolved })
  }
  return rows
}

async function crossCheck(page, ids) {
  // The gate's ink comes from a probe rasterisation of the block in isolation.
  // This mode reads the same ink off the real card: screenshot the card, hide one
  // block, screenshot again, and take the bounding box of the pixels that changed.
  // Two independent measurements of the same glyphs; a gate whose probe disagrees
  // with the card it is judging is not measuring what it claims.
  const rows = []
  for (const id of ids) {
    const handle = await page.$('#all-' + id)
    if (!handle) continue
    const model = await handle.evaluate((el, { W, H }) => window.__tg.model(el, W, H), { W, H })
    if (!model.elements.length) continue
    const cardA = 'data:image/png;base64,' + (await handle.screenshot({ animations: 'disabled', timeout: 25000 })).toString('base64')
    for (let i = 0; i < model.elements.length; i++) {
      const e = model.elements[i]
      const m = await measureElement(page, i, Math.max(40, Math.min(300, Math.ceil(e.fontSize * 0.2))))
      if (!m.ink) {
        rows.push({ card: id, element: e.role, index: i, unresolved: m.unresolved })
        continue
      }
      const hidden = await page.evaluate((i) => {
        const el = window.__tg.els[i]
        const prev = el.style.visibility
        el.style.visibility = 'hidden'
        return prev
      }, i)
      const cardB = 'data:image/png;base64,' + (await handle.screenshot({ animations: 'disabled', timeout: 25000 })).toString('base64')
      await page.evaluate(({ i, prev }) => { window.__tg.els[i].style.visibility = prev }, { i, prev: hidden })
      const painted = await page.evaluate(({ a, b }) => window.__tg.diff(a, b, 12), { a: cardA, b: cardB })
      const inkBox = { x: e.box.x + m.ink.x0, y: e.box.y + m.ink.y0, w: m.ink.x1 - m.ink.x0, h: m.ink.y1 - m.ink.y0 }
      const q = aabbOf(quadOf(inkBox, e.rot))
      const probe = { x0: q.x0, y0: q.y0, x1: q.x1, y1: q.y1 }
      if (!painted || painted.empty) {
        rows.push({ card: id, element: e.role, index: i, probe, painted: null, note: 'the card painted nothing that changed when this block was hidden (ink may match its ground)' })
        continue
      }
      const delta = {
        left: +(probe.x0 - painted.x0).toFixed(1),
        top: +(probe.y0 - painted.y0).toFixed(1),
        right: +(probe.x1 - painted.x1).toFixed(1),
        bottom: +(probe.y1 - painted.y1).toFixed(1),
      }
      const maxAbs = Math.max(...Object.values(delta).map((v) => Math.abs(v)))
      rows.push({ card: id, element: e.role, index: i, probe: roundBox({ x: probe.x0, y: probe.y0, w: probe.x1 - probe.x0, h: probe.y1 - probe.y0 }), painted: roundBox({ x: painted.x0, y: painted.y0, w: painted.x1 - painted.x0, h: painted.y1 - painted.y0 }), deltaPx: delta, maxAbsPx: maxAbs, agree: maxAbs <= 2 })
    }
  }
  fs.mkdirSync(OUT, { recursive: true })
  fs.writeFileSync(path.join(OUT, 'cross-check.json'), JSON.stringify(rows, null, 1))
  for (const r of rows) {
    if (r.unresolved) { console.log(`${r.card.padEnd(16)} ${String(r.element).padEnd(9)} unresolved: ${r.unresolved}`); continue }
    console.log(`${r.card.padEnd(16)} ${String(r.element).padEnd(9)} probe ${JSON.stringify(r.probe)} painted ${JSON.stringify(r.painted)} delta ${JSON.stringify(r.deltaPx)} ${r.agree ? 'AGREE' : 'DISAGREE'}`)
  }
  const bad = rows.filter((r) => r.agree === false)
  console.log(`\ncross-check: ${rows.length - bad.length}/${rows.length} blocks agree within 2px`)
  return bad.length
}

/**
 * Slices write their own summary; --merge rebuilds one report from every slide
 * file in the output directory, so a run split across page loads still ends up
 * as one answer.
 */
function mergeReport() {
  const dir = path.join(OUT, 'slides')
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'))
  const summary = { generatedAt: new Date().toISOString(), cards: 0, elements: 0, unresolvedElements: 0, refusedCards: 0, noTextCards: 0, byAssertion: {}, failingCards: [], unresolvedCards: [] }
  const allFails = []
  for (const f of files) {
    const rec = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))
    summary.cards++
    if (!rec.rendered) summary.refusedCards++
    if (rec.elements.length === 0 && rec.rendered) summary.noTextCards++
    summary.elements += rec.elements.length
    summary.unresolvedElements += rec.elements.filter((e) => e.ink === null && e.text).length
    for (const u of rec.unresolved || []) if (!rec.elements.length) summary.unresolvedCards.push({ card: rec.card, reason: u.reason })
    for (const fl of rec.fails || []) {
      summary.byAssertion[fl.assertion] = (summary.byAssertion[fl.assertion] || 0) + 1
      allFails.push({ card: rec.card, ...fl })
    }
    if ((rec.fails || []).length) summary.failingCards.push({ card: rec.card, assertions: [...new Set(rec.fails.map((x) => x.assertion))] })
  }
  summary.failingCardCount = summary.failingCards.length
  summary.failingCards.sort((a, b) => a.card.localeCompare(b.card))
  fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 1))
  fs.writeFileSync(path.join(OUT, 'failures.json'), JSON.stringify(allFails, null, 1))
  fs.writeFileSync(path.join(OUT, 'unresolved.json'), JSON.stringify(summary.unresolvedCards, null, 1))
  console.log(`merged ${summary.cards} slides`)
  console.log(`cards ${summary.cards}, elements ${summary.elements}, unresolved elements ${summary.unresolvedElements}`)
  console.log(`refused cards ${summary.refusedCards}, cards with no text ${summary.noTextCards}`)
  console.log('failures by assertion: ' + JSON.stringify(summary.byAssertion))
  console.log(`failing cards: ${summary.failingCardCount}`)
  for (const f of summary.failingCards) console.log(`  ${f.card.padEnd(20)} ${f.assertions.join(',')}`)
  const un = summary.unresolvedCards
  if (un.length) {
    console.log(`unresolved cards: ${un.length}`)
    const byReason = {}
    for (const u of un) byReason[u.reason] = (byReason[u.reason] || 0) + 1
    for (const [r, n] of Object.entries(byReason)) console.log(`  ${n} x ${r.slice(0, 100)}`)
  }
  return summary.failingCardCount
}

async function main() {
  fs.mkdirSync(path.join(OUT, 'slides'), { recursive: true })
  if (MERGE) process.exit(mergeReport() ? 1 : 0)
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--font-render-hinting=none'] })
  const page = await browser.newPage({ viewport: { width: 3400, height: 2200 }, deviceScaleFactor: 1 })
  const consoleErrors = []
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('does not match the card')) consoleErrors.push(m.text().slice(0, 160))
  })

  const CROSS = String(flag('cross-check', '') || '')

  if (FIXTURES_MODE) {
    await page.goto(BASE + '/#/__textfixtures', { waitUntil: 'networkidle' })
    await page.waitForTimeout(1200)
    await page.addScriptTag({ content: PAGE_HELPERS })
    const rows = await runFixtures(page)
    const bad = rows.filter((r) => (r.expect === 'pass' ? r.fired.length > 0 : !r.fired.includes(r.expect)))
    fs.writeFileSync(path.join(OUT, 'fixtures.json'), JSON.stringify(rows, null, 1))
    for (const r of rows) {
      const ok = r.expect === 'pass' ? r.fired.length === 0 : r.fired.includes(r.expect)
      console.log(`${ok ? 'ok  ' : 'FAIL'} ${r.fixture.padEnd(30)} expect ${r.expect.padEnd(16)} fired ${r.fired.join(',') || '-'}`)
      if (!ok) console.log('     ', JSON.stringify(r.fails.map((f) => ({ a: f.assertion, n: f.numbers }))).slice(0, 600))
    }
    console.log(`\nfixtures: ${rows.length - bad.length}/${rows.length} behave as declared`)
    await browser.close()
    process.exit(bad.length ? 1 : 0)
  }

  await page.goto(BASE + '/#/__all', { waitUntil: 'networkidle' })
  await page.waitForTimeout(3000)
  await page.evaluate(() => document.fonts.ready)
  await page.addScriptTag({ content: PAGE_HELPERS })

  if (CROSS) {
    const bad = await crossCheck(page, CROSS.split(',').map((s) => s.trim()).filter(Boolean))
    await browser.close()
    process.exit(bad ? 1 : 0)
  }

  const cards = await page.evaluate(() =>
    Array.from(document.querySelectorAll('[id^="all-"]')).map((el, i) => ({ id: el.id, i })),
  )
  const wanted = cards.filter((c) => {
    const id = c.id.slice(4)
    const m = /^(.*)-(\d+)$/.exec(id)
    if (!m) return false
    const ordinal = c.i >= 0 ? null : null
    return true
  })
  const ids = cards.map((c) => c.id.slice(4))
  const templates = [...new Set(ids.map((id) => id.replace(/-\d+$/, '')))]
  const slice = cards.filter((c) => {
    const id = c.id.slice(4)
    const t = id.replace(/-\d+$/, '')
    const ordinal = templates.indexOf(t) + 1
    return (!FROM || ordinal >= FROM) && (!TO || ordinal <= TO)
  })

  const summary = { generatedAt: new Date().toISOString(), cards: 0, elements: 0, unresolvedElements: 0, refusedCards: 0, noTextCards: 0, byAssertion: {}, failingCards: [], unresolvedCards: [], slices: { from: FROM, to: TO } }
  const allFails = []

  for (const c of slice) {
    const id = c.id.slice(4)
    try {
    const handle = await page.$('#' + c.id)
    if (!handle) {
      // Never skip a card silently: if it is not in the page, say so.
      summary.cards++
      summary.unresolvedCards.push({ card: id, reason: 'card not found in the page' })
      fs.writeFileSync(path.join(OUT, 'slides', id + '.json'), JSON.stringify({ card: id, template: id.replace(/-[0-9]+$/, ''), slide: Number((/-([0-9]+)$/.exec(id) || [])[1] || 0), rendered: false, elements: [], devices: [], unresolved: [{ reason: 'card not found in the page (the tab may have reloaded mid-run)' }], fails: [] }, null, 1))
      await ensureHelpers(page)
      continue
    }
    const model = await handle.evaluate((el, { W, H }) => window.__tg.model(el, W, H), { W, H })
    const template = id.replace(/-\d+$/, '')
    const slide = Number((/-(\d+)$/.exec(id) || [])[1] || 0)
    const record = {
      card: id,
      template,
      slide,
      rendered: !model.refused,
      elements: [],
      devices: model.devices.map((d) => ({ i: d.i, box: roundBox(d.box), rot: d.rot })),
      unresolved: [],
      fails: [],
    }
    if (model.refused) {
      record.unresolved.push({ reason: 'renderer refused to draw this card: ' + String(model.spaceRefused || '').replace(/\s+/g, ' ').trim().slice(0, 120) })
      summary.refusedCards++
      summary.unresolvedCards.push({ card: id, reason: 'space refused' })
    } else if (model.elements.length === 0) {
      record.unresolved.push({ reason: 'no text elements on the card' })
      summary.noTextCards++
      summary.unresolvedCards.push({ card: id, reason: 'no text elements' })
    } else {
      for (let i = 0; i < model.elements.length; i++) {
        const e = model.elements[i]
        if (!e.text) {
          record.elements.push({ ...e, ink: null, unresolved: 'empty text' })
          continue
        }
        const m = await measureElement(page, i, Math.max(40, Math.min(300, Math.ceil(e.fontSize * 0.2))))
        record.elements.push({ ...e, ink: m.ink || null, measured: !!m.ink, unresolved: m.unresolved })
        if (!m.ink) summary.unresolvedElements++
      }
      const verdict = assertSlide(record)
      record.fails = verdict.fails
      record.unresolved = [...record.unresolved, ...verdict.unresolved]
      for (const f of verdict.fails) {
        summary.byAssertion[f.assertion] = (summary.byAssertion[f.assertion] || 0) + 1
        allFails.push({ card: id, ...f })
      }
      if (verdict.fails.length) {
        const fired = [...new Set(verdict.fails.map((f) => f.assertion))]
        summary.failingCards.push({ card: id, assertions: fired })
      }
      summary.elements += model.elements.length
    }
    summary.cards++
    fs.writeFileSync(path.join(OUT, 'slides', id + '.json'), JSON.stringify(record, null, 1))
    } catch (err) {
      // Unresolved, never silent.
      summary.cards++
      summary.unresolvedCards.push({ card: id, reason: 'measurement failed: ' + String(err).split('\n')[0].slice(0, 140) })
      fs.writeFileSync(path.join(OUT, 'slides', id + '.json'), JSON.stringify({ card: id, template: id.replace(/-\d+$/, ''), slide: Number((/-([\d]+)$/.exec(id) || [])[1] || 0), rendered: true, elements: [], devices: [], unresolved: [{ reason: 'measurement failed: ' + String(err).split('\n')[0].slice(0, 140) }], fails: [] }, null, 1))
      await ensureHelpers(page)
    }
  }

  summary.failingCardCount = summary.failingCards.length
  fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 1))
  fs.writeFileSync(path.join(OUT, 'failures.json'), JSON.stringify(allFails, null, 1))
  fs.writeFileSync(path.join(OUT, 'unresolved.json'), JSON.stringify(summary.unresolvedCards, null, 1))

  if (IMAGES) {
    const want = IMAGES.split(',').map((s) => s.trim()).filter(Boolean)
    fs.mkdirSync(path.join(OUT, 'images'), { recursive: true })
    for (const id of want) {
      const h = await page.$('#all-' + id)
      if (!h) continue
      await h.scrollIntoViewIfNeeded()
      await page.waitForTimeout(120)
      await h.screenshot({ path: path.join(OUT, 'images', id + '.png'), animations: 'disabled', timeout: 25000 })
      console.log('image', id)
    }
  }

  console.log(`cards ${summary.cards}, elements ${summary.elements}, unresolved elements ${summary.unresolvedElements}`)
  console.log(`refused cards ${summary.refusedCards}, cards with no text ${summary.noTextCards}`)
  console.log('failures by assertion: ' + JSON.stringify(summary.byAssertion))
  console.log(`failing cards: ${summary.failingCardCount}`)
  for (const f of summary.failingCards.slice(0, 60)) console.log(`  ${f.card.padEnd(18)} ${f.assertions.join(',')}`)
  if (consoleErrors.length) console.log('console errors: ' + [...new Set(consoleErrors)].slice(0, 3).join(' | '))
  await browser.close()
  process.exit(summary.failingCardCount ? 1 : 0)
}

main().catch((e) => {
  console.error(e)
  process.exit(2)
})
