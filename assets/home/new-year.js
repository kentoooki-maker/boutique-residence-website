// 年始のあいさつ「Happy New Year」。日本時間の2027年1月1日0:00に出て、1月7日の終わりに自動で消える。
// 公開前の確認用の画面（deploy-preview-…）では、期間の前でも見えるようにしてある。
(() => {
  const el = document.querySelector('[data-new-year]'); if (!el) return;
  const from = Date.parse('2027-01-01T00:00:00+09:00'), to = Date.parse('2027-01-08T00:00:00+09:00');
  const preview = /^deploy-preview-/.test(location.hostname) || el.dataset.newYear === 'now';
  const set = () => { const t = Date.now(); el.hidden = !(t < to && (preview || t >= from)); };
  set(); setInterval(set, 30000); // 開いたまま日付が変わっても切り替わる
})();
