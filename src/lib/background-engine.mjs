/**
 * Launchset background engine
 * ------------------------------------------------------------------
 * Pure, dependency-free module. No DOM, no canvas, no IO, no globals.
 *
 *   import { render } from './background-engine.mjs'
 *   const { style, tone, ink } = render(stack, slideIndex, slideCount)
 *
 * A background is an ordered stack of paint layers, bottom first:
 *   layers[0] ... layers[n-1]      painted in array order
 *   texture                        always composited above every layer
 *
 * `render` returns plain CSS declarations for ONE element plus the tone
 * of the result, so the caller can pick an ink colour. It does not touch
 * the DOM and has no side effects.
 *
 * Emission target: CSS multi-layer background (see README for why).
 */

export const ENGINE_VERSION = 1;

/** Design space the geometry is authored against. Export is 1320x2868. */
export const DESIGN = Object.freeze({ width: 1320, height: 2868 });

const DEFAULTS = Object.freeze({
  continuity: { mode: 'pan', span: 1.35, travel: { x: 1, y: 0.35 }, ease: 'smoothstep' },
  texture: null,
});

/* ------------------------------------------------------------------ colour */

const HEX = /^#([0-9a-fA-F]{3,8})$/;

/** '#abc' | '#abcd' | '#aabbcc' | '#aabbccdd' | 'rgb(...)' | 'rgba(...)' */
export function parseColor(value) {
  if (typeof value !== 'string') return null;
  const s = value.trim();
  const m = HEX.exec(s);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = h.split('').map((c) => c + c).join('');
    if (h.length !== 6 && h.length !== 8) return null;
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
      a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1,
    };
  }
  const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/i.exec(s);
  if (rgb) {
    const a = rgb[4] === undefined ? 1 : rgb[4].endsWith('%') ? parseFloat(rgb[4]) / 100 : parseFloat(rgb[4]);
    return { r: +rgb[1], g: +rgb[2], b: +rgb[3], a };
  }
  return null;
}

function css(c) {
  const r = Math.round(c.r), g = Math.round(c.g), b = Math.round(c.b);
  const a = c.a === undefined ? 1 : c.a;
  return a >= 1 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${+a.toFixed(4)})`;
}

/** Colour with its own alpha multiplied by `k`. Falls back to the input. */
export function fade(value, k) {
  const c = parseColor(value);
  if (!c) return 'transparent';
  return css({ ...c, a: Math.max(0, Math.min(1, c.a * k)) });
}

/** Same hue at zero alpha. Avoids the dark fringe you get from `transparent`. */
export function toZero(value) {
  const c = parseColor(value);
  if (!c) return 'transparent';
  return css({ ...c, a: 0 });
}

function lum(value) {
  const c = parseColor(value);
  if (!c) return 0.5;
  const f = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
}

function baseOf(l) {
  if (!l) return null;
  if (l.base) return l.base;
  if (l.type === 'solid') return l.color;
  if (l.type === 'linear' && l.stops && l.stops.length) return l.stops[0].color;
  return null;
}

/** Rough perceived luminance of what a layer actually paints, for ink choice. */
function representativeLum(l) {
  if (!l) return 0.5;
  if (l.type === 'solid') return lum(l.color);
  if (l.type === 'linear') {
    const s = l.stops || [];
    if (!s.length) return 0.5;
    return s.reduce((a, x) => a + lum(x.color), 0) / s.length;
  }
  if (l.type === 'radial') {
    const b = lum(l.base || '#000000');
    const g = lum(l.color || (l.stops && l.stops[0].color) || '#000000');
    return Math.min(1, b + (g - b) * 0.32 * (l.strength === undefined ? 1 : l.strength));
  }
  if (l.type === 'mesh') {
    let L = lum(l.base);
    for (const g of l.glows || []) L += (lum(g.color) - L) * 0.32 * (g.strength === undefined ? 1 : g.strength);
    return Math.max(0, Math.min(1, L));
  }
  return 0.5;
}

/* ------------------------------------------------------------- glow curves */

/**
 * Smoothstep falloff: alpha 1 at the centre, 0 at the rim, zero slope at
 * both ends so the glow has no visible edge ring. Five stops is enough to
 * read as a gaussian at export size.
 */
const SMOOTHSTEP = [
  [0, 1],
  [0.25, 0.84375],
  [0.5, 0.5],
  [0.75, 0.15625],
  [1, 0],
];

function stopsFromCurve(color, strength) {
  const k = strength === undefined ? 1 : strength;
  return SMOOTHSTEP.map(([at, a]) => `${fade(color, a * k)} ${+(at * 100).toFixed(3)}%`).join(', ');
}

/* --------------------------------------------------------------- texture */

const TILE = 220; // px in the tile's own space, scaled by background-size

function svgUrl(body, size = TILE) {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">${body}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27')}")`;
}

