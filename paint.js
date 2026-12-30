/* paint.js - a small gouache-style painter on canvas. Every picture in the app goes through it. */
const TAU = Math.PI * 2;
function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash(s) { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; }
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
const al = (h, a) => { const c = rgb(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
const dark = (c, t = .35) => mix(c, '#2a1f45', t), lite = (c, t = .35) => mix(c, '#fff3d0', t);

/* path helpers */
const el = (x, y, rx, ry = rx, r = 0) => { const c = Math.cos(r) * rx, s = Math.sin(r) * rx, d = r * 180 / Math.PI; return `M${x - c},${y - s}A${rx},${ry} ${d} 1 1 ${x + c},${y + s}A${rx},${ry} ${d} 1 1 ${x - c},${y - s}Z`; };
const rr = (x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); return `M${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h - r}Q${x + w},${y + h} ${x + w - r},${y + h}H${x + r}Q${x},${y + h} ${x},${y + h - r}V${y + r}Q${x},${y} ${x + r},${y}Z`; };
const poly = (...p) => 'M' + p.map(q => q.join(',')).join('L') + 'Z';

let probe; const boxes = new Map();
function pathEl(d) {
  if (!probe) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden'); s.setAttribute('aria-hidden', 'true'); probe = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.append(probe); document.body.append(s); }
  if (!probe.isConnected) document.body.append(probe.parentNode);
  probe.setAttribute('d', d); return probe;
}
function bbox(d) { let b = boxes.get(d); if (!b) { const e = pathEl(d).getBBox(); b = { x: e.x, y: e.y, w: e.width, h: e.height }; if (boxes.size > 3000) boxes.clear(); if (b.w || b.h) boxes.set(d, b); } return b; }

/* a path as points, split where the pen lifts */
const traces = new Map();
function trace(d) { let t = traces.get(d); if (t) return t; const e = pathEl(d), L = e.getTotalLength(), st = Math.max(2.6, L / 260), runs = []; let run = []; for (let q = 0; q <= L; q += st) { const a = e.getPointAtLength(q), k = run[run.length - 1]; if (k && Math.hypot(a.x - k[0], a.y - k[1]) > st * 1.9) { runs.push(run); run = []; } run.push([a.x, a.y]); } if (run.length) runs.push(run); if (runs.length === 1 && /z\s*$/i.test(d)) { run.push(run[0].slice(), run[1]?.slice() || run[0].slice()); } else runs.forEach(r => { const a = r[0], b = r[r.length - 1]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 6) r.open = 1; else r.push(a.slice()); }); t = { runs, length: Math.round(L) }; if (traces.size > 1500) traces.clear(); traces.set(d, t); return t; }

let grainTile;
function grain() {
  if (grainTile) return grainTile;
  const c = document.createElement('canvas'); c.width = c.height = 220; const x = c.getContext('2d'), im = x.createImageData(220, 220), r = rng(7);
  for (let i = 0; i < im.data.length; i += 4) { const v = r(), k = v > .5; im.data[i] = im.data[i + 1] = im.data[i + 2] = k ? 255 : 30; im.data[i + 3] = Math.pow(Math.abs(v - .5) * 2, 3) * 42; }
  x.putImageData(im, 0, 0); return grainTile = c;
}

