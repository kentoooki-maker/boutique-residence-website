// 森の音。録音は使わず、すべてその場で合成している（権利の確認が要らない）。
// 葉のそよぎを主役に、遠い鳥と炉を足した3つを（水盤は静かな水面なので鳴らさない）、森→室内の進み具合に合わせて混ぜる。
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
  const far = ctx.createBiquadFilter(); far.type = 'lowpass'; far.frequency.value = 3600; far.connect(bus(.45, wall));
  const birds = bus(1, far), wet = bus(.8, wall); echo.connect(wet); far.connect(echo);
  const air = bus(.016, wall), fire = bus(0);
  const bed = (type, f, q, out) => {
    const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(); s.buffer = noise; s.loop = true; s.playbackRate.value = rnd(.9, 1.1);
    b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b); b.connect(out); s.start(0, rnd(0, 3)); return b;
  };
  const w1 = bed('lowpass', 300, .3, air); // 高い成分は水音のように聞こえるので入れない
  const lfo = (f, depth, param) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; g.gain.value = depth; o.connect(g); g.connect(param); o.start(); };
  lfo(.07, 90, w1.frequency); lfo(.11, .006, air.gain);
  // 葉のそよぎ：細かな擦れの粒を集めた音。風が寄せて、引いていく
  const leaves = bus(.022, wall), gust = bus(.22, leaves), LEN = 11, grains = ctx.createBuffer(2, ctx.sampleRate * LEN, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = grains.getChannelData(c), step = Math.round(ctx.sampleRate / 34); let v0 = 0, v1 = 0;
    for (let i = 0; i < d.length; i++) {
      const k = i % step; if (!k) { v0 = v1; v1 = i > d.length - step * 2 ? 0 : .12 + Math.pow(Math.random(), 2.4); }
      const e = (1 - Math.cos(Math.PI * k / step)) / 2; d[i] = (Math.random() * 2 - 1) * (v0 + (v1 - v0) * e);
    }
  }
  for (const [rate, at] of [[1, 0], [.83, 5]]) {
    const n = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(); n.buffer = grains; n.loop = true; n.playbackRate.value = rate;
    hp.type = 'highpass'; hp.frequency.value = 1900; hp.Q.value = .3; lp.type = 'lowpass'; lp.frequency.value = 5200; lp.Q.value = .3;
    n.connect(hp); hp.connect(lp); lp.connect(gust); n.start(0, at);
  }
  const breeze = t => { const up = rnd(2, 3.4), top = rnd(.55, 1); gust.gain.setTargetAtTime(top, t, up / 2.2); gust.gain.setTargetAtTime(.2, t + up, rnd(1.2, 2)); };
  bed('lowpass', 210, .5, bus(.12, fire));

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
  // 鳥は遠くで、間をあけて。倍音のない丸い音を、ゆっくり立ち上げて消す
  const note = (t, len, freqs, vol, out) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), n = 24, c = new Float32Array(n + 1);
    for (let i = 0; i <= n; i++) c[i] = vol * Math.pow(Math.sin(Math.PI * Math.pow(i / n, .7)), 2);
    o.frequency.setValueAtTime(freqs[0], t); freqs.slice(1).forEach((f, i) => o.frequency.linearRampToValueAtTime(f, t + len * (i + 1) / (freqs.length - 1)));
    g.gain.setValueAtTime(0, t); g.gain.setValueCurveAtTime(c, t, len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .02);
  };
  // ちゅん……ちゅん
  const sparrow = t => {
    const out = place(birds, rnd(-.7, .7)), n = 1 + Math.floor(rnd(0, 2.4)), k = rnd(.92, 1.06), v = rnd(.012, .024);
    for (let i = 0; i < n; i++) { const p = k * rnd(.98, 1.02); note(t, rnd(.1, .14), [2500 * p, 3250 * p, 2650 * p], v, out); t += rnd(.32, .6); }
  };
  // 口笛のような、短い節
  const thrush = t => {
    const out = place(birds, rnd(-.8, .8)), k = rnd(.95, 1.05), v = rnd(.01, .02), song = [[1980, 2030], [2350, 2300], [1760, 1980], [2640, 2350]];
    for (let i = Math.floor(rnd(0, 2)); i < 4; i++) { const len = rnd(.16, .3); note(t, len, song[i].map(f => f * k), v, out); t += len + rnd(.06, .16); }
  };
  const crack = t => {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), len = rnd(.004, .028);
    s.buffer = noise; f.type = 'bandpass'; f.frequency.value = rnd(900, 5200); f.Q.value = 1.2;
    g.gain.setValueAtTime(Math.pow(Math.random(), 2.6) * 1.6 + .06, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    s.connect(f); f.connect(g); g.connect(place(fire, -.45)); s.start(t, rnd(0, 3.5), len + .01);
  };
  let nextBreeze = .3, nextBird = 5, nextTit = 14, nextCrack = .1;
  return {
    // until 秒までの音を予約する
    fill(from, until) {
      nextBreeze = Math.max(nextBreeze, from); nextBird = Math.max(nextBird, from); nextTit = Math.max(nextTit, from); nextCrack = Math.max(nextCrack, from);
      for (; nextBreeze < until; nextBreeze += rnd(6.5, 11)) breeze(nextBreeze);
      for (; nextBird < until; nextBird += rnd(9, 20)) sparrow(nextBird);
      for (; nextTit < until; nextTit += rnd(24, 45)) thrush(nextTit);
      for (; nextCrack < until; nextCrack += Math.random() < .3 ? rnd(.01, .06) : rnd(.15, .9)) crack(nextCrack);
    },
    // level=全体の音量、inside=室内の割合
    mix(level, inside, now) {
      const to = (p, v) => p.setTargetAtTime(v, now, .45);
      to(master.gain, level * 2.6); to(birds.gain, .7 - inside * .45); to(leaves.gain, .022 - inside * .013); to(air.gain, .016 - inside * .008);
      to(wall.frequency, 16000 - inside * 11500); to(fire.gain, inside * .09);
    }
  };
};

const button = document.querySelector('.sound'); if (!button) return;
const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
button.hidden = false;
let ctx, forest, off = false;
try { off = localStorage.getItem('brco-sound') === 'off'; } catch {}
const sounding = () => !off && ctx && ctx.state === 'running';
const show = () => { button.setAttribute('aria-pressed', String(!!sounding())); button.setAttribute('aria-label', sounding() ? (button.dataset.on || '音を消す') : (button.dataset.off || '音を出す')); button.classList.toggle('wait', !sounding() && !off); };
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
for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, ev => { if (!button.contains(ev.target)) play(); }, { passive: true });
button.addEventListener('click', () => {
  if (sounding()) { off = true; ctx.suspend(); } else { off = false; play(); }
  try { localStorage.setItem('brco-sound', off ? 'off' : 'on'); } catch {}
  show();
});
document.addEventListener('visibilitychange', () => { if (ctx && !off) document.hidden ? ctx.suspend() : ctx.resume().catch(() => {}); });
})();
