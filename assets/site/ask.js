// 問い合わせのボタンのふるまい。狭い画面では読みはじめると封筒だけになり、問い合わせのフォームが見えている間は引っこむ
(() => {
  const ask = document.querySelector('.toask'); if (!ask) return;
  const size = () => ask.classList.toggle('small', scrollY > 160);
  size(); addEventListener('scroll', size, { passive: true });
  const form = document.querySelector('form[data-netlify], form[name^="international-desk"]');
  if (form) new IntersectionObserver(([e]) => ask.classList.toggle('rest', e.isIntersecting), { rootMargin: '-20% 0px -10%' }).observe(form);
})();
