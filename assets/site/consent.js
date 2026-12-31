// クッキーの許諾。ヨーロッパ（EEA・英国・スイス）からの方には先に聞き、「許可する」を選んだ方だけを計測する。
// そのほかの地域の方には聞かずに Google アナリティクスを読み込む。どの地域の方も、フッターの「クッキーの設定」で止められる。
// 地域は /region（netlify/edge-functions/region.js）が接続元の国から判断する。選んだ内容はこの端末に1年残す。
(() => {
  const ID = 'G-FVVHG55W3J', KEY = 'brco-analytics', YEAR = 365 * 864e5;
  const T = { // 質問、許可する、許可しない、詳しく、フッターの入口、説明のページ
    ja: ['サイトの改善のため、Google アナリティクスのクッキーを使ってもよろしいですか。', '許可する', '許可しない', '詳しく', 'クッキーの設定', 'privacy.html'],
    en: ['May we use Google Analytics cookies to improve this site?', 'Allow', 'Don’t allow', 'Details', 'Cookie settings', 'privacy_en.html'],
    'zh-Hans': ['为了改进网站，我们可以使用 Google Analytics 的 Cookie 吗？', '允许', '不允许', '详情（英语）', 'Cookie 设置', 'privacy_en.html'],
    'zh-Hant': ['為了改善網站，我們可以使用 Google Analytics 的 Cookie 嗎？', '允許', '不允許', '詳情（英語）', 'Cookie 設定', 'privacy_en.html'],
    ko: ['사이트 개선을 위해 Google 애널리틱스 쿠키를 사용해도 될까요?', '허용', '허용 안 함', '자세히(영어)', '쿠키 설정', 'privacy_en.html'],
  };
  const lang = document.documentElement.lang || 'ja';
  const t = T[Object.keys(T).find(k => lang.startsWith(k))] || T.en;

  let memory = null; // 保存できない設定のブラウザーでも、開いている間は選択を守る
  const read = () => {
    try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && Date.now() - v.at < YEAR) return v.ok; } catch (e) { /* 読めないときは未選択として扱う */ }
    return memory;
  };
  const save = ok => { memory = ok; try { localStorage.setItem(KEY, JSON.stringify({ ok, at: Date.now() })); } catch (e) { /* 保存できなくても続ける */ } };

  const start = () => {
    window['ga-disable-' + ID] = false;
    if (window.gtag) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', ID);
    const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; document.head.append(s);
  };
  const stop = () => {
    window['ga-disable-' + ID] = true;
    const host = location.hostname, parts = host.split('.');
    const domains = ['', ...parts.map((_, i) => '; domain=.' + parts.slice(i).join('.'))];
    for (const c of document.cookie.split('; ')) {
      const name = c.split('=')[0];
      if (/^_ga(_|$)/.test(name)) for (const d of domains) document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`;
    }
  };

  const css = `.ck{position:fixed;z-index:40;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));width:min(400px,calc(100vw - 32px));margin:0;padding:22px 24px 24px;background:#e9ece9;color:#141b17;font-size:14px;line-height:1.8;text-align:left;letter-spacing:0;box-shadow:0 12px 40px #0e131059}
.ck p{margin:0;color:#38423b;font-size:14px;line-height:1.8}
.ck p a{color:inherit;text-decoration:underline;text-underline-offset:4px;white-space:nowrap}
.ck>div{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px}
.ck button{min-height:46px;padding:0 10px;border:1px solid #141b17;border-radius:0;background:transparent;color:#141b17;font-family:inherit;font-size:15px;font-weight:500;line-height:1.2;letter-spacing:0;cursor:pointer}
.ck button:hover{background:#141b17;color:#e9ece9}.ck button:focus-visible,.ck a:focus-visible,.ck-set:focus-visible{outline:2px solid #a03d25;outline-offset:3px}
.ck-set{min-height:44px;padding:0;border:0;background:none;color:inherit;font:inherit;cursor:pointer}.ck-set:hover{text-decoration:underline;text-underline-offset:5px}
@media(max-width:480px){.ck{padding:16px 18px 18px}.ck>div{margin-top:12px}}@media print{.ck{display:none}}`;
  const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  let card = null;
  const close = () => { if (card) { card.remove(); card = null; } };
  const ask = (from) => {
    close();
    const choose = ok => { save(ok); if (ok) start(); else stop(); close(); if (from) from.focus(); };
    card = make('div', { className: 'ck' },
      make('p', {}, t[0] + ' ', make('a', { href: t[5], textContent: t[3] })),
      make('div', {}, make('button', { type: 'button', textContent: t[2], onclick: () => choose(false) }), make('button', { type: 'button', textContent: t[1], onclick: () => choose(true) })));
    card.setAttribute('role', 'region'); card.setAttribute('aria-label', t[4]);
    document.body.append(card);
    if (from) card.querySelector('button').focus();
  };

  document.head.append(make('style', { textContent: css }));
  const foot = document.querySelector('.foot div');
  if (foot) { const b = make('button', { type: 'button', className: 'ck-set', textContent: t[4] }); b.onclick = () => ask(b); foot.append(b); }
  // 国が分からないときは端末の時間帯で見分ける
  const europeByClock = () => { try { return /^(Europe\/(?!(Moscow|Istanbul|Minsk|Kiev|Kyiv|Samara|Volgograd))|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe))/.test(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch (e) { return true; } };
  const mustAsk = async () => {
    if (/^deploy-preview-/.test(location.hostname) && location.search === '?region=eu') return true; // 確認用の画面で表示を見るため
    try { const v = sessionStorage.getItem(KEY); if (v) return v === 'ask'; } catch (e) { /* 使えないときは毎回たずねる */ }
    try {
      const r = await fetch('/region', { signal: AbortSignal.timeout(4000) });
      const { ask } = await r.json(); if (typeof ask === 'boolean') { try { sessionStorage.setItem(KEY, ask ? 'ask' : 'ok'); } catch (e) { /* 覚えられなくても続ける */ } return ask; }
    } catch (e) { /* 判断できないときは下へ */ }
    return europeByClock();
  };
  const ok = read();
  if (ok === true) start(); else if (ok === false) stop();
  else mustAsk().then(yes => { if (read() !== null) return; if (yes) ask(); else start(); });
})();
