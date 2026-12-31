// 森の鳥の声。録音は使わず、すべてその場で合成している（権利の確認が要らない）。
// 鳴らすのは遠い鳥の声だけ。森→室内の進み具合に合わせて、音量とこもり方を変える。
(() => {
const rnd = (a, b) => a + Math.random() * (b - a);
window.makeForest = ctx => {
  const master = ctx.createGain(), comp = ctx.createDynamicsCompressor();
  master.gain.value = 0; master.connect(comp); comp.connect(ctx.destination);
  const ir = ctx.createBuffer(2, ctx.sampleRate * 1.8, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2); }
  const echo = ctx.createConvolver(); echo.buffer = ir;
  const bus = (v, dest = master) => { const g = ctx.createGain(); g.gain.value = v; g.connect(dest); return g; };
  // 室内に入ると、外の音は少しこもる
  const wall = ctx.createBiquadFilter(); wall.type = 'lowpass'; wall.frequency.value = 16000; wall.connect(master);
  const far = ctx.createBiquadFilter(); far.type = 'lowpass'; far.frequency.value = 3600; far.connect(bus(.45, wall));
  const birds = bus(1, far), wet = bus(.8, wall); echo.connect(wet); far.connect(echo);
  const place = (out, pan) => { const p = ctx.createStereoPanner(); p.pan.value = pan; p.connect(out); return p; };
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
  let nextBird = 2, nextTit = 14;
  const near = bus(1, wall); near.connect(bus(.35, echo));
  return {
    near, // 季節の声（assets/season/season.js）の出口
    // until 秒までの音を予約する
    fill(from, until) {
      nextBird = Math.max(nextBird, from); nextTit = Math.max(nextTit, from);
      for (; nextBird < until; nextBird += rnd(9, 20)) sparrow(nextBird);
      for (; nextTit < until; nextTit += rnd(24, 45)) thrush(nextTit);
    },
    // level=全体の音量、inside=室内の割合
    mix(level, inside, now) {
      const to = (p, v) => p.setTargetAtTime(v, now, .45);
      to(master.gain, level * 2.6); to(birds.gain, .7 - inside * .45);
      to(wall.frequency, 16000 - inside * 11500);
    }
  };
};

const button = document.querySelector('.sound'); if (!button) return;
const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
button.hidden = false;
let ctx, forest, off = false, extra = null, voice = null;
try { off = localStorage.getItem('brco-sound') === 'off'; } catch {}
const sounding = () => !off && ctx && ctx.state === 'running';
const show = () => { button.setAttribute('aria-pressed', String(!!sounding())); button.setAttribute('aria-label', sounding() ? (button.dataset.on || '音を消す') : (button.dataset.off || '音を出す')); button.classList.toggle('wait', !sounding() && !off); dispatchEvent(new Event('brco-sound')); };
const room = document.querySelector('.end figure'), walk = document.querySelector('header');
const seen = el => { const r = el.getBoundingClientRect(); return Math.max(0, Math.min(1, (Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / (innerHeight * .7))); };
const tick = () => {
  if (!sounding()) return;
  forest.fill(ctx.currentTime + .05, ctx.currentTime + 1.6);
  if (extra && !voice) voice = extra(ctx, forest.near);
  if (voice && !document.hidden) voice.fill(ctx.currentTime + .35, ctx.currentTime + .8);
  const p = window.walkProgress ? walkProgress() : 0, a = seen(walk), b = seen(room) * .7;
  forest.mix(document.hidden ? 0 : Math.max(a, b), a >= b ? Math.max(0, Math.min(1, (p - .3) / .3)) : .35, ctx.currentTime);
};
const play = () => {
  if (off) return;
  if (!ctx) { ctx = new AC(); ctx.onstatechange = show; forest = makeForest(ctx); setInterval(tick, 400); }
  if (ctx.state !== 'running') ctx.resume().then(() => { show(); tick(); }).catch(() => {});
};
// 季節の声を足す・外す（assets/season/season.js）
// 音のボタンを自分で押した方には、iPhoneの消音モードでも鳴らす（自動で鳴る音は、消音モードに従う）
const asked = () => { try { navigator.audioSession.type = 'playback'; } catch {} };
const start = () => { asked(); off = false; if (voice) voice.now(ctx.currentTime + .1); play(); try { localStorage.setItem('brco-sound', 'on'); } catch {} show(); };
window.brcoSound = { add(make) { if (voice && voice.stop) voice.stop(); extra = make; voice = null; tick(); }, on: () => !!sounding(), start, cry(high) { if (!voice || !sounding()) return; voice.now(ctx.currentTime, high); voice.fill(ctx.currentTime, ctx.currentTime + .01); } };
const own = ev => ev.target.closest && ev.target.closest('.sound,.season-voice'); // 音のボタン自身
// まず自動で鳴らす。ブラウザーが止めた場合は、最初のクリック・タップ・キー操作で鳴り始める
play(); show();
for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, ev => { if (!own(ev)) play(); }, { passive: true });
button.addEventListener('click', () => {
  if (sounding()) { off = true; ctx.suspend(); } else { off = false; asked(); if (voice) voice.now(ctx.currentTime + .3); play(); }
  try { localStorage.setItem('brco-sound', off ? 'off' : 'on'); } catch {}
  show();
});
// 季節の声があるときは、画面を押すたびに鳴く（音を消しているときは鳴かない）
const call = ev => { if (off || !voice || own(ev)) return; voice.now(ctx.currentTime); if (sounding()) voice.fill(ctx.currentTime, ctx.currentTime + .01); };
// iPhoneでは写真や余白をタップしても click が届かないので、指を離したときにも見る。スクロールや長押しは数えない
let down = null, tapped = 0;
addEventListener('touchstart', ev => { const t = ev.touches[0]; down = ev.touches.length === 1 ? [t.clientX, t.clientY, Date.now()] : null; }, { passive: true });
addEventListener('touchend', ev => { const t = ev.changedTouches[0]; if (down && Math.hypot(t.clientX - down[0], t.clientY - down[1]) < 10 && Date.now() - down[2] < 500) { tapped = Date.now(); call(ev); } down = null; }, { passive: true });
addEventListener('click', ev => { if (Date.now() - tapped > 800) call(ev); }, { passive: true });
document.addEventListener('visibilitychange', () => { if (ctx && !off) document.hidden ? ctx.suspend() : ctx.resume().catch(() => {}); });
})();