/**
 * Noise tile.
 *
 * `stitchTiles="stitch"` makes feTurbulence tileable, so the repeat has no
 * seams at any tile size.
 *
 * Two decisions that took measurement to get right:
 *
 * 1. The tile is BLACK AND WHITE, not grey, and it composites with normal
 *    blending. A grey noise at low opacity blended with `overlay` or
 *    `soft-light` is proportional to the backdrop, so on a near-black ground
 *    it moves the pixels by well under one 8-bit level - it does nothing,
 *    which is exactly where banding is worst. Black-and-white speckle at
 *    normal blending moves any ground by +/- opacity*255 whatever its value.
 * 2. Alpha is baked into the tile, because a background layer has no opacity
 *    of its own. feFuncA with slope 0 and intercept=opacity sets a constant
 *    alpha over the whole tile; the RGB channels stay as turbulence output.
 */
function noiseTile({ baseFrequency = 0.9, octaves = 2, seed = 7, opacity = 0.015, monochrome = true, hard = true }) {
  const sat = monochrome ? `<feColorMatrix type="saturate" values="0"/>` : '';
  const rgb = hard
    ? `<feFuncR type="discrete" tableValues="0 1"/><feFuncG type="discrete" tableValues="0 1"/><feFuncB type="discrete" tableValues="0 1"/>`
    : `<feFuncR type="linear" slope="4" intercept="-1.5"/><feFuncG type="linear" slope="4" intercept="-1.5"/><feFuncB type="linear" slope="4" intercept="-1.5"/>`;
  return svgUrl(
    `<filter id="n" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">` +
      `<feTurbulence type="fractalNoise" baseFrequency="${baseFrequency}" numOctaves="${octaves}" seed="${seed}" stitchTiles="stitch"/>` +
      sat +
      `<feComponentTransfer>${rgb}<feFuncA type="linear" slope="0" intercept="${+opacity.toFixed(4)}"/></feComponentTransfer>` +
      `</filter>` +
      `<rect width="100%" height="100%" filter="url(#n)"/>`,
  );
}

function textureLayers(texture) {
  if (!texture) return [];
  const type = texture.type || 'noise';
  const opacity = texture.opacity === undefined ? 0.015 : texture.opacity;
  const scale = texture.scale === undefined ? 0.16667 : texture.scale; // tile width as a fraction of card width
  const size = `${+(scale * 100).toFixed(4)}% auto`;

  if (type === 'noise' || type === 'grain') {
    const grain = type === 'grain';
    const url = noiseTile({
      baseFrequency: grain ? 0.3 : 0.9,
      octaves: grain ? 4 : 2,
      seed: texture.seed === undefined ? 7 : texture.seed,
      opacity,
      monochrome: texture.monochrome !== false,
      hard: texture.hard === undefined ? !grain : texture.hard,
    });
    return [{ image: url, size, position: '0% 0%', repeat: 'repeat', blend: texture.blend || 'normal' }];
  }
  if (type === 'grid') {
    const color = texture.color || 'rgba(0,0,0,1)';
    const cell = texture.cell === undefined ? 0.0625 : texture.cell; // fraction of card width
    const line = texture.line === undefined ? 0.0015 : texture.line;
    const a = +(line * 100).toFixed(4), b = +(cell * 100).toFixed(4);
    return [
      {
        image: `repeating-linear-gradient(90deg, ${fade(color, opacity)} 0 ${a}%, ${toZero(color)} ${a}% ${b}%)`,
        size: '100% 100%', position: '0% 0%', repeat: 'no-repeat', blend: 'normal',
      },
      {
        image: `repeating-linear-gradient(180deg, ${fade(color, opacity)} 0 ${a}%, ${toZero(color)} ${a}% ${b}%)`,
        size: '100% 100%', position: '0% 0%', repeat: 'no-repeat', blend: 'normal',
      },
    ];
  }
  return [];
}