const INK2 = '#4a3032';
/* soft watercolour blooms, used over every wash */
let bloomTile;
function bloom() {
  if (bloomTile) return bloomTile; const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n), r = rng(77), O = [4, 8, 16, 32, 64].map(f => [f, Array.from({ length: f * f }, r)]), q = t => t * t * (3 - 2 * t);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let v = 0, w = .5, s = 0; for (const [f, g] of O) { const u = i * f / n, z = j * f / n, a = u | 0, b = z | 0, k = q(u - a), l = q(z - b), G = (a, b) => g[a % f + (b % f) * f]; v += w * ((G(a, b) * (1 - k) + G(a + 1, b) * k) * (1 - l) + (G(a, b + 1) * (1 - k) + G(a + 1, b + 1) * k) * l); s += w; w *= .66; } v = v / s - .5; const p = (i + j * n) * 4, up = v > 0; im.data[p] = up ? 255 : 110; im.data[p + 1] = up ? 252 : 70; im.data[p + 2] = up ? 242 : 110; im.data[p + 3] = Math.min(150, Math.abs(v) * (up ? 620 : 260) + r() * 16); }
  x.putImageData(im, 0, 0); return bloomTile = c;
}
/* a path as evenly spaced points; and as a polygon that always runs clockwise, so overlapping parts join instead of cancelling */
const fines = new Map(), polys = new Map(), asPath = d => typeof d === 'string' ? new Path2D(d) : polyOf(d);
function fine(d) { let t = fines.get(d); if (!t) { const e = pathEl(d), L = e.getTotalLength(), n = Math.max(6, Math.min(240, L / 2.4 | 0)); t = []; for (let i = 0; i <= n; i++) { const a = e.getPointAtLength(L * i / n); t.push([a.x, a.y]); } if (fines.size > 2500) fines.clear(); fines.set(d, t); } return t; }
function polyOf(d) { if (typeof d === 'string') { let q = polys.get(d); if (!q) { q = polyOf(fine(d)); if (polys.size > 1500) polys.clear(); polys.set(d, q); } return q; } let a = 0; for (let i = 0, j = d.length - 1; i < d.length; j = i++) a += (d[j][0] - d[i][0]) * (d[j][1] + d[i][1]); const p = new Path2D(), n = d.length; for (let i = 0; i < n; i++) { const q = d[a > 0 ? i : n - 1 - i]; i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]); } p.closePath(); return p; }
const ellP = (x, y, a, b = a, r = 0, n = 26) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU, u = Math.cos(t) * a, v = Math.sin(t) * b; return [x + u * Math.cos(r) - v * Math.sin(r), y + u * Math.sin(r) + v * Math.cos(r)]; });

