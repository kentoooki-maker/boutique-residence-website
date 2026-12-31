// トップページ（5言語共通）：計測、言語メニュー、最新ニュース。計測のイベント名は script.js と同じ。
(() => {
  const track = (name, params) => { if (typeof gtag === 'function') gtag('event', name, params); };
  document.addEventListener('click', (e) => {
    const cta = e.target.closest('[data-cta]');
    if (cta) track('cta_click', { cta_id: cta.dataset.cta, page_path: location.pathname, link_url: cta.getAttribute('href') || '' });
    if (e.target.closest('a[href^="mailto:"]')) track('mail_click', { page_path: location.pathname });
    document.querySelectorAll('.nav details[open]').forEach((d) => { if (!d.contains(e.target)) d.open = false; });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') document.querySelectorAll('.nav details[open]').forEach((d) => { d.open = false; });
  });
  // news-data.js の先頭が新しくなったら、入口の1行を差し替える
  // 配信側が .html を外すので、ページ名だけで比べる
  const page = (u) => u.split('/').pop().replace(/\.html$/, '');
  const strip = document.getElementById('news-strip');
  const lang = document.documentElement.lang;
  const top = typeof BR_NEWS !== 'undefined' && BR_NEWS[0];
  const latest = top && (lang === 'ja' ? top : (top.i18n || {})[lang]); // 訳がまだ無い言語では、いまの1行を残す
  if (latest && strip && page(strip.getAttribute('href')) !== page(latest.url || top.url)) {
    strip.href = latest.url || top.url; strip.textContent = latest.title;
  }
})();
