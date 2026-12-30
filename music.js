/* music.js - every book gets its own lullaby, composed from the book's tune number. Nothing is a recording. */
const Tune = (() => {
  const KEYS = [['C', 60], ['D', 62], ['E flat', 63], ['F', 65], ['G', 55], ['A flat', 56], ['A', 57], ['B flat', 58]];
  const LEADS = ['Music box', 'Soft piano', 'Harp', 'Celesta', 'Kalimba', 'Glass bells'], FORMS = [['waltz', 3], ['lullaby', 4], ['cradle song', 6]], AIRS = [['', 0], ['gentle rain', 'rain'], ['slow waves', 'waves'], ['a night breeze', 'wind'], ['crickets', 'crickets'], ['a crackling fire', 'fire']];
  const PROG = [[0, 5, 3, 4], [0, 3, 0, 4], [0, 2, 3, 4], [0, 4, 5, 3], [3, 0, 3, 4], [0, 5, 1, 4], [0, 3, 5, 4]], MAJ = [0, 2, 4, 5, 7, 9, 11];
  let ac, master, wet, noise, timer, cur, vol = .6, stopAt = 0, airNodes = [];
  function plan(seed) {
    const r = rng(seed * 7919 + 13), pick = a => a[r() * a.length | 0], key = pick(KEYS), lead = pick(LEADS), form = pick(FORMS), air = pick(AIRS), pa = pick(PROG), pb = pick(PROG), bpm = 58 + r() * 16;
    const beats = form[1], RH = { 3: [[0, 2], [0, 1, 2], [0], [0, 1.5, 2]], 4: [[0, 2], [0, 1, 2, 3], [0, 2, 3], [0, 1.5, 2]], 6: [[0, 2, 3, 5], [0, 3], [0, 3, 4, 5], [0, 2, 3]] }[beats];
    const phrase = (prog, start) => { let d = start; return prog.map((ch, i) => { const rh = i === 3 ? [0] : pick(RH); return rh.map((b, j) => { if (!j) { const c = [ch, ch + 2, ch + 4, ch + 7, ch + 9]; d = c.reduce((a, v) => Math.abs(v - d) < Math.abs(a - d) ? v : a); } else d += pick([-1, -1, 1, 1, 2, -2]); d = Math.max(0, Math.min(11, d)); return [b, d]; }); }); };
    const A = phrase(pa, 4 + r() * 3 | 0), B = phrase(pb, 7), A2 = [...A.slice(0, 3), [[0, 7]]];
    const bars = [...A, ...A2, ...B, ...A2].map((m, i) => ({ m, ch: [...pa, ...pa, ...pb, ...pa][i] })); bars[bars.length - 1].ch = bars[7].ch = 0;
    return { root: key[1], lead, beats, spb: 60 / bpm / (beats === 6 ? 1.7 : 1), bars, air: air[1], name: `${lead} ${form[0]} in ${key[0]}${air[0] ? ', with ' + air[0] : ''}`, arp: r() < .6 };
  }
  const hz = (p, deg, oct = 0) => 440 * 2 ** ((p.root + MAJ[((deg % 7) + 7) % 7] + 12 * (Math.floor(deg / 7) + oct) - 69) / 12);
  function init() {
    if (ac) return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { }
    ac = new C(); master = ac.createGain(); master.gain.value = 0; const cp = ac.createDynamicsCompressor(); master.connect(cp).connect(ac.destination);
    const L = ac.sampleRate * 3.4 | 0, ir = ac.createBuffer(2, L, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < L; i++) { const k = .55 - .45 * i / L; lp += ((Math.random() * 2 - 1) - lp) * k; d[i] = lp * Math.pow(1 - i / L, 2.6); } }
    const cv = ac.createConvolver(); cv.buffer = ir; wet = ac.createGain(); wet.gain.value = .55; wet.connect(cv).connect(master);
    noise = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate); const n = noise.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
  }
  function tone(f, t, len, g, type = 'sine', att = .006, cut) { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.value = f; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + att); a.gain.exponentialRampToValueAtTime(.0001, t + len); let n = o; if (cut) { const l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(cut, t); l.frequency.exponentialRampToValueAtTime(Math.max(180, cut * .35), t + len * .7); o.connect(l); n = l; } n.connect(a); a.connect(master); a.connect(wet); o.start(t); o.stop(t + len + .05); }
  const VO = { 'Music box': (f, t, v) => { tone(f * 2, t, 2.2, .13 * v); tone(f * 6.02, t, .7, .025 * v); tone(f * 10.8, t, .25, .012 * v); }, 'Soft piano': (f, t, v) => { tone(f, t, 2.8, .17 * v, 'triangle', .012, 1500); tone(f * 2, t, 1.4, .035 * v); }, Harp: (f, t, v) => { tone(f, t, 2.2, .18 * v, 'triangle', .004, 2600); tone(f * 2.003, t, 1, .04 * v); }, Celesta: (f, t, v) => { tone(f * 2, t, 1.9, .11 * v); tone(f * 8, t, .5, .018 * v); tone(f * 4, t, 1, .03 * v); }, Kalimba: (f, t, v) => { tone(f, t, 1.5, .2 * v); tone(f * 5.4, t, .22, .03 * v); tone(f * 2, t, .8, .04 * v); }, 'Glass bells': (f, t, v) => { tone(f * 2, t, 3.4, .09 * v, 'sine', .02); tone(f * 5.02, t, 1.6, .02 * v); } };
  function pad(p, ch, t, len) { for (const d of [ch, ch + 2, ch + 4]) for (const dt of [-3, 3]) { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter(); o.type = 'triangle'; o.frequency.value = hz(p, d, -1); o.detune.value = dt; l.type = 'lowpass'; l.frequency.value = 620; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.022, t + len * .4); g.gain.linearRampToValueAtTime(0, t + len * 1.25); o.connect(l).connect(g); g.connect(master); g.connect(wet); o.start(t); o.stop(t + len * 1.3); } }
  function air(kind) {
    airNodes.forEach(n => { try { n.stop(); } catch { } }); airNodes = []; if (!kind) return; const src = ac.createBufferSource(); src.buffer = noise; src.loop = true; const f = ac.createBiquadFilter(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
    const [ty, fr, q, ga, rate, dep] = { rain: ['bandpass', 2600, .4, .022, .13, .006], waves: ['lowpass', 520, .3, .06, .085, .05], wind: ['bandpass', 340, .8, .05, .06, .035], crickets: ['bandpass', 4300, 24, .05, 11, .05], fire: ['lowpass', 240, .5, .07, .3, .02] }[kind];
    f.type = ty; f.frequency.value = fr; f.Q.value = q; g.gain.value = ga; lfo.frequency.value = rate; lg.gain.value = dep; lfo.connect(lg).connect(g.gain); src.connect(f).connect(g).connect(master); src.start(); lfo.start(); airNodes = [src, lfo];
  }
  function tick() {
    if (!cur || !ac) return; if (stopAt && Date.now() > stopAt) { api.stop(12); return; }
    while (cur.next < ac.currentTime + 1.6) {
      const p = cur.p, b = p.bars[cur.i % p.bars.length], t = cur.next, len = p.beats * p.spb, round = Math.floor(cur.i / p.bars.length), hum = () => t + Math.random() * .016;
      pad(p, b.ch, t, len); tone(hz(p, b.ch, -2), hum(), len * 1.2, .1, 'sine', .03);
      const ar = p.beats === 3 ? [0, 1, 2] : p.beats === 4 ? [0, 1, 2, 3] : [0, 1, 2, 3, 4, 5]; ar.forEach((x, j) => { if (j && (p.arp || j % 2 === 0)) VO[p.lead === 'Harp' ? 'Soft piano' : 'Harp'](hz(p, b.ch + [0, 2, 4, 7, 4, 2][j], -1), hum() + x * p.spb, .32); });
      if (!(round % 3 === 2 && cur.i % 16 > 7 && cur.i % 16 < 12)) for (const [x, d] of b.m) VO[p.lead](hz(p, d), hum() + x * p.spb, x ? .72 : .95);
      cur.next += len; cur.i++;
    }
  }
  const fade = (v, s) => { const g = master.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + s); };
  const api = {
    name: s => plan(s).name, get on() { return !!cur; }, get vol() { return vol; },
    play(seed) { init(); if (!ac) return; ac.resume(); stopAt = 0; const p = plan(seed); cur = { p, i: 0, next: ac.currentTime + .25 }; air(p.air); fade(vol, 2.5); clearInterval(timer); timer = setInterval(tick, 250); tick(); },
    stop(s = 1.5) { if (!cur || !ac) return; cur = null; stopAt = 0; clearInterval(timer); fade(0, s); const old = airNodes; airNodes = []; setTimeout(() => old.forEach(n => { try { n.stop(); } catch { } }), s * 1000 + 100); api.onstop?.(); },
    volume(v) { vol = v; if (ac && cur) fade(v, .2); }, sleep(min) { stopAt = min ? Date.now() + min * 60000 : 0; },
    chime(n = 3) { if (!ac || !cur) return; const p = cur.p, t = ac.currentTime + .02, s = [0, 2, 4, 7, 9, 11][Math.random() * 3 | 0]; for (let i = 0; i < n; i++) VO['Music box'](hz(p, s + i * 2, 0), t + i * .11, .6); },
    paper() { if (!ac || !cur) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = noise; f.type = 'bandpass'; f.Q.value = .7; f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(2600, t + .35); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .14); g.gain.linearRampToValueAtTime(0, t + .5); s.connect(f).connect(g).connect(master); s.start(t, Math.random() * 2, .6); }
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ac && cur) { ac.resume(); cur.next = Math.max(cur.next, ac.currentTime + .2); } });
  return api;
})();