/* ------------------------------------------------------------- geometry */

function window_(stack, index, count, aspect) {
  const cont = { ...DEFAULTS.continuity, ...(stack.continuity || {}) };
  const travel = { ...DEFAULTS.continuity.travel, ...(cont.travel || {}) };
  const span = Math.max(1, cont.span === undefined ? 1.35 : cont.span);
  const n = Math.max(1, Math.floor(count) || 1);
  const i = Math.max(0, Math.min(n - 1, Math.floor(index) || 0));
  const raw = n > 1 ? i / (n - 1) : 0.5;
  const t = cont.ease === 'smoothstep' ? raw * raw * (3 - 2 * raw) : raw;
  const maxX = span - 1;
  const maxY = (span - 1) * aspect;
  const panning = (cont.mode || 'pan') === 'pan';
  const x0 = panning ? t * travel.x * maxX : maxX / 2;
  const y0 = panning ? t * travel.y * maxY : maxY / 2;
  return { mode: cont.mode || 'pan', span, aspect, index: i, count: n, t, x0, y0, travel };
}

/**
 * Surface-space (0..1 across the whole virtual surface) to slide-local
 * percentages, for anything that is a radial glow.
 */
function project(g, w) {
  const winW = 1 / w.span;
  const winH = 1 / w.span;
  const gx0 = w.x0 / w.span;
  const gy0 = w.y0 / (w.span * w.aspect);
  const px = ((g.x - gx0) / winW) * 100;
  const py = ((g.y - gy0) / winH) * 100;
  const rx = g.r * 100;                                  // % of card width
  const ry = g.r * 100 * (1 / w.aspect);                 // % of card height, keeps the glow circular
  return { px: +px.toFixed(4), py: +py.toFixed(4), rx: +rx.toFixed(4), ry: +ry.toFixed(4) };
}

/* --------------------------------------------------------------- layers */

function emitLayer(layer, w) {
  switch (layer.type) {
    case 'solid': {
      const c = layer.color;
      return [{ image: `linear-gradient(${c}, ${c})`, size: '100% 100%', position: '0% 0%', repeat: 'no-repeat', blend: 'normal' }];
    }
    case 'linear': {
      const stops = (layer.stops || [])
        .map((s) => `${s.color}${s.at === undefined ? '' : ` ${s.at}%`}`)
        .join(', ');
      const angle = layer.angle === undefined ? 180 : layer.angle;
      const a = (angle * Math.PI) / 180;
      const vertical = Math.abs(Math.cos(a)) >= Math.abs(Math.sin(a));
      const span = w.span;
      // Extend the gradient over the whole surface, then show one window of it.
      const size = vertical ? `100% ${+(span * 100).toFixed(3)}%` : `${+(span * 100).toFixed(3)}% 100%`;
      const pos = vertical
        ? `0% ${+(w.t * w.travel.y * 100).toFixed(3)}%`
        : `${+(w.t * w.travel.x * 100).toFixed(3)}% 0%`;
      return [{ image: `linear-gradient(${angle}deg, ${stops})`, size, position: pos, repeat: 'no-repeat', blend: 'normal' }];
    }
    case 'radial': {
      const p = project(layer, w);
      const stops = layer.stops
        ? layer.stops.map((s) => `${s.color}${s.at === undefined ? '' : ` ${s.at}%`}`).join(', ')
        : stopsFromCurve(layer.color, layer.strength);
      const out = [];
      out.push({
        image: `radial-gradient(ellipse ${p.rx}% ${p.ry}% at ${p.px}% ${p.py}%, ${stops})`,
        size: '100% 100%', position: '0% 0%', repeat: 'no-repeat', blend: 'normal',
      });
      if (layer.base) out.push({ image: `linear-gradient(${layer.base}, ${layer.base})`, size: '100% 100%', position: '0% 0%', repeat: 'no-repeat', blend: 'normal' });
      return out;
    }
    case 'mesh': {
      const glows = layer.glows || [];
      const out = glows
        .map((g) => {
          const p = project(g, w);
          return {
            image: `radial-gradient(ellipse ${p.rx}% ${p.ry}% at ${p.px}% ${p.py}%, ${stopsFromCurve(g.color, g.strength)})`,
            size: '100% 100%', position: '0% 0%', repeat: 'no-repeat', blend: 'normal',
          };
        })
        .reverse(); // last glow in data sits on top, matching array order
      if (layer.base) out.push({ image: `linear-gradient(${layer.base}, ${layer.base})`, size: '100% 100%', position: '0% 0%', repeat: 'no-repeat', blend: 'normal' });
      return out;
    }
    default:
      return [];
  }
}

