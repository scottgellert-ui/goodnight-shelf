/* kids.js - children in ink and watercolour, drawn on a jointed skeleton in three-quarter view, looking right.
   Hips are at 0,0; feet land at 156. Heads are drawn about their own centre. */
const Kids = (() => {
  let p, X; const lp = (a, b, t) => a + (b - a) * t, ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]), at = (x, y, s, r, f) => { X.save(); X.translate(x, y); X.rotate(r); Array.isArray(s) ? X.scale(...s) : X.scale(s, s); f(); X.restore(); };
  const shade = c => mix(c, '#5a3560', .42), skinSh = c => mix(c, '#b8503c', .38), deep = c => { const q = rgb(c); return q[0] + q[1] + q[2] < 440; };
  /* two bones as one smooth shape, with separate front and back outlines */
  function limb(P, F, B, o = {}) {
    const [a, b, c] = P, n = 30, Q = [], r = o.r ?? .2, J = (u, v, k) => [lp(u[0], v[0], k), lp(u[1], v[1], k)]; for (let i = 0; i <= n; i++) { const t = i / n * 2; Q.push(t < 1 - r ? J(a, b, t) : t > 1 + r ? J(b, c, t - 1) : (() => { const k = (t - 1 + r) / (2 * r); return J(J(J(a, b, 1 - r), b, k), J(b, J(b, c, r), k), k); })()); }
    const pr = (L, t) => { const u = t * (L.length - 1), i = Math.min(L.length - 2, u | 0), k = u - i; return lp(L[i], L[i + 1], k * k * (3 - 2 * k)); }, A = [], Z = []; for (let i = 0; i <= n; i++) { const u = Q[Math.min(n, i + 1)], v = Q[Math.max(0, i - 1)], l = Math.hypot(u[0] - v[0], u[1] - v[1]) || 1, x = (u[0] - v[0]) / l, y = (u[1] - v[1]) / l, f = pr(F, i / n), g = pr(B, i / n); A.push([Q[i][0] + y * f, Q[i][1] - x * f]); Z.push([Q[i][0] - y * g, Q[i][1] + x * g]); } return A.concat(Z.reverse());
  }
  const cut = (P, t) => { const [a, b, c] = P, k = t * 2, J = (u, v, s) => [lp(u[0], v[0], s), lp(u[1], v[1], s)]; return k <= 1 ? [a, J(a, b, k / 2), J(a, b, k)] : [a, b, J(b, c, k - 1)]; };
  const lock = (P, w) => { const [a, b, c, d] = P, A = [], B = []; for (let i = 0; i <= 16; i++) { const t = i / 16, s = 1 - t, q = j => s * s * s * a[j] + 3 * s * s * t * b[j] + 3 * s * t * t * c[j] + t * t * t * d[j], g = j => 3 * s * s * (b[j] - a[j]) + 6 * s * t * (c[j] - b[j]) + 3 * t * t * (d[j] - c[j]), x = g(0), y = g(1), l = Math.hypot(x, y) || 1, k = w * (1 - Math.pow(t, 2.1)) * (.8 + .35 * Math.sin(t * 2.6)); A.push([q(0) + y / l * k, q(1) - x / l * k]); B.push([q(0) - y / l * k, q(1) + x / l * k]); } return A.concat(B.reverse()); };
  const FL = [19, 17, 14.5, 14, 11.5, 9.2, 8.2], BL = [21, 19, 14.5, 12.5, 14.5, 11, 8.2];
  function shoe(P, flex, c, far, slip) {
    at(P[2][0], P[2][1], 1, ang(P[1], P[2]) - Math.PI / 2 + flex, () => {
      if (slip) { p.obj(['M-13,-4C-16,8 -18,18 -14,26L40,26C52,25 52,8 38,6C26,4 18,0 13,-6Z'], far ? shade(c) : c, { w: 1.6, sh: [['M-20,16H54V30H-20Z', shade(c), .5, 4]] }); p.pn('M12,-4C10,4 14,8 22,9', 1.2); return; }
      p.obj(['M-15,21C-19,21 -20,29 -15,30L42,30C52,30 54,22 49,19Z'], '#fbf3e4', { w: 1.6 });
      p.obj(['M-11,-7C-13,2 -18,12 -15,23L48,23C54,15 47,8 38,6C27,4 20,-1 13,-8Z'], far ? mix(c, '#5a3560', .2) : c, { w: 1.6, sh: [['M-18,14C0,20 30,18 52,16V28H-20Z', shade(c), .45, 3], ['M-14,-6L-3,-6L-6,22H-20Z', shade(c), .35, 3]], fn: x => { x.fillStyle = '#fbf3e4'; x.fill(new Path2D('M34,24C32,14 38,8 46,9C54,12 54,20 50,24Z')); } });
      p.pn('M34,22C32,15 36,9 42,7M12,-6C10,2 14,8 20,10', 1.3); p.pn('M13,-1L23,-1M18,4L28,3M24,8L33,6', 2.4, '#fffaf0'); p.pn('M13,-2L23,-2M18,3L28,2M24,7L33,5', .8);
    });
  }
  function leg(P, L, o) {
    const c = o.far ? mix(L.skin, '#a85a4a', .14) : L.skin, S = skinSh(L.skin);
    if (!o.long) {
      p.obj([limb(P, FL, BL)], c, { gr: .1, sh: [[limb(P, [-3, -4, -3, -4, -3, -3, -3], [26, 24, 20, 18, 20, 16, 14]), S, .5, 3.5]] }); at(P[1][0], P[1][1], 1, ang(P[0], P[2]) - Math.PI / 2, () => p.pn('M2,-7Q11,-3 9,5', 1.1, S, .8));
      const s = [lp(P[1][0], P[2][0], .6), lp(P[1][1], P[2][1], .6)]; p.obj([limb([s, [lp(s[0], P[2][0], .5), lp(s[1], P[2][1], .5)], P[2]], [12.2, 11, 9.6], [13.4, 11.5, 9.6])], '#fdf6ea', { w: 1.5 }); at(s[0], s[1], 1, ang(P[1], P[2]) - Math.PI / 2, () => p.obj(['M-13,-4Q0,1 12,-4L12.5,4Q0,9 -13.5,4Z'], o.band, { w: 1.3 }));
      shoe(P, o.flex || 0, o.shoe, o.far); if (o.shorts) { const q = cut(P, .42), k = o.shorts, w1 = o.far ? [29, 28, 26] : [27, 28, 27], w2 = [28, 28, 26]; p.obj([limb(q, w1, w2)], o.far ? mix(k, '#5a3560', .18) : k, { sh: [[limb(q, [-4, -4, -4], [36, 36, 36]), shade(k), .42, 4]] }); at(q[2][0], q[2][1], 1, ang(q[1], q[2]), () => p.pn('M-7,-26Q-3,0 -7,26', 1.2)); }
    } else {
      shoe(P, o.flex || 0, o.shoe, o.far, o.slip); const q = cut(P, .95), k = o.trs, f = [25, 24, 21, 18, 18]; p.obj([limb(q, f, f)], o.far ? mix(k, '#5a3560', .18) : k, { sh: [[limb(q, [-4, -4, -4, -4, -4], [34, 32, 28, 26, 26]), shade(k), .45, 4]] }); at(q[2][0], q[2][1], 1, ang(q[1], q[2]), () => p.pn('M-8,-17Q-4,0 -8,17', 1.3)); at(P[1][0], P[1][1], 1, ang(P[0], P[1]), () => p.pn('M-8,8Q0,12 6,18M-3,2Q6,6 12,12', 1.2)); if (o.stars && !o.far) for (const t of [.25, .5, .75]) { const z = t < .5 ? [lp(P[0][0], P[1][0], t * 2), lp(P[0][1], P[1][1], t * 2)] : [lp(P[1][0], P[2][0], t * 2 - 1), lp(P[1][1], P[2][1], t * 2 - 1)]; star(p, z[0] + (t === .5 ? 7 : -5), z[1], 6, '#ffeeb0'); }
    }
  }
  function hand(x, y, a, kind, m, c) {
    const S = skinSh(c); at(x, y, [1, m], a, () => {
      const fg = (x0, y0, an, l, w) => { const u = Math.cos(an), v = Math.sin(an); return limb([[x0, y0], [x0 + u * l * .5, y0 + v * l * .5], [x0 + u * l, y0 + v * l]], [w, w, w * .95, w * .72, w * .2], [w, w, w * .95, w * .72, w * .2]); };
      if (kind === 'open') { p.obj(['M-5,-7C4,-11 16,-13 22,-10C27,-4 27,6 22,11C14,13 4,11 -5,7Z', fg(20, -8, -.42, 17, 3.9), fg(22, -3, -.13, 20, 4.1), fg(22, 3, .12, 18.5, 4), fg(19, 8, .4, 14, 3.6), fg(6, -8, -1.12, 16, 4.2)], c, { w: 1.5, gr: 0, sh: [['M-5,4C8,10 18,10 26,6V16H-6Z', S, .42, 2.5]] }); p.pn('M8,-3Q14,0 13,7', .9, S, .8); }
      else if (kind === 'rest') { p.obj(['M-5,-7C4,-11 14,-11 20,-8C32,-6 38,-2 37,3C34,10 14,13 -5,7Z', fg(8, -8, -.5, 15, 4.2)], c, { w: 1.5, gr: 0, sh: [['M-5,4C8,10 24,10 36,4V16H-6Z', S, .42, 2.5]] }); p.pn('M22,-2L34,-1M21,3L33,4', .9, S, .8); }
      else { p.obj(['M-5,-7C2,-12 14,-13 20,-9C26,-6 27,4 23,9C16,14 4,12 -5,7Z', ...(kind === 'point' ? [fg(17, -5, -.05, 26, 4.2)] : [])], c, { w: 1.5, gr: 0, sh: [['M-5,4C8,10 18,10 28,4V16H-6Z', S, .45, 2.5]] }); p.pn(kind === 'point' ? 'M25,1Q17,0 13,3M23,6Q17,5 14,7' : 'M23,-5Q15,-5 12,-2M25,0Q17,0 13,3M23,6Q17,5 14,7', 1.1); }
    });
  }
  function arm(P, L, o) {
    const c = o.far ? mix(L.skin, '#a85a4a', .12) : L.skin, S = skinSh(L.skin), m = o.far ? 1 : -1, sc = o.far ? mix(o.c, '#5a3560', .14) : o.c, sl = o.long ? .82 : .42; hand(P[2][0], P[2][1], ang(P[1], P[2]) + (o.ha || 0), o.hand || 'open', o.fl || m, c);
    p.obj([limb(P, [13, 11.5, 9.5, 9, 7.6], [13, 11.5, 10, 9.5, 7.6])], c, { gr: .1, sh: [[limb(P, m < 0 ? [20, 18, 17, 15, 14] : [-1, -1, -1, -1, -1], m < 0 ? [-1, -1, -1, -1, -1] : [20, 18, 17, 15, 14]), S, .45, 3]] });
    const q = cut(P, sl), w = sl > .6 ? [17, 16.5, 14.5, 14, 13.5] : [17.5, 18, 18.5]; p.obj([limb(q, w, w), ellP(P[0][0], P[0][1], 17)], sc, { sh: [[limb(q, m < 0 ? [26, 26, 26] : [-2, -2, -2], m < 0 ? [-2, -2, -2] : [26, 26, 26]), shade(o.c), .42, 3.5]] });
    if (!o.far) { p.soft(asPath(el(P[0][0] + 13, P[0][1] + 1, 8, 11)), sc, 2.2, .95); p.pn(`M${P[0][0] + 4},${P[0][1] + 19}q5,-8 2,-16`, 1.2); } const e = q[2]; at(e[0], e[1], 1, ang(q[1], q[2]), () => { const k = w[w.length - 1]; p.pn(`M-5,${-k}Q-2,0 -5,${k}`, 1.2); }); if (sl > .6) at(P[1][0], P[1][1], 1, ang(P[0], P[1]), () => p.pn('M-6,-2Q1,3 3,10M-1,-6Q6,-1 9,5', 1.2));
  }
  /* ---- heads ---- */
  const FACE = 'M-60,-34C-68,8 -52,50 -14,70C4,80 30,82 46,70C66,56 77,38 78,20C83,12 81,2 77,-6C80,-46 52,-88 0,-88C-36,-88 -56,-66 -60,-34Z';
  function eyeO(x, y, w, h, iris = ['#3a2320', '#6d4226', '#c98a4c']) {
    const d = `M${x - w},${y}C${x - w * .9},${y - h * 1.15} ${x + w * .8},${y - h * 1.2} ${x + w},${y - h * .1}C${x + w * .9},${y + h * .95} ${x - w * .7},${y + h} ${x - w},${y}Z`, q = new Path2D(d), ix = x + w * .16; X.fillStyle = '#fffefa'; X.fill(q); X.save(); X.clip(q); const g = X.createLinearGradient(0, y - h, 0, y + h); iris.forEach((c, i) => g.addColorStop(i / 2, c)); X.fillStyle = g; X.fill(new Path2D(el(ix, y - 1, w * .66, h * .9))); X.fillStyle = '#2c1a1c'; X.fill(new Path2D(el(ix, y - 1, w * .33, h * .46))); X.fillStyle = 'rgba(90,50,70,.25)'; X.fillRect(x - w, y - h * 1.2, w * 2, h * .5); X.restore();
    X.fillStyle = '#fff'; X.fill(new Path2D(el(ix - w * .26, y - h * .42, w * .24, h * .24))); X.fill(new Path2D(el(ix + w * .28, y + h * .32, w * .11, h * .11))); p.pn(`M${x - w - 2},${y + 1}C${x - w * .8},${y - h * 1.2} ${x + w * .8},${y - h * 1.28} ${x + w + 2.5},${y - h * .1}`, 3.4, '#33202a'); p.pn(`M${x - w * .5},${y + h * .82}Q${x},${y + h * 1.02} ${x + w * .6},${y + h * .7}`, 1, '#8a5a50', .7);
  }
  const shut = 'M-22,8Q-5,22 12,7M39,7Q50,19 63,6', arcs = 'M-22,12Q-6,-10 12,11M38,10Q50,-8 64,8';
  function smile(kind) {
    if (kind === 'line') { p.pn('M14,46Q30,58 48,43', 2.4, '#8a3a3e'); return; } if (kind === 'small') { p.pn('M22,48Q31,54 40,46', 2.2, '#8a3a3e'); return; } if (kind === 'sad') { p.pn('M18,55Q31,43 44,52', 2.4, '#8a3a3e'); return; }
    const m = kind === 'o' ? el(31, 53, 9, 12) : kind === 'big' ? 'M8,42C20,48 38,48 52,40C54,60 44,68 31,68C17,68 8,58 8,42Z' : 'M12,43C22,48 38,48 50,41C50,56 42,62 31,62C20,62 12,54 12,43Z', q = new Path2D(m); X.fillStyle = '#93353f'; X.fill(q); X.save(); X.clip(q); X.fillStyle = '#f0827f'; X.fill(new Path2D(el(31, kind === 'big' ? 70 : 66, 15, 12))); if (kind !== 'o') { X.fillStyle = '#fffdf6'; X.fill(new Path2D('M4,38H56V45C40,51 20,51 8,47Z')); } X.restore(); p.pn(m, 1.8);
  }
  function face(L, mood, o) {
    const S = skinSh(L.skin), dkS = deep(L.skin), bc = o.brow || (dkS ? '#2b181c' : mix(L.hair, '#3a2426', .25)); X.save(); X.clip(new Path2D(FACE)); for (const [x, y, r] of [[-18, 34, 20], [66, 34, 13]]) p.glow(x, y, r, dkS ? '#d8604e' : '#f07864', dkS ? .42 : .55); X.restore(); if (!dkS) p.pn('M-24,37l5,-8M-17,38l5,-8M-10,38l5,-8', 1.1, '#d9705c', .7);
    if (mood === 'laugh') p.pn(arcs, 2.8, '#33202a'); else if (mood === 'sleepy' || mood === 'asleep') { p.pn(shut, 2.8, '#33202a'); p.pn('M-18,14l-4,4M60,12l4,4', 1.5, '#33202a'); } else { const k = mood === 'wow' ? 1.12 : 1; eyeO(-3, 8, 12.5 * k, 16 * k, L.iris); eyeO(51, 7, 10 * k, 15 * k, L.iris); }
    p.pn(mood === 'worried' ? 'M-20,-18Q-6,-30 10,-32M44,-32Q56,-29 66,-18' : mood === 'wow' ? 'M-20,-27Q-6,-40 11,-31M42,-32Q54,-40 65,-29' : mood === 'asleep' || mood === 'sleepy' ? 'M-18,-14Q-5,-22 9,-17M42,-18Q53,-22 62,-15' : 'M-20,-20Q-6,-32 12,-23M42,-24Q54,-32 65,-22', 2.4, bc); p.pn('M37,21Q47,26 39,31', 1.6, S);
    smile({ laugh: 'big', wow: 'o', worried: 'sad', sleepy: 'line', asleep: 'small' }[mood] || (o.v ? 'line' : 'open'));
    if (o.v === 2 && !dkS) for (const [a, b] of [[-24, 24], [-17, 28], [-12, 22], [64, 24], [68, 29]]) { X.fillStyle = 'rgba(196,112,80,.7)'; X.fill(new Path2D(el(a, b, 1.3))); } if (o.old) p.pn('M-30,20l-7,4M-30,14l-8,1M-2,42Q-8,50 -4,58', 1.2, S, .8);
  }
  const J = (P, H, o = {}) => p.obj(P, H, { w: o.w ?? 1.3, sh: o.sh });
  /* what hangs behind the head */
  function hairBack(L, wind) {
    const H = L.hair, D = shade(H), H2 = lite(H, .16), st = L.st;
    if (st === 'long') { for (let i = 0; i < 9; i++) J([lock(wind ? [[-26, -30 + i * 7], [-74, -42 + i * 10], [-112, -30 + i * 12 + Math.sin(i * 2) * 8], [-158 + Math.abs(i - 4) * 7, -10 + i * 13]] : [[-34 + i * 3, -40 + i * 6], [-84 + i * 9, -8 + i * 6], [-92 + i * 11, 50 + i * 4], [-88 + i * 15, 104 + Math.sin(i * 2) * 9]], 15)], i % 3 === 1 ? H2 : H); }
    if (st === 'pigtails') { for (const [x, y, s] of [[-66, -30, -1], [82, -34, 1]]) for (let i = 0; i < 4; i++) J([lock([[x, y + i * 3], [x + s * 34, y - 16 + i * 8], [x + s * 40, y + 28 + i * 8], [x + s * (24 - i * 9), y + 62 + (i % 2) * 8]], 13)], i % 2 ? H2 : H); }
    if (st === 'braids') for (const [x, s] of [[-62, -1], [74, 1]]) { for (let i = 0; i < 6; i++) J([ellP(x + s * (4 + Math.sin(i) * 3), 16 + i * 18, 15 - i * .9, 12.5, s * .5)], i % 2 ? H2 : H); J([ellP(x + s * 3, 121, 8, 7)], L.c); J([`M${x + s * 3 - 6},126Q${x + s * 3 - 11},140 ${x + s * 3},148Q${x + s * 3 + 11},140 ${x + s * 3 + 6},126Z`], H); }
    if (st === 'bun') { J([ellP(-8, -112, 32, 29)], H, { sh: [[el(4, -98, 28, 18), D, .5, 5]] }); p.pn('M-30,-118Q-8,-136 14,-118M-26,-104Q-6,-122 16,-104', 1.2, D); }
    if (st === 'afro') { const P = [ellP(2, -34, 96, 86)]; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; P.push(ellP(2 + Math.cos(a) * 92, -34 + Math.sin(a) * 82, 20, 19)); } J(P, H, { sh: [[el(20, 10, 90, 50), D, .55, 10], [el(-30, -76, 50, 30), H2, .7, 10]] }); }
    if (st === 'curly') { const P = []; for (let i = 0; i < 12; i++) { const a = Math.PI * (.82 + i / 11 * 1.2); P.push(ellP(-4 + Math.cos(a) * 68, -22 + Math.sin(a) * 66, 27, 25)); } J(P, H, { sh: [[el(-40, 20, 60, 40), D, .5, 8]] }); }
    if (['short', 'spiky', 'long', 'bob', 'pigtails', 'bun', 'braids'].includes(st)) J([ellP(-20, -24, 60, 64), ...(st === 'short' || st === 'spiky' ? [lock([[-60, -40], [-86, -30], [-88, 4], [-72, 22]], 20), lock([[-50, 0], [-70, 14], [-64, 36], [-46, 48]], 20)] : st === 'bob' ? ['M-74,-30C-96,10 -92,48 -78,66C-60,74 -36,70 -24,62L-20,-30Z', 'M60,-30H78C92,8 92,40 82,58C72,62 62,58 58,52Z'] : [])], H, { w: 1.6, sh: [['M-104,-6H-26V74H-104Z', D, .45, 9]] });
    if (st === 'scarf') J(['M-66,-46C-92,0 -84,64 -56,92C-10,112 50,104 74,76C92,50 92,0 78,-40Z'], L.c, { w: 1.6, sh: [['M-90,30H90V110H-90Z', shade(L.c), .45, 9]] });
  }
  function hairFront(L, hat) {
    const H = L.hair, D = shade(H), H2 = lite(H, .16), st = L.st, ln = mix(H, '#3a2030', .55), cap = 'M-66,-6C-82,-58 -54,-107 2,-107C57,-107 89,-67 80,-24C64,-54 38,-64 4,-63C-34,-64 -56,-42 -66,-6Z', capSh = [['M-80,-40C-40,-68 40,-72 84,-44V-6H-80Z', D, .42, 8]], comb = d => { for (const q of d) p.pn(q, 1.1, ln, .75); };
    if (st === 'scarf') { p.obj(['M-66,-30C-78,-88 -40,-112 4,-111C54,-110 90,-72 84,-20C86,20 78,60 52,84C70,56 80,20 74,-12C66,-48 40,-68 6,-67C-30,-68 -50,-44 -52,-10C-54,30 -40,64 -14,82C-46,72 -66,30 -66,-30Z'], L.c, { w: 1.7, sh: [['M-80,-50C-40,-76 40,-80 90,-50V-20H-80Z', shade(L.c), .32, 8]] }); p.pn('M-58,-54C-40,-90 0,-100 40,-92M-60,-30C-52,-66 -26,-84 0,-86M78,-30C74,-60 60,-78 44,-86', 1.3, shade(L.c), .8); return; }
    if (st === 'afro') { const P = []; for (let i = 0; i < 9; i++) P.push(ellP(-58 + i * 16.5, -66 - Math.sin(i / 8 * 3.14) * 16, 17, 15)); p.obj(P, H, { w: 0 }); for (let i = 0; i < 26; i++) { const a = p.r() * TAU, k = Math.sqrt(p.r()); p.pn(`M${2 + Math.cos(a) * 80 * k - 5},${-78 + Math.sin(a) * 34 * k}q3,-7 9,-2q2,5 -4,6`, 1, H2, .8); } comb(['M-60,-52q6,8 13,2q6,8 14,1q6,8 15,1q7,8 15,1q6,8 15,1q6,7 14,-1q6,6 12,-2']); return; }
    if (st === 'curly') { const Q = [[-60, -34, 19], [-56, -62, 20], [-36, -84, 21], [-10, -96, 22], [18, -98, 22], [46, -88, 21], [68, -66, 20], [76, -40, 17], [-40, -52, 17], [-18, -66, 18], [8, -70, 18], [34, -68, 18], [58, -54, 16]]; for (const [a, b, r] of Q) { J([ellP(a, b, r, r * .94)], a % 4 ? H : H2, { w: 1.2, sh: [[el(a + 4, b + 7, r * .8, r * .5), D, .45, 3]] }); p.pn(`M${a - r * .5},${b + 2}q${r * .1},${-r * .7} ${r * .6},${-r * .5}q${r * .5},${r * .3} ${r * .05},${r * .7}`, 1.1, ln, .7); } return; }
    if (st === 'short' || st === 'spiky') {
      p.obj([cap], H, { w: 1.7, sh: capSh }); const T = st === 'spiky' ? [[[-40, -84], [-74, -88], [-92, -82], [-112, -92], 15], [[-28, -96], [-60, -112], [-72, -116], [-86, -136], 15], [[-8, -102], [-24, -128], [-36, -134], [-44, -156], 14], [[12, -102], [10, -128], [6, -140], [10, -162], 14], [[30, -98], [38, -122], [42, -130], [58, -146], 13], [[50, -88], [68, -104], [78, -106], [96, -116], 12]] : [[[-30, -92], [-66, -92], [-88, -74], [-100, -86], 12], [[-20, -100], [-54, -110], [-66, -108], [-82, -120], 11], [[-4, -102], [-20, -118], [-32, -118], [-44, -130], 10], [[14, -102], [16, -116], [12, -120], [20, -132], 9]];
      const F = [[[-40, -86], [-70, -66], [-78, -40], [-72, -6], 17], [[-24, -92], [-56, -70], [-58, -44], [-44, -22], 17], [[-8, -94], [-32, -72], [-30, -50], [-14, -30], 17], [[8, -94], [-4, -74], [4, -52], [20, -34], 17], [[22, -92], [24, -72], [34, -52], [46, -36], 16], [[34, -88], [56, -76], [66, -56], [76, -30], 15]]; (hat ? F : T.concat(F)).forEach(([a, b, c, d, w], i) => J([lock([a, b, c, d], w)], i % 3 === 1 ? H2 : H, { w: 1.2 })); comb(['M-26,-92C-52,-76 -62,-54 -60,-34', 'M-8,-96C-28,-78 -34,-60 -28,-46', 'M10,-96C4,-80 6,-64 14,-52', 'M26,-92C32,-78 38,-64 44,-54']);
    } else if (st === 'bun' || st === 'braids') { p.obj(['M-66,-4C-82,-58 -54,-107 2,-107C57,-107 89,-67 80,-22C74,-44 58,-64 24,-74C-14,-70 -50,-44 -66,-4Z'], H, { w: 1.7, sh: capSh }); comb(['M24,-74C10,-90 -20,-96 -44,-84', 'M22,-74C-10,-82 -44,-68 -62,-38', 'M26,-74C40,-88 56,-86 66,-74', 'M28,-73C50,-74 70,-58 78,-38', 'M20,-76C-4,-90 -36,-84 -58,-58']); for (const q of [[[-6, -76], [-30, -66], [-44, -44], [-50, -26], 7], [[52, -66], [64, -58], [70, -44], [72, -28], 6]]) J([lock(q.slice(0, 4), q[4])], H2, { w: 1 }); }
    else { p.obj(['M-66,-8C-78,-60 -50,-104 2,-106C56,-106 88,-66 80,-22C66,-52 40,-66 4,-66C-34,-66 -56,-44 -66,-8Z'], H, { w: 1.7, sh: capSh }); for (const [a, b, c, d, w] of [[[-6, -92], [-40, -84], [-62, -54], [-66, -14], 17], [[-4, -94], [-30, -80], [-46, -56], [-46, -26], 17], [[0, -94], [-10, -78], [-24, -56], [-20, -34], 16], [[6, -94], [12, -76], [8, -56], [14, -38], 16], [[10, -93], [38, -82], [42, -58], [46, -40], 16], [[12, -92], [58, -84], [74, -56], [74, -28], 16]]) J([lock([a, b, c, d], w)], H, { w: 1.2 }); comb(['M-10,-98C-40,-88 -60,-62 -64,-34', 'M-4,-98C-24,-86 -38,-64 -42,-44', 'M4,-98C-2,-84 -12,-68 -16,-52', 'M10,-98C20,-84 22,-66 26,-54', 'M14,-97C42,-88 56,-66 62,-48']); }
    if (!hat) p.pn('M-44,-86C-22,-97 20,-99 46,-82', 6, lite(H, .55), .3); if (st === 'pigtails') { J([ellP(-64, -28, 9, 8)], L.c); J([ellP(82, -32, 7, 8)], L.c); }
  }
  const bow = (x, y, s, r, c) => at(x, y, s, r, () => { p.obj(['M0,0C-14,-20 -34,-18 -30,-2C-34,14 -14,14 0,0Z'], c, { w: 1.5, sh: [['M-30,2H30V20H-30Z', shade(c), .4, 3]] }); p.obj(['M0,0C14,-20 34,-18 30,-2C34,14 14,14 0,0Z'], c, { w: 1.5, sh: [['M-30,2H30V20H-30Z', shade(c), .4, 3]] }); p.obj([ellP(0, -1, 6, 7)], c, { w: 1.3 }); p.pn('M-8,-3l-12,-5M-8,2l-11,3M8,-3l12,-5M8,2l11,3', 1); });
  function specs() { p.fill(el(-1, 9, 21, 20), '#ffffff', .22); p.fill(el(53, 8, 17, 19), '#ffffff', .22); p.line(el(-1, 9, 21, 20), '#8a3f34', 3.4); p.line(el(53, 8, 17, 19), '#8a3f34', 3.4); p.line('M20,6Q28,1 36,6M-22,6L-58,2', '#8a3f34', 3); }
  function head(L, mood, o = {}) { /* everything about 0,0 */
    const S = skinSh(L.skin), hat = L.hat && L.x !== 'crown' ? L.hat : ''; if (!o.noback) hairBack(L, o.wind);
    p.obj([FACE], L.skin, { gr: .1, sh: [['M-64,-60C-40,-26 20,-34 84,-30V-92H-70Z', S, .5, 6], ['M-60,30C-30,66 20,72 60,56L50,92H-60Z', S, .36, 8]] });
    if (o.beard) { p.obj(['M-60,2C-64,50 -34,92 26,94C62,92 82,56 78,18C70,36 58,38 46,34C38,30 26,32 16,36C-10,44 -40,34 -60,2Z'], L.hair, { w: 1.6, sh: [['M-60,50C-20,90 50,90 80,50V100H-60Z', shade(L.hair), .45, 7]] }); p.pn('M-44,40Q-34,60 -20,70M-20,52Q-8,72 6,78M20,60Q24,76 30,82M54,52Q56,66 50,76', 1.2, mix(L.hair, '#3a2030', .5), .7); }
    if (hat === 'hero') p.obj(['M-56,-10C-40,-30 0,-26 24,-10C38,-22 64,-24 78,-10C80,16 66,26 48,24C36,22 32,14 26,14C18,14 12,26 -8,27C-34,27 -54,14 -56,-10Z'], '#dd5a4c', { w: 1.5 });
    face(L, mood, { ...o, brow: o.old || o.beard ? mix(L.hair, '#3a2426', .15) : 0 }); if (o.beard) smile('open');
    if (L.st !== 'scarf') { p.obj(['M-62,2C-76,-8 -86,8 -77,21C-70,31 -57,29 -55,18Z'], L.skin, { w: 1.5, sh: [['M-84,14H-50V34H-84Z', S, .45, 3]] }); p.pn('M-73,6Q-64,6 -65,17', 1.1, S); }
    hairFront(L, hat); if (L.x === 'glasses') specs(); if (L.x === 'bow' && !hat) bow(-46, -66, 1, -.5, L.c === OUTC[0] ? OUTC[3] : '#ee8a6a');
    if (L.x === 'crown' || hat) at(5, 268, 1.17, .02, () => { if (L.x === 'crown') extraTop(p, 'crown', L.c); else costume(p, hat); });
  }
  /* ---- clothes and poses ---- */
  const POSE = {
    stand: { n: [[8, 4], [15, 66], [10, 128]], f: [[-8, 4], [-10, 66], [-22, 126]], a: [[2, -98], [-18, -54], [-12, -10]], b: [[42, -98], [58, -56], [58, -14]], ah: 'rest', bh: 'rest' },
    wave: { n: [[8, 4], [15, 66], [10, 128]], f: [[-8, 4], [-10, 66], [-24, 126]], a: [[2, -98], [-22, -56], [-4, -18]], b: [[42, -98], [96, -92], [134, -138]], ah: 'rest' },
    cheer: { n: [[8, 4], [26, 64], [16, 126]], f: [[-8, 4], [-24, 64], [-36, 124]], a: [[2, -98], [-44, -112], [-74, -158]], b: [[42, -98], [94, -108], [130, -150]], tilt: -.12, hop: 1 },
    point: { n: [[8, 4], [24, 64], [22, 128]], f: [[-8, 4], [-16, 66], [-36, 124]], a: [[2, -98], [-26, -58], [-8, -18]], b: [[42, -98], [90, -98], [138, -112]], ah: 'rest', bh: 'point' },
    walk: { n: [[8, 6], [44, 60], [46, 128]], f: [[-8, 6], [-20, 68], [-66, 108]], a: [[4, -98], [-32, -62], [-60, -36]], b: [[42, -96], [82, -64], [108, -92]], ah: 'open', bh: 'fist', lean: .05, ff: .1 },
    sit: { n: [[8, 0], [66, -28], [112, 0]], f: [[-2, 0], [44, -36], [90, 0]], a: [[2, -98], [-26, -56], [-34, -8]], b: [[42, -98], [66, -62], [62, -38]], ah: 'rest', bh: 'rest', drop: 126, nf: .55, ff: .55 },
    float: { n: [[8, 4], [66, 14], [116, 58]], f: [[-4, 2], [-52, 32], [-112, 16]], a: [[2, -98], [-44, -110], [-84, -142]], b: [[42, -98], [84, -112], [116, -150]], wind: 1, nf: -.35, ff: .25 },
    hug: { n: [[8, 4], [15, 66], [10, 128]], f: [[-8, 4], [-10, 66], [-22, 126]], a: [[2, -98], [22, -54], [66, -66]], b: [[42, -98], [72, -66], [100, -84]], ah: 'rest', bh: 'rest', tilt: .10 }
  };
  const SHIRT = 'M6,-120C-10,-114 -20,-92 -26,-56C-32,-28 -36,-12 -36,0C-14,12 20,12 40,2C48,-34 56,-76 54,-110C42,-124 22,-126 6,-120Z';
  function clothes(L, pose, sit) {
    const c = L.c, D = shade(c), k = L.out, body = k === 'overalls' ? '#fdf0d8' : c, E = shade(body);
    if (k === 'dress') {
      const d = sit ? 'M4,-116C-10,-112 -14,-88 -18,-58C-34,-34 -48,-8 -46,20C-20,32 20,30 40,18C70,14 92,0 88,-26C80,-46 56,-48 42,-58C46,-80 48,-98 44,-112C32,-120 16,-120 4,-116Z' : 'M4,-116C-10,-112 -14,-88 -18,-58C-28,-30 -48,0 -60,30C-46,48 -34,38 -22,46C-6,56 6,42 20,48C38,54 54,46 74,34C62,2 48,-30 42,-58C46,-80 48,-98 44,-112C32,-120 16,-120 4,-116Z';
      if (!sit) p.obj(['M-56,36C-44,56 -30,48 -18,54C0,62 18,50 32,54C50,58 62,50 70,38L40,-10H-30Z'], '#fffaf0', { w: 1.4 });
      p.obj([d], c, { sh: [['M-18,-60C-30,-26 -48,0 -62,30L-30,44C-22,4 -10,-30 -6,-60Z', D, .45, 5], ['M22,-52C18,-20 14,10 16,48C24,50 32,50 36,48C34,4 32,-26 30,-54Z', D, .36, 4], ['M50,-34C56,-10 58,10 62,44L84,34C70,0 58,-20 48,-40Z', D, .34, 4], ['M-4,-120H50V-100C30,-88 10,-90 -6,-98Z', D, .42, 5]], fn: x => { x.fillStyle = lite(c, .85); for (let i = 0; i < 42; i++) { const a = -66 + (i % 7) * 24 + (i / 7 | 0) % 2 * 12, b = -100 + (i / 7 | 0) * 28; for (let j = 0; j < 5; j++) { x.beginPath(); x.arc(a + Math.cos(j * 1.257) * 2.7, b + Math.sin(j * 1.257) * 2.7, 1.9, 0, TAU); x.fill(); } } } });
      if (!sit) p.pn('M-14,-56C-18,-26 -28,4 -34,26M20,-54C16,-26 12,0 14,30M42,-52C46,-28 52,-2 58,22M4,-52C2,-36 -2,-22 -8,-4M32,-52C34,-36 38,-20 38,-4', 1.3); p.obj(['M-19,-64C0,-56 24,-56 43,-63L42,-51C22,-45 2,-46 -19,-52Z'], mix(c, '#f2b84f', 1) === c ? '#ee8a6a' : L.c === OUTC[1] ? '#5fa8a0' : '#f2b84f', { w: 1.4 });
    } else {
      p.obj([SHIRT], body, { sh: [['M-40,4C-34,-40 -20,-90 -6,-116L-30,-120L-50,4Z', E, .38, 7], ['M-34,-10C-10,4 20,4 44,-8V14H-38Z', E, .34, 5], ['M0,-126H58V-104C40,-92 16,-94 0,-104Z', E, .4, 5]], fn: x => { if (k === 'tee') { x.fillStyle = lite(c, .88); for (const y of [-86, -54, -22]) x.fill(new Path2D(`M-50,${y + 2}Q4,${y + 16} 70,${y - 6}V${y + 5}Q4,${y + 27} -50,${y + 13}Z`)); } if (k === 'pyjamas') for (let i = 0; i < 16; i++) star(p, -32 + (i % 4) * 25 + (i / 4 | 0) % 2 * 11, -100 + (i / 4 | 0) * 29, 6.5, '#ffeeb0'); } });
      p.pn('M-34,-9Q4,6 42,-7', 1.2); p.pn('M-22,-40C-14,-32 -6,-30 2,-32M46,-44C40,-36 34,-34 28,-34', 1.2);
      if (k === 'overalls') { p.obj(['M-34,-46C-32,-22 -36,-6 -36,6C-14,18 20,18 40,8C46,-12 50,-34 52,-52C24,-42 -8,-42 -34,-46Z'], c, { sh: [['M-40,-8C-10,6 20,6 46,-6V20H-40Z', D, .42, 5]] }); p.obj(['M0,-92C14,-88 30,-88 44,-92L48,-46C26,-40 8,-42 -6,-46Z'], c, { sh: [['M-8,-60H50V-40H-8Z', D, .35, 5]] }); p.pn('M10,-74C18,-72 28,-72 36,-74L36,-58Q23,-52 10,-58Z', 1.2); p.line('M3,-90L6,-117M41,-90L42,-115', mix(c, '#5a3560', .15), 8); p.pn('M-1,-90L2,-118M7,-90L10,-118M37,-90L38,-116M45,-90L46,-114', 1.1); for (const x of [3, 41]) p.obj([ellP(x, -87, 4.6)], '#f7cf6c', { w: 1.1 }); }
      if (k === 'pyjamas') { p.pn('M26,-102C27,-60 24,-30 20,6', 1.2); for (const y of [-84, -56, -28]) p.obj([ellP(26 - (y + 84) * .06, y, 3.4)], '#fffaf0', { w: 1 }); }
    }
    if (k === 'dress' || k === 'pyjamas') p.obj(['M6,-117C-2,-108 2,-98 14,-98C22,-98 24,-104 24,-108C28,-100 40,-98 46,-106C48,-114 44,-120 38,-120Z'], '#fffaf0', { w: 1.4 }); else p.obj(['M9,-124C4,-112 10,-102 28,-101C44,-101 51,-110 47,-122C44,-112 38,-109 28,-109C18,-109 12,-114 9,-124Z'], k === 'overalls' ? '#ee8a6a' : lite(c, .5), { w: 1.4 });
  }
  function cape(w) { p.obj([w ? 'M4,-116C-40,-108 -110,-70 -150,-20C-134,-22 -128,-4 -112,-6C-96,10 -78,0 -62,10C-30,-10 10,-60 36,-112Z' : 'M4,-116C-30,-90 -62,0 -66,92C-52,100 -44,92 -30,102C-10,110 10,98 28,104C46,106 58,96 66,88C66,0 56,-70 44,-114Z'], '#dd5a4c', { sh: [['M-60,20C-20,40 40,40 70,20V110H-70Z', '#7a2a4a', .4, 9]] }); if (!w) p.pn('M-20,-60C-32,0 -36,50 -38,90M10,-40C6,10 4,60 6,98', 1.2); }
  function body(L, pose, mood, o) {
    const P = POSE[pose] || POSE.stand, long = L.out === 'pyjamas' || L.out === 'overalls', sl = long, sc = L.out === 'overalls' ? '#fdf0d8' : L.c, part = o.part || 'all', sit = pose === 'sit', shoeC = L.out === 'pyjamas' ? '#f3e2c4' : L.c === OUTC[4] ? '#ee8a6a' : L.c === OUTC[0] || L.c === OUTC[5] ? '#7f74b8' : '#de6f58', sh = L.out === 'tee' ? (L.c === OUTC[3] ? '#c99a5e' : '#5f86a8') : null, K = { band: L.c === OUTC[2] ? '#f2b84f' : '#6bb7b0', shoe: shoeC, long, trs: L.c, slip: L.out === 'pyjamas', stars: L.out === 'pyjamas', shorts: sh };
    const farArm = () => arm(P.b, L, { far: 1, long: sl, c: sc, hand: P.bh }); X.save(); X.rotate(P.lean || 0); if (part === 'arm') { farArm(); X.restore(); return; }
    const hx = 34, hy = -200, hr = (P.tilt || 0) + (o.tilt || -.04), hz = o.grown ? .86 : 1; if (!o.nohead && !o.headFn) at(hx, hy + (1 - hz) * 60, hz, hr, () => hairBack(L, P.wind || pose === 'walk')); if (L.x === 'cape' || L.hat === 'hero') cape(P.wind || pose === 'walk' || sit);
    if (sit) { if (part !== 'noarm') farArm(); leg(P.f, L, { ...K, far: 1, flex: P.ff }); if (L.out === 'dress') { leg(P.n, L, { ...K, flex: P.nf }); clothes(L, pose, 1); } else { clothes(L, pose, 1); leg(P.n, L, { ...K, flex: P.nf }); if (long) p.soft(asPath(el(2, -6, 24, 15)), L.c, 3, 1); } if (sh) p.soft(asPath(el(4, -8, 24, 16)), sh, 3, 1); }
    else { leg(P.f, L, { ...K, far: 1, flex: P.ff }); if (part !== 'noarm') farArm(); leg(P.n, L, { ...K, flex: P.nf }); if (sh) p.obj(['M-34,-14C-34,6 -28,20 -14,26C10,32 30,24 38,6L38,-16Z'], sh, { w: 0 }); if (sh) p.pn('M10,2C14,12 20,18 28,20', 1.2); if (long) p.obj(['M-33,-14C-34,8 -28,22 -16,28C8,34 28,28 36,8L38,-16Z'], L.c, { w: 0 }); p.obj(['M12,-146H42V-104C32,-96 20,-96 12,-104Z'], L.skin, { w: 1.5, sh: [['M6,-146H46V-122H6Z', skinSh(L.skin), .8, 4]] }); clothes(L, pose); }
    if (sit) p.obj(['M14,-146H42V-116H14Z'], L.skin, { w: 0, sh: [['M6,-146H46V-126H6Z', skinSh(L.skin), .8, 4]] });
    arm(P.a, L, { long: sl, c: sc, hand: P.ah, fl: sit ? 1 : 0, ha: sit ? .2 : 0 }); at(hx, hy + (1 - hz) * 60, hz, hr, () => o.headFn ? o.headFn(p) : head(L, mood, { ...o, noback: 1 })); X.restore();
  }
  const SC = .80; const headAt = pose => { const P = POSE[pose] || POSE.stand; return [16, (-352 + (P.drop || 0)) * SC, 98]; }; const use = q => { p = q; X = q.x; };
  return {
    POSE, limb, lock, headAt, eyeO: (q, ...a) => { use(q); eyeO(...a); }, use,
    child(q, L, pose, mood, o = {}) { use(q); const P = POSE[pose] || POSE.stand; X.save(); X.scale(SC, SC); X.translate(-14, -156 + (P.drop || 0)); body(L, pose, mood, { ...o, v: o.v ?? (L.st.length * 7 + (OUTC.indexOf(L.c) + 1) * 3) % 3 }); X.restore(); },
    /* a sleeping blink laid over open eyes */
    lids(q, L, pose) { use(q); const P = POSE[pose] || POSE.stand; X.save(); X.scale(SC, SC); X.translate(-14, -156 + (P.drop || 0)); X.rotate(P.lean || 0); at(34, -200, 1, (P.tilt || 0) - .04, () => { const c = L.hat === 'hero' ? '#dd5a4c' : mix(L.skin, skinSh(L.skin), .12); p.fill(el(-3, 7, 16, 20), c); p.fill(el(51, 6, 13.5, 19), c); p.pn('M-19,10Q-3,20 13,9M39,9Q51,17 64,8', 3, '#33202a'); if (L.x === 'glasses') specs(); }); X.restore(); },
    hair(q, w, front) { use(q); const L = { ...w, c: w.c || '#8a64ad' }; front ? hairFront(L, '') : hairBack(L, 0); },
    head(q, L, mood, o) { use(q); head(L, mood, o || {}); }
  };
})();
child = function (p, l, pose = 'stand', mood = 'happy', o = {}) { const L = o.look ? { ...look({}), ...o.look, hat: o.look.hat || '' } : look(l); Kids.child(p, L, pose === 'sleep' ? 'float' : pose, mood, { ...o, old: o.look && /d8d3d6/i.test(o.look.hair) }); };
headOf = function (p, L, mood, o = {}) { p.at(0, -236, .84, 0, () => Kids.head(p, L, mood, o)); };
