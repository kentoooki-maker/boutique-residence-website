// 森の音。録音は使わず、すべてその場で合成している（権利の確認が要らない）。
// 鳥・風・水・炉の4つを、森→室内の進み具合に合わせて混ぜる。
(() => {
const rnd = (a, b) => a + Math.random() * (b - a);
window.makeForest = ctx => {
  const master = ctx.createGain(), comp = ctx.createDynamicsCompressor();
  master.gain.value = 0; master.connect(comp); comp.connect(ctx.destination);
  const noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), nd = noise.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const ir = ctx.createBuffer(2, ctx.sampleRate * 1.8, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2); }
  const echo = ctx.createConvolver(); echo.buffer = ir;
  const bus = (v, dest = master) => { const g = ctx.createGain(); g.gain.value = v; g.connect(dest); return g; };
  // 室内に入ると、外の音は少しこもる
  const wall = ctx.createBiquadFilter(); wall.type = 'lowpass'; wall.frequency.value = 16000; wall.connect(master);
  const birds = bus(1, wall), wet = bus(.55, wall); echo.connect(wet); birds.connect(echo);
  const air = bus(.05, wall), water = bus(.012), fire = bus(0);
  const bed = (type, f, q, out) => {
    const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(); s.buffer = noise; s.loop = true; s.playbackRate.value = rnd(.9, 1.1);
    b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b); b.connect(out); s.start(0, rnd(0, 3)); return b;
  };
  const w1 = bed('lowpass', 420, .4, air), w2 = bed('bandpass', 1500, .5, bus(.35, air));
  const lfo = (f, depth, param) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; g.gain.value = depth; o.connect(g); g.connect(param); o.start(); };
  lfo(.07, 170, w1.frequency); lfo(.11, .022, air.gain); lfo(.05, 500, w2.frequency);
  bed('bandpass', 900, .7, water); bed('bandpass', 2300, 1.1, bus(.5, water)); bed('lowpass', 210, .5, bus(.12, fire));

  const place = (out, pan) => { const p = ctx.createStereoPanner(); p.pan.value = pan; p.connect(out); return p; };
  const tone = (t, len, freqs, vol, out, rich = .18) => {
    for (const [mul, v] of [[1, 1], [2, rich]]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(freqs[0] * mul, t);
      freqs.slice(1).forEach((f, i) => o.frequency.exponentialRampToValueAtTime(f * mul, t + len * (i + 1) / (freqs.length - 1)));
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + len * .18); g.gain.exponentialRampToValueAtTime(.0001, t + len);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .02);
    }
  };
  // 雀：ちゅん、ちゅん
  const sparrow = t => {
    const out = place(birds, rnd(-.8, .8)), n = 2 + Math.floor(rnd(0, 4)), k = rnd(.88, 1.12), v = rnd(.035, .1);
    for (let i = 0; i < n; i++) { const p = k * rnd(.97, 1.03); tone(t, rnd(.075, .11), [3100 * p, 5400 * p, 3900 * p, 3300 * p], v * rnd(.7, 1), out); t += rnd(.16, .3); }
  };
  // シジュウカラ：ツツピー、ツツピー
  const tit = t => {
    const out = place(birds, rnd(-.9, .9)), n = 2 + Math.floor(rnd(0, 3)), k = rnd(.94, 1.06), v = rnd(.02, .05);
    for (let i = 0; i < n; i++) { tone(t, .07, [5900 * k, 6100 * k], v, out, .05); tone(t + .11, .07, [5900 * k, 6100 * k], v, out, .05); tone(t + .23, .2, [4500 * k, 4300 * k], v * 1.2, out, .05); t += .56; }
  };
  const drop = t => { const f = rnd(420, 980); tone(t, rnd(.05, .09), [f, f * rnd(1.5, 2.1)], rnd(.5, 1.5), place(water, rnd(0, .7)), 0); };
  const crack = t => {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), len = rnd(.004, .028);
    s.buffer = noise; f.type = 'bandpass'; f.frequency.value = rnd(900, 5200); f.Q.value = 1.2;
    g.gain.setValueAtTime(Math.pow(Math.random(), 2.6) * 1.6 + .06, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    s.connect(f); f.connect(g); g.connect(place(fire, -.45)); s.start(t, rnd(0, 3.5), len + .01);
  };
  let nextBird = .35, nextTit = 3, nextDrop = .5, nextCrack = .1;
  return {
    // until 秒までの音を予約する
    fill(from, until) {
      nextBird = Math.max(nextBird, from); nextTit = Math.max(nextTit, from); nextDrop = Math.max(nextDrop, from); nextCrack = Math.max(nextCrack, from);
      for (; nextBird < until; nextBird += rnd(.7, 3.2)) sparrow(nextBird);
      for (; nextTit < until; nextTit += rnd(5, 11)) tit(nextTit);
      for (; nextDrop < until; nextDrop += rnd(.12, .7)) drop(nextDrop);
      for (; nextCrack < until; nextCrack += Math.random() < .3 ? rnd(.01, .06) : rnd(.08, .5)) crack(nextCrack);
    },
    // level=全体の音量、inside=室内の割合
    mix(level, inside, now) {
      const to = (p, v) => p.setTargetAtTime(v, now, .45);
      to(master.gain, level * 1.3); to(birds.gain, 1 - inside * .62); to(air.gain, .05 - inside * .03);
      to(wall.frequency, 16000 - inside * 11500); to(water.gain, .012 + inside * .028); to(fire.gain, inside * .34);
    }
  };
};

const button = document.querySelector('.sound'); if (!button) return;
const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
button.hidden = false;
let ctx, forest, off = false;
try { off = localStorage.getItem('brco-sound') === 'off'; } catch {}
const sounding = () => !off && ctx && ctx.state === 'running';
const show = () => { button.setAttribute('aria-pressed', String(!!sounding())); button.setAttribute('aria-label', sounding() ? '音を消す' : '音を出す'); button.classList.toggle('wait', !sounding() && !off); };
const room = document.querySelector('.end figure'), walk = document.querySelector('header');
const seen = el => { const r = el.getBoundingClientRect(); return Math.max(0, Math.min(1, (Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / (innerHeight * .7))); };
const tick = () => {
  if (!sounding()) return;
  forest.fill(ctx.currentTime + .05, ctx.currentTime + 1.6);
  const p = window.walkProgress ? walkProgress() : 0, a = seen(walk), b = seen(room) * .7;
  forest.mix(document.hidden ? 0 : Math.max(a, b), a >= b ? Math.max(0, Math.min(1, (p - .3) / .3)) : .35, ctx.currentTime);
};
const play = () => {
  if (off) return;
  if (!ctx) { ctx = new AC(); ctx.onstatechange = show; forest = makeForest(ctx); setInterval(tick, 400); }
  if (ctx.state !== 'running') ctx.resume().then(() => { show(); tick(); }).catch(() => {});
};
// まず自動で鳴らす。ブラウザーが止めた場合は、最初のクリック・タップ・キー操作で鳴り始める
play(); show();
for (const e of ['pointerup', 'touchend', 'keydown']) addEventListener(e, ev => { if (!button.contains(ev.target)) play(); }, { passive: true });
button.addEventListener('click', () => {
  if (sounding()) { off = true; ctx.suspend(); } else { off = false; play(); }
  try { localStorage.setItem('brco-sound', off ? 'off' : 'on'); } catch {}
  show();
});
document.addEventListener('visibilitychange', () => { if (ctx && !off) document.hidden ? ctx.suspend() : ctx.resume().catch(() => {}); });
})();