/* ----------------------------------------------------------- resolution */

/** Pick the stack that applies to this slide and say where it came from. */
export function resolveStack(stack, index = 0) {
  const base = stack || {};
  const overrides = Array.isArray(base.overrides) ? base.overrides : [];
  const hit = overrides.find((o) => o && o.slide === index);
  if (!hit) {
    return {
      stack: base,
      provenance: { source: 'set', slide: index, inherited: [], detached: false },
    };
  }
  const detach = hit.detach === true;
  const merged = {
    ...base,
    layers: Array.isArray(hit.layers) ? hit.layers : base.layers,
    texture: hit.texture === undefined ? base.texture : hit.texture,
    continuity: detach
      ? (hit.continuity || { mode: 'none' })
      : (hit.continuity ? { ...(base.continuity || {}), ...hit.continuity } : base.continuity),
    overrides: base.overrides,
  };
  const inherited = [];
  if (!Array.isArray(hit.layers)) inherited.push('layers');
  if (hit.texture === undefined) inherited.push('texture');
  if (!detach) inherited.push('continuity');
  return {
    stack: merged,
    provenance: { source: 'override', slide: index, inherited, detached: detach, overrideIndex: overrides.indexOf(hit) },
  };
}

/* ---------------------------------------------------------------- render */

/**
 * @param {object} stack   saved stack (see stack.schema.json)
 * @param {number} index   0-based slide index
 * @param {number} count   slides in the set
 * @param {object} [opts]  { width, height } design space, default 1320x2868
 * @returns {{style:object, cssText:string, tone:string, ink:string,
 *            provenance:object, surface:object, warnings:string[]}}
 */
export function render(stack, index = 0, count = 1, opts = {}) {
  const width = opts.width || DESIGN.width;
  const height = opts.height || DESIGN.height;
  const aspect = height / width;
  const { stack: s, provenance } = resolveStack(stack, index);
  const warnings = [];

  const layers = Array.isArray(s.layers) ? s.layers : [];
  if (!layers.length) warnings.push('stack has no paint layers; emitting transparent');

  const w = window_(s, index, count, aspect);

  // CSS paints the first background-image on top, so emit the stack reversed.
  const flat = [];
  for (let i = layers.length - 1; i >= 0; i--) flat.push(...emitLayer(layers[i], w));
  const tex = textureLayers(s.texture);
  flat.unshift(...tex); // texture is always the top layer

  const backgroundImage = flat.map((l) => l.image).join(', ') || 'none';
  const backgroundSize = flat.map((l) => l.size).join(', ') || 'auto';
  const backgroundPosition = flat.map((l) => l.position).join(', ') || '0% 0%';
  const backgroundRepeat = flat.map((l) => l.repeat).join(', ') || 'repeat';
  const blends = flat.map((l) => l.blend);
  const backgroundBlendMode = blends.every((b) => b === 'normal') ? 'normal' : blends.join(', ');

  const bottom = layers[0];
  const base = (bottom && baseOf(bottom)) || '#000000';

  const style = {
    backgroundColor: base,
    backgroundImage,
    backgroundSize,
    backgroundPosition,
    backgroundRepeat,
    backgroundBlendMode,
  };

  const cssText =
    `background-color: ${style.backgroundColor};\n` +
    `background-image: ${style.backgroundImage};\n` +
    `background-size: ${style.backgroundSize};\n` +
    `background-position: ${style.backgroundPosition};\n` +
    `background-repeat: ${style.backgroundRepeat};\n` +
    `background-blend-mode: ${style.backgroundBlendMode};`;

  // Tone from the topmost layer, since every layer type here is opaque.
  const L = layers.length ? representativeLum(layers[layers.length - 1]) : 0.5;
  const tone = L < 0.42 ? 'dark' : 'light';

  return {
    style,
    cssText,
    tone,
    ink: tone === 'dark' ? '#FFFFFF' : '#0B0C0E',
    provenance,
    surface: { span: w.span, aspect: w.aspect, x0: +w.x0.toFixed(4), y0: +w.y0.toFixed(4), t: +w.t.toFixed(4) },
    warnings,
  };
}

