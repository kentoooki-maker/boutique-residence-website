// 年始のあいさつ「Happy New Year!!」。日本時間の2027年1月1日0:00に出て、1月7日の終わりに自動で消える。
// 公開前の確認用の画面（deploy-preview-…）では、期間の前でも見えるようにしてある。
(() => {
  const el = document.querySelector('[data-new-year]'); if (!el) return;
  const from = Date.parse('2027-01-01T00:00:00+09:00'), to = Date.parse('2027-01-08T00:00:00+09:00');
  const preview = /^deploy-preview-/.test(location.hostname) || el.dataset.newYear === 'now';
  // 文字が一つずつ跳ね、紅白と金の紙吹雪がひとしきり舞う。動きを減らす設定では文字だけ
  const cheer = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !el.animate) return;
    const text = el.textContent; el.setAttribute('aria-label', text); el.setAttribute('role', 'text'); el.textContent = '';
    text.split(' ').forEach((word, w, all) => {
      const box = document.createElement('span'); box.setAttribute('aria-hidden', 'true'); box.style.cssText = 'display:inline-block;white-space:nowrap';
      for (const ch of word) { const s = document.createElement('span'); s.textContent = ch; s.style.display = 'inline-block'; box.append(s); }
      el.append(box); if (w < all.length - 1) el.append(' ');
    });
    const letters = [...el.querySelectorAll('span span')];
    const hop = (first) => letters.forEach((s, i) => s.animate(first
      ? [{ transform: 'translateY(1.1em) rotate(8deg)', opacity: 0 }, { transform: 'translateY(-.42em) rotate(-4deg)', opacity: 1, offset: .5 }, { transform: 'translateY(.08em) rotate(1deg)', offset: .78 }, { transform: 'none', opacity: 1 }]
      : [{ transform: 'none' }, { transform: 'translateY(-.3em) rotate(-3deg)', offset: .4 }, { transform: 'translateY(.05em)', offset: .75 }, { transform: 'none' }],
      { duration: first ? 850 : 620, delay: i * 45, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'backwards' }));
    hop(true); const again = setInterval(() => { if (el.hidden) clearInterval(again); else if (!document.hidden) hop(false); }, 7000);
    const hero = el.closest('.out') || el.closest('header'); if (!hero) return;
    const sky = document.createElement('div'); sky.setAttribute('aria-hidden', 'true'); sky.style.cssText = 'position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:3'; hero.append(sky);
    const colors = ['#c8442e', '#f4f1ea', '#d9b25f', '#e8896a', '#f4f1ea'], n = innerWidth < 700 ? 46 : 90, r = (a, b) => a + Math.random() * (b - a);
    const done = [];
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i'), size = r(6, 13), x = r(-3, 100), drift = r(-90, 90);
      p.style.cssText = `position:absolute;left:${x}%;top:-20px;width:${size}px;height:${size * r(.5, 1.5)}px;background:${colors[i % 5]};opacity:0`;
      sky.append(p); const h = hero.clientHeight + 40, turn = r(500, 1100);
      done.push(p.animate([
        { transform: 'translate3d(0,0,0) rotate3d(1,1,0,0deg)', opacity: .95 },
        { transform: `translate3d(${drift}px,${h * .5}px,0) rotate3d(1,.6,.3,${turn / 2}deg)`, opacity: .95, offset: .5 },
        { transform: `translate3d(${drift * .3}px,${h}px,0) rotate3d(1,.6,.3,${turn}deg)`, opacity: .8 }],
        { duration: r(4200, 8000), delay: r(200, 2600), easing: 'linear', fill: "none" }).finished);
    }
    Promise.allSettled(done).then(() => sky.remove());
  };
  let shown = false;
  const set = () => { const t = Date.now(), on = t < to && (preview || t >= from); el.hidden = !on; if (on && !shown) { shown = true; cheer(); } };
  // 季節の演出（assets/season/season.js）が自分のあいさつを出すときは、こちらは出さない
  document.addEventListener('DOMContentLoaded', async () => { if (await window.brcoSeason) return; set(); setInterval(set, 30000); }); // 開いたまま日付が変わっても切り替わる
})();
