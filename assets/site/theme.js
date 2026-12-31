// 下のページ共通の見た目（Tailwindの設定）。色と書体をトップページにそろえる。
tailwind.config = {
  theme: { extend: {
    colors: { base: '#e6e9e6', accent: '#141b17', gold: '#a03d25' },
    fontFamily: { serif: ['var(--body)'], en: ['var(--en)'] },
    letterSpacing: { wide: '0', wider: '0', widest: '0' },
    fontWeight: { light: '400' }
  } }
};