/** Every slide of a set, resolved. Convenience for precomputing a project. */
export function renderSet(stack, count, opts = {}) {
  const n = Math.max(1, Math.floor(count) || 1);
  const out = [];
  for (let i = 0; i < n; i++) out.push(render(stack, i, n, opts));
  return out;
}

/* -------------------------------------------------------------- validate */

export function validate(stack) {
  const errors = [];
  const warnings = [];
  const ok = (c, msg) => { if (!c) errors.push(msg); };

  if (!stack || typeof stack !== 'object') return { ok: false, errors: ['stack must be an object'], warnings };
  ok(Array.isArray(stack.layers), 'layers must be an array');
  const layers = Array.isArray(stack.layers) ? stack.layers : [];
  ok(layers.length > 0, 'layers must not be empty');

  let meshSeen = false;
  layers.forEach((l, i) => {
    const at = `layers[${i}]`;
    if (!l || typeof l !== 'object') return errors.push(`${at} must be an object`);
    switch (l.type) {
      case 'solid':
        ok(!!parseColor(l.color), `${at}.color is not a colour`);
        break;
      case 'linear':
        ok(Array.isArray(l.stops) && l.stops.length >= 2, `${at}.stops needs at least 2 stops`);
        (l.stops || []).forEach((s, j) => ok(!!parseColor(s.color), `${at}.stops[${j}].color is not a colour`));
        break;
      case 'radial':
        ok(typeof l.x === 'number' && typeof l.y === 'number', `${at} needs numeric x and y`);
        ok(typeof l.r === 'number' && l.r > 0, `${at}.r must be a positive number`);
        ok(!!parseColor(l.color) || Array.isArray(l.stops), `${at} needs a colour or stops`);
        if (l.base) ok(!!parseColor(l.base), `${at}.base is not a colour`);
        break;
      case 'mesh': {
        meshSeen = true;
        ok(!!parseColor(l.base), `${at}.base is not a colour`);
        const g = Array.isArray(l.glows) ? l.glows : [];
        ok(g.length >= 3 && g.length <= 5, `${at}.glows must hold 3 to 5 glows (got ${g.length})`);
        g.forEach((x, j) => {
          ok(typeof x.x === 'number' && typeof x.y === 'number', `${at}.glows[${j}] needs numeric x and y`);
          ok(typeof x.r === 'number' && x.r > 0, `${at}.glows[${j}].r must be a positive number`);
          ok(!!parseColor(x.color), `${at}.glows[${j}].color is not a colour`);
        });
        break;
      }
      default:
        errors.push(`${at}.type "${l.type}" is not one of solid, linear, radial, mesh`);
    }
  });

  if (stack.texture) {
    const t = stack.texture;
    ok(['noise', 'grain', 'grid'].includes(t.type), `texture.type "${t.type}" is not one of noise, grain, grid`);
    if (t.opacity !== undefined) ok(t.opacity > 0 && t.opacity <= 0.5, 'texture.opacity must be in (0, 0.5]');
  }

  if (meshSeen && !stack.texture) {
    warnings.push('mesh without a texture layer: soft radial glows can band at export size. Add a noise texture at 0.03 to 0.06 opacity.');
  }

  const overrides = stack.overrides;
  if (overrides !== undefined) {
    ok(Array.isArray(overrides), 'overrides must be an array');
    const seen = new Set();
    (overrides || []).forEach((o, i) => {
      ok(o && typeof o.slide === 'number' && o.slide >= 0, `overrides[${i}].slide must be a non-negative integer`);
      if (o && typeof o.slide === 'number') {
        ok(!seen.has(o.slide), `overrides[${i}].slide ${o.slide} is duplicated`);
        seen.add(o.slide);
      }
      if (o && o.layers !== undefined) ok(Array.isArray(o.layers) && o.layers.length > 0, `overrides[${i}].layers must be a non-empty array`);
      if (o && o.detach !== undefined) ok(typeof o.detach === 'boolean', `overrides[${i}].detach must be a boolean`);
    });
  }

  return { ok: errors.length === 0, errors, warnings };
}