class Painter {
  constructor(w, h, ox, oy, q, seed, light = '#fff1c9') {
    const c = this.c = document.createElement('canvas'); c.width = Math.ceil(w * q); c.height = Math.ceil(h * q);
    this.w = w; this.h = h; this.ox = ox; this.oy = oy; this.q = q; this.r = rng(seed); this.light = light; this.ink = 1;
    this.x = c.getContext('2d'); this.x.scale(q, q); this.x.translate(ox, oy); this.x.lineCap = this.x.lineJoin = 'round';
  }
  rand(a, b) { return a + (b - a) * this.r(); }
  jit(c, k = .1) { const t = this.r(); return t < .4 ? mix(c, this.light, this.r() * k * 1.5) : t < .8 ? mix(c, '#3a2a5c', this.r() * k) : mix(c, ['#e8705f', '#5aa9b8', '#f2c14e'][this.r() * 3 | 0], this.r() * k); }
  brush(x, y, len, wid, ang, col, a) { const c = this.x, dx = Math.cos(ang) * len / 2, dy = Math.sin(ang) * len / 2, b = this.rand(-.25, .25) * len; c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = wid; c.beginPath(); c.moveTo(x - dx, y - dy); c.quadraticCurveTo(x - dy / len * b, y + dx / len * b, x + dx, y + dy); c.stroke(); c.globalAlpha = 1; }
  /* one form in ink and watercolour: flat wash, soft shade low on the right, light high on the left, paper grain, thin brown pen */
  s(d, col, o = {}) {
    const c = this.x, p = new Path2D(d), b = bbox(d), m = Math.sqrt(Math.max(1, b.w * b.h)), mn = Math.min(b.w, b.h), sh = o.warm ? mix(col, '#c0604a', .55) : mix(col, '#5a3a6e', .5);
    c.save(); c.clip(p); c.fillStyle = col; c.fillRect(b.x - 2, b.y - 2, b.w + 4, b.h + 4);
    if (o.flat !== 1 && m > 8) {
      const k = o.warm ? .7 : 1; let g = c.createLinearGradient(b.x + b.w * .2, b.y, b.x + b.w * .8, b.y + b.h); g.addColorStop(0, al(lite(col, .45), .5)); g.addColorStop(.42, al(col, 0)); g.addColorStop(.62, al(sh, 0)); g.addColorStop(1, al(sh, .52 * k)); c.fillStyle = g; c.fillRect(b.x, b.y, b.w, b.h);
      if (mn > 26 && o.line !== 0) { c.strokeStyle = al(sh, .13); for (const w of [mn * .3, mn * .18, mn * .08]) { c.save(); c.translate(-w * .16, -w * .22); c.lineWidth = Math.min(34, w); c.stroke(p); c.restore(); } }
      if (m > 60) for (let i = 0; i < 4; i++) this.glow(b.x + this.r() * b.w, b.y + this.r() * b.h, m * this.rand(.25, .5), i % 2 ? '#fffaf0' : sh, this.rand(.06, .15));
    }
    this.paper(b, m > 330 ? .10 : m > 160 ? .2 : .34); c.restore();
    if (o.line !== 0) { if (m > 6) this.pen(d, o.warm ? '#5b332d' : INK2, Math.min(2.7, 1.15 + m * .013)); else { c.strokeStyle = al(INK2, .7); c.lineWidth = o.lw ?? 1.2; c.stroke(p); } }
    return this;
  }
  paper(b, a = .34) { const c = this.x; c.globalAlpha = a; c.fillStyle = c.createPattern(bloom(), 'repeat'); c.fillRect(b.x, b.y, b.w, b.h); c.globalAlpha = 1; }
  /* many overlapping parts become one inked, painted thing */
  obj(parts, col, o = {}) {
    const c = this.x, one = parts.length === 1, L = one ? [asPath(parts[0])] : parts.map(polyOf), w = o.w ?? 1.7; let u = L[0]; if (!one) { u = new Path2D(); for (const q of L) u.addPath(q); }
    if (w) { c.strokeStyle = o.ink || INK2; for (const [dx, dy, k] of [[0, 0, 1], [.5, .8, 1.02]]) { c.save(); c.translate(dx, dy); c.lineWidth = w * 2 * k; c.stroke(u); c.restore(); } }
    c.fillStyle = col; c.fill(u); if (!w && !o.sh && !o.fn) return this;
    c.save(); c.clip(u); for (const [d, cc, a, b] of o.sh || []) this.soft(asPath(d), cc, b || 0, a); if (o.fn) o.fn(c); if (o.gr !== 0) this.paper(o.box || { x: -260, y: -460, w: 520, h: 520 }, o.gr ?? .26); c.restore(); return this;
  }
  /* a soft-edged glaze, made with a shadow so it works in every browser */
  soft(q, col, blur, a = 1) { const c = this.x, m = c.getTransform(); c.save(); c.globalAlpha = a; if (!blur) { c.fillStyle = col; c.fill(q); } else { c.shadowColor = col; c.shadowBlur = blur * 2 * Math.hypot(m.a, m.b); c.shadowOffsetX = 9000; c.setTransform(m.a, m.b, m.c, m.d, m.e - 9000, m.f); c.fillStyle = '#000'; c.fill(q); } c.restore(); return this; }
  /* a free pen stroke, thick in the middle and fine at both ends */
  pn(d, w = 1.7, col = INK2, a = .95) { const c = this.x; c.fillStyle = al(col, a); for (const s of d.match(/M[^M]+/g)) { const T = fine(s), n = T.length - 1, A = [], B = []; if (n < 2) continue; for (let i = 0; i <= n; i++) { const t = i / n, u = T[Math.min(n, i + 1)], v = T[Math.max(0, i - 1)], l = Math.hypot(u[0] - v[0], u[1] - v[1]) || 1, k = w / 2 * (.22 + .95 * Math.pow(Math.sin(Math.PI * (t * .92 + .04)), .55)), x = (u[0] - v[0]) / l * k, y = (u[1] - v[1]) / l * k; A.push([T[i][0] - y, T[i][1] + x]); B.push([T[i][0] + y, T[i][1] - x]); } c.beginPath(); A.concat(B.reverse()).forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.fill(); } return this; }
  /* a pen line that swells and thins and wanders a hair off the edge */
  pen(d, col, w) {
    const P = trace(d), c = this.x, f = this.r() * 9; if (P.length < 3) return; c.fillStyle = al(col, .95);
    for (const run of P.runs) { const n = run.length; if (n < 2) continue; const L = [], R = []; for (let i = 0; i < n; i++) { const a = run[Math.max(0, i - 1)], z = run[Math.min(n - 1, i + 1)], dx = z[0] - a[0], dy = z[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, side = (nx * .55 + ny * .85), k = w * (.62 + .34 * Math.sin(i * .19 + f) * .6 + Math.abs(side) * .34) * (run.open ? Math.min(1, i / 4 + .25, (n - 1 - i) / 4 + .25) : 1) * .5, wob = Math.sin(i * .31 + f * 2) * .45; L.push([run[i][0] + nx * (k + wob), run[i][1] + ny * (k + wob)]); R.push([run[i][0] - nx * (k - wob), run[i][1] - ny * (k - wob)]); }
      c.beginPath(); L.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); for (let i = n - 1; i >= 0; i--) c.lineTo(R[i][0], R[i][1]); c.closePath(); c.fill(); }
  }
  tufts(d, col, len) { const e = pathEl(d), L = e.getTotalLength(), c = this.x, n = Math.min(320, L / 3.2); for (let i = 0; i < n; i++) { const t = i / n * L, a = e.getPointAtLength(t), z = e.getPointAtLength((t + 1) % L), ang = Math.atan2(z.y - a.y, z.x - a.x) - 1.57 + this.rand(-.7, .7), k = len * this.rand(.4, 1.15); c.strokeStyle = al(this.jit(this.r() < .4 ? dark(col, .2) : col, .15), .9); c.lineWidth = this.rand(1.4, 3); c.beginPath(); c.moveTo(a.x - Math.cos(ang) * 3, a.y - Math.sin(ang) * 3); c.lineTo(a.x + Math.cos(ang) * k, a.y + Math.sin(ang) * k); c.stroke(); } }
  /* a limb along a curve: ink edge, wash, a little shade underneath */
  limb(d, w, col, o = {}) { const dark = o.warm ? (q, t = .35) => mix(q, '#9a4436', t * .8) : (q, t = .35) => mix(q, '#2f2550', t), c = this.x, p = new Path2D(d), ink = this.ink && w > 7; c.strokeStyle = ink ? al(INK2, .95) : al(dark(col, .62), .5); c.lineWidth = w + (ink ? 3.2 : 2); c.stroke(p); c.strokeStyle = col; c.lineWidth = w; c.stroke(p); for (const [dx, dy, k, a] of [[.2, .16, .56, .16], [.29, .23, .34, .17]]) { c.save(); c.translate(w * dx, w * dy); c.strokeStyle = al(dark(col, .5), a); c.lineWidth = w * k; c.stroke(p); c.restore(); } c.save(); c.translate(-w * .17, -w * .13); c.strokeStyle = al(lite(col, .4), .3); c.lineWidth = w * .5; c.stroke(p); c.restore(); return this; }
  line(d, col, w = 2, a = 1) { const c = this.x; c.strokeStyle = al(col, a); c.lineWidth = w; c.stroke(new Path2D(d)); return this; }
  fill(d, col, a = 1) { const c = this.x; c.fillStyle = al(col, a); c.fill(new Path2D(d)); return this; }
  glow(x, y, r, col, a = .6) { const c = this.x, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, al(col, a)); g.addColorStop(.45, al(col, a * .35)); g.addColorStop(1, al(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); return this; }
  shadow(x, y, rx, ry, a = .38) { const c = this.x; c.save(); c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(25,18,50,${a})`); g.addColorStop(.6, `rgba(25,18,50,${a * .6})`); g.addColorStop(1, 'rgba(25,18,50,0)'); c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore(); return this; }
  dab(x, y, rx, ry, rot, col, a = 1) { const c = this.x; c.fillStyle = al(col, a); c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); }
  /* foliage: a scalloped mass in ink, lit from the left, with loose leaves over it */
  leaves(cx, cy, rx, ry, col, o = {}) {
    const P = [ellP(cx, cy, rx * .88, ry * .86)], n = Math.max(7, Math.min(15, Math.round((rx + ry) / 13))), sz = Math.max(3.2, Math.min(8, rx * .085)), D = mix(col, '#2f5a4e', .42), Lt = mix(col, '#f6ee9e', .42); for (let i = 0; i < n; i++) { const a = i / n * TAU + this.r() * .2, k = TAU / n * (rx + ry) / 2 * .62 * this.rand(.85, 1.15); P.push(ellP(cx + Math.cos(a) * rx * .84, cy + Math.sin(a) * ry * .82, k, k * .92, 0, 16)); }
    this.obj(P, col, { w: rx > 30 ? 1.3 : .8, ink: mix(col, '#2c3a34', .72), box: { x: cx - rx * 1.4, y: cy - ry * 1.4, w: rx * 2.8, h: ry * 2.8 }, sh: [[el(cx + rx * .22, cy + ry * .62, rx * .95, ry * .55), D, .72, Math.max(3, rx * .13)], [el(cx - rx * .25, cy - ry * .42, rx * .72, ry * .46), Lt, .85, Math.max(3, rx * .13)]] });
    const N = Math.min(120, (o.n ?? 200) * .42); for (let i = 0; i < N; i++) { const a = this.r() * TAU, t = Math.sqrt(this.r()) * .95, x = cx + Math.cos(a) * rx * t, y = cy + Math.sin(a) * ry * t, l = (y - cy) / ry + (x - cx) / rx * .3 + this.rand(-.3, .3); this.dab(x, y, sz * this.rand(.8, 1.3), sz * this.rand(.38, .55), this.r() * 3.1, l < -.2 ? Lt : l > .3 ? D : mix(col, l > 0 ? D : Lt, .35), .85); } return this;
  }
  /* a cloud: wet white paint with a blue pen edge along the top */
  cloud(x, y, w, col, sh, a = 1) { const h = w * .3, B = [[-.34, .04, .5], [-.16, -.26, .72], [.08, -.42, .84], [.28, -.12, .62], [.42, .08, .4], [-.46, .14, .34]].map(([p, q, r]) => [x + p * w + this.rand(-.03, .03) * w, y + q * h, r * h]), c = this.x, u = new Path2D(); for (const [i, j, r] of B) u.addPath(polyOf(ellP(i, j, r, r * .86, 0, 22))); u.addPath(polyOf(ellP(x, y + h * .16, w * .46, h * .34))); this.soft(u, col, w * .009, Math.min(1, a * 1.15)); c.save(); c.clip(u); for (const [i, j, r] of B.slice(0, 5)) this.soft(asPath(el(i + r * .2, y + h * .42, r * 1.1, r * .34)), sh, w * .035, a * .5); c.restore(); if (w > 90) { let d = ''; for (const [i, j, r] of [B[5], B[0], B[1], B[2], B[3], B[4]]) d += `M${i - r * .98},${j + r * .1}A${r * 1.02},${r * .9} 0 0 1 ${i + r * .55},${j - r * .74}`; this.pn(d, 1.5, mix(sh, '#4a6a86', .5), .42 * a); } return this; }
  tint(col, a) { const c = this.x; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = a; c.fillStyle = col; c.fillRect(0, 0, this.c.width, this.c.height); c.restore(); return this; }
  /* light from one side, shade on the other, and a thin bright edge */
  rim(col, a) { const c = this.x, W = this.c.width, H = this.c.height; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; let g = c.createLinearGradient(W * .85, 0, W * .15, H); g.addColorStop(0, al(col, a)); g.addColorStop(.4, al(col, 0)); g.addColorStop(.62, 'rgba(34,20,70,0)'); g.addColorStop(1, `rgba(90,50,100,${a * .45})`); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); return this; }
  at(x, y, s, r, f) { const c = this.x; c.save(); c.translate(x, y); c.rotate(r || 0); c.scale(s, Math.abs(s)); f(this); c.restore(); return this; }
}
