// 季節の演出。決めた期間に、決めた国からの方にだけ出す。期間が終われば自動で消える。
// ・全ページ：マウスのポインター　・トップページ：ドット絵のひとことと、パースの中を歩くもの
// 次の季節は、下の SEASON（期間、国、ドット絵、ひとこと、コマの画像、置く場所）を差し替える。
const SEASON = {
  from: '2026-12-31T00:00:00+09:00', to: '2027-01-16T00:00:00+09:00', // 日本時間の1月15日（小正月）の終わりまで
  countries: ['JP'], zones: ['Asia/Tokyo'], // zones は国が分からないときに端末の時間帯で見分けるため
  // ほかの国の方には小さなボタンを出し、選んだ方にだけ同じものを見せる。[見る, 元に戻す]
  invite: { ja: ['日本のお正月を見る', 'いつもの画面に戻す'], en: ['See Japan’s New Year', 'Back to the usual view'], zh: ['看看日本的新年', '恢复平常的画面'], tw: ['看看日本的新年', '恢復平常的畫面'], ko: ['일본의 새해 보기', '원래 화면으로'] },
  // ひとこと。words は greetFrom を過ぎてから出る。それまでは絵だけ。トップページの羊の横と、全ページのロゴの飾りの隣に出る
  words: 'Happy New Year!!', greetFrom: '2027-01-01T00:00:00+09:00',
  // ドット絵。#=黒 o=白 .=透明。blink はまばたきのときに差し替える行
  face: `.....###.#####.###.....
....#ooo#ooooo#ooo#....
..##ooooooooooooooo##..
.#ooo##ooooooooo##ooo#.
#oo##oo#ooo#ooo#oo##oo#
#o#oo#oo###o###oo#oo#o#
#o#o##ooooooooooo##o#o#
#oo#oo#oo#ooo#oo#oo#oo#
.#ooo##oo#ooo#oo##ooo#.
..###.#ooooooooo#.###..
......#ooo###ooo#......
......#oooo#oooo#......
.......#ooooooo#.......
........#######........`,
  blink: { 7: '#oo#oo#ooooooooo#oo#oo#', 8: '.#ooo##o###o###o##ooo#.' },
  // 鳴いているときに差し替える行
  call: { 11: '......#ooo###ooo#......', 12: '.......#oo###oo#.......' },
  // ポインター。顔の真ん中の鼻（point の点）が指す場所。押せるところでは over（メェと鳴く顔）に変わる
  point: [11, 10],
  pointer: `.....###.#####.###.....
....#ooo#ooooo#ooo#....
..##ooooooooooooooo##..
.#ooo##ooooooooo##ooo#.
#oo##oo#ooo#ooo#oo##oo#
#o#oo#oo###o###oo#oo#o#
#o#o##ooooooooooo##o#o#
#oo#oo#oo#ooo#oo#oo#oo#
.#ooo##oo#ooo#oo##ooo#.
..###.#ooooooooo#.###..
......#ooo###ooo#......
.....##oooo#oooo##.....
....#oo#oo#o#oo#oo#....
....#ooo#ooooo#ooo#....
...#ooooo#####ooooo#...
...#ooooooooooooooo#...
....#ooo#ooooo#ooo#....
.....###.#####.###.....`,
  over: `.....###.#####.###.....
....#ooo#ooooo#ooo#....
..##ooooooooooooooo##..
.#ooo##ooooooooo##ooo#.
#oo##oo#ooo#ooo#oo##oo#
#o#oo#oo###o###oo#oo#o#
#o#o##ooooooooooo##o#o#
#oo#oo#oo#ooo#oo#oo#oo#
.#ooo#o#oo#o#oo#o#ooo#.
..###.#ooooooooo#.###..
......#ooo###ooo#......
.....##oooo#oooo##.....
....#oo#oo###oo#oo#....
....#ooo#o###o#ooo#....
...#ooooo#####ooooo#...
...#ooooooooooooooo#...
....#ooo#ooooo#ooo#....
.....###.#####.###.....`,
  // ロゴの両脇の飾り（門松）。右側は左右を返して置く。文字ごとの色は inks
  gate: `.........#.......
........#l#......
.......#ll#......
......#llG#......
.....##lgG#..#...
....#l#ggG#.#l#..
...#ll#ggG##ll#..
..#llG#DDD#llG#..
..#lgG#ggG#lgG#..
..#ggG#ggG#ggG#..
p.pggG#ggG#ggGp.p
.pppDp#DDD#pDppp.
pppppppgpGppppppp
.ppprrpppppppppp.
p.pprrppppprrpp.p
...#sssssssss#p..
...#SSSSSSSSS#...
...#sSssSssSs#...
...#sSssSssSs#...
...#SSSSSSSSS#...
...#sssssssss#...
...###########...`,
  inks: { l: '#eee8c4', g: '#86aa60', G: '#567c42', D: '#466836', p: '#3a6846', r: '#c8442e', s: '#d6b87c', S: '#967042' },
  // スクロールで近づいて驚いたときに、頭の上に出る印
  shock: `.#####.
#rrrrr#
#rrrrr#
#rrrrr#
.#rrr#.
.#rrr#.
.#rrr#.
..#r#..
..###..
.#rrr#.
.#rrr#.
..###..`,
  voice: 'assets/season/2027-sheep.mp3',
  // 羊の声だけを出す・消すボタン。[出す, 消す]
  sound: { ja: ['羊の声を出す', '羊の声を消す'], en: ['Sheep voice on', 'Mute the sheep'], zh: ['打开羊的叫声', '关闭羊的叫声'], tw: ['開啟羊的叫聲', '關閉羊的叫聲'], ko: ['양 울음소리 켜기', '양 울음소리 끄기'] },
  // コマの並び：24コマの歩き、6コマの正面への振り向き、10コマの頭を下げる動き、4コマの草をはむ動き、6コマのこちらを見る動き
  sheet: 'assets/season/2027-sheep.webp', cell: [440, 340], cols: 9, foot: [.445, .965], tall: .94, stride: .4,
  // photo=写真、x=歩く範囲、y=足もと、h=背の高さ（どれも写真の画素）、tint=場所の暗さ、water=水に映り込む高さ
  actors: [
    { photo: 'forest', x: [985, 1262], y: 767, h: 63, tint: 'rgba(38,32,27,.10)', water: 773, look: .5 },
    { photo: 'forest', x: [960, 1200], y: 764, h: 42, tint: 'rgba(38,32,27,.12)', water: 773, look: .4, start: .1 },
    { photo: 'forest', only: 'tall', x: [610, 1075], y: 921, h: 88, tint: 'rgba(60,52,40,.04)', graze: .6, look: .2,
      front: [[716, 780], [719.5, 853], [717.5, 900], [715, 945], [713.5, 1000], [772, 1000], [773, 935], [776, 885], [777, 860], [777, 780]] }, // 手前の幹
    { photo: 'living', x: [975, 1215], y: 568, h: 162, tint: 'rgba(46,36,28,.12)', look: .5, sniff: .15 },
  ],
};

(() => {
  const now = Date.now(), from = Date.parse(SEASON.from), to = Date.parse(SEASON.to);
  // 確認用の画面（deploy-preview-…）では、期間と国にかかわらず見える。?season=real を付けると本番と同じ条件、?season=abroad を付けると海外の方の見え方になる
  const preview = /^(deploy-preview-|localhost)/.test(location.hostname) && location.search !== '?season=real';
  const abroad = preview && location.search === '?season=abroad';
  if (!preview && (now < from || now >= to)) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const made = []; let over = false;
  const end = () => { over = true; made.forEach(e => e.remove()); };
  const timer = setInterval(() => { if (!preview && Date.now() >= to) { clearInterval(timer); end(); } }, 30000);

  // 海外の方が選んだかどうか。このタブを閉じるまで、どのページでも続く
  const chosen = { get on() { try { return sessionStorage.getItem('brco-season') === SEASON.to; } catch (e) { return false; } }, set on(v) { try { v ? sessionStorage.setItem('brco-season', SEASON.to) : sessionStorage.removeItem('brco-season'); } catch (e) { /* 保存できないときは選べない */ } } };
  const lang = () => { const h = document.documentElement.lang.toLowerCase(); return /tw|hant/.test(h) ? 'tw' : h.slice(0, 2); };
  const here = async () => {
    if (abroad) return false;
    if (preview) return true;
    try { const v = sessionStorage.getItem('brco-here'); if (v) return v === SEASON.countries.join() + '1'; } catch (e) { /* 毎回聞く */ } // ページを移るたびに飾りが遅れて出ないよう、答えを覚えておく
    try {
      const r = await fetch('/region?in=' + SEASON.countries.join(','), { signal: AbortSignal.timeout(4000) });
      const v = (await r.json()).in; if (typeof v === 'boolean') { try { sessionStorage.setItem('brco-here', SEASON.countries.join() + (v ? 1 : 0)); } catch (e) { /* 毎回聞く */ } return v; }
    } catch (e) { /* 判断できないときは端末の時間帯で見る */ }
    try { return SEASON.zones.includes(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch (e) { return false; }
  };

  // --- ドット絵 ---
  const INK = '#101411', PAPER = '#f6f2e8';
  const paint = (rows, u, { ink = INK, x = 0, y = 0, canvas } = {}) => {
    const c = canvas || Object.assign(document.createElement('canvas'), { width: Math.max(...rows.map(r => r.length)) * u, height: rows.length * u }), g = c.getContext('2d');
    rows.forEach((r, j) => [...r].forEach((p, i) => { if (p !== '.') { g.fillStyle = p === '#' ? ink : (SEASON.inks && SEASON.inks[p]) || PAPER; g.fillRect((x + i) * u, (y + j) * u, u, u); } }));
    return c;
  };
  const style = css => { const e = document.createElement('style'); e.textContent = css; document.head.append(e); made.push(e); };

  // --- ポインター（マウスのある端末だけ。入力欄はいつもの形のまま） ---
  const pointer = () => {
    if (!SEASON.pointer || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    const cur = (art, base) => { const r = art.split('\n'), one = paint(r, 2).toDataURL(), two = paint(r, 4).toDataURL(), at = SEASON.point.map(v => v * 2 + 1).join(' '); return `cursor:url(${one}) ${at},${base}!important;cursor:-webkit-image-set(url(${one}) 1x,url(${two}) 2x) ${at},${base}!important;cursor:image-set(url(${one}) 1x,url(${two}) 2x) ${at},${base}!important`; };
    style(`html.season-call *{${cur(SEASON.over, 'auto')}}`); // 鳴いているあいだは、ポインターの羊も口を開ける
    let shut = 0; addEventListener('brco-call', e => { document.documentElement.classList.add('season-call'); clearTimeout(shut); shut = setTimeout(() => document.documentElement.classList.remove('season-call'), e.detail * 800); });
    style(`html,body{${cur(SEASON.pointer, 'auto')}}a,a *,button,button *,summary,summary *,label,select,[role=button],input:is([type=checkbox],[type=radio],[type=submit]){${cur(SEASON.over, 'pointer')}}`);
  };

  const FONT = { // 高さ7、下に出る字は9
    H: '#...#|#...#|#...#|#####|#...#|#...#|#...#', N: '#...#|##..#|#.#.#|#.#.#|#..##|#...#|#...#', Y: '#...#|#...#|.#.#.|..#..|..#..|..#..|..#..',
    a: '....|....|.##.|...#|.###|#..#|.###', p: '....|....|###.|#..#|#..#|#..#|###.|#...|#...', y: '....|....|#..#|#..#|#..#|#..#|.###|...#|.##.', e: '....|....|.##.|#..#|####|#...|.###',
    w: '.....|.....|#...#|#...#|#.#.#|#.#.#|.#.#.', r: '...|...|#.#|##.|#..|#..|#..', '.': '.|.|.|.|.|.|#', '!': '#|#|#|#|#|.|#', ' ': '..',
  };
  // 言葉をドットの字に。[字の形, 置く位置, 全体の幅]
  const letters = words => { const glyphs = [...words].map(ch => (FONT[ch] || FONT[' ']).split('|')); let w = 0; const at = glyphs.map(g => { const x = w; w += g[0].length + 1; return x; }); return [glyphs, at, w]; };
  const due = () => preview || Date.now() >= Date.parse(SEASON.greetFrom);

  // --- ロゴの両脇の飾り（全ページ） ---
  const gate = () => {
    const logo = document.querySelector('nav .logo'); if (!logo || !SEASON.gate) return;
    const art = SEASON.gate.split('\n'), pair = [paint(art, 4), paint(art.map(r => [...r].reverse().join('')), 4)];
    pair.forEach(c => { c.className = 'season-gate'; c.setAttribute('aria-hidden', 'true'); }); logo.prepend(pair[0]); logo.append(pair[1]); made.push(...pair);
    // 1ドットは、広い画面で2、スマホで1.5（狭い機種は1）
    style('nav .logo{display:flex;align-items:center;gap:9px}.season-gate{width:34px;height:44px;flex:none;image-rendering:pixelated}@media(max-width:820px){nav .logo{gap:6px}.season-gate{width:25.5px;height:33px}}@media(max-width:389px){nav .logo{gap:5px}.season-gate{width:17px;height:22px}}');
    if (!SEASON.words) return;
    // 飾りの隣のひとこと。字の高さはロゴの字とそろえ、色もロゴに合わせる。横に入らない画面では、ロゴの下に置く
    const [glyphs, at, w] = letters(SEASON.words), sign = Object.assign(document.createElement('canvas'), { width: w * 4, height: 36 }), t = document.createElement('span'), nav = logo.parentElement;
    glyphs.forEach((g, i) => paint(g, 4, { x: at[i], canvas: sign })); t.className = 'season-words'; t.setAttribute('aria-hidden', 'true');
    const size = () => {
      const d = devicePixelRatio || 1, dot = u => { u = Math.max(1, u) / d; t.style.width = w * u + 'px'; t.style.height = 9 * u + 'px'; }; t.classList.remove('under'); dot(Math.round(parseFloat(getComputedStyle(logo).fontSize) / 10 * d));
      const next = [...nav.children].find(e => e !== logo && e.offsetWidth); t.classList.toggle('under', nav.scrollWidth > nav.clientWidth || (!!next && next.getBoundingClientRect().left - t.getBoundingClientRect().right < 14)); if (t.classList.contains('under')) dot(Math.floor(logo.offsetWidth / w * d)); // 下に置くときは、ロゴと飾りの幅に収める
    };
    style(`nav .logo{position:relative}.season-words{flex:none;margin:4px 0 0 5px;background:currentColor;-webkit-mask:url(${sign.toDataURL()}) 0 0/100% 100% no-repeat;mask:url(${sign.toDataURL()}) 0 0/100% 100% no-repeat;image-rendering:pixelated}.season-words.under{position:absolute;left:0;top:calc(100% + 6px);margin:0}`);
    addEventListener('resize', () => { if (t.isConnected) size(); });
    const put = () => { if (over) return; if (due()) { logo.append(t); made.push(t); size(); } else setTimeout(put, 1000); }; put();
  };

  // --- ひとこと：小さなドット絵が、少し間をおいてから話しかける ---
  const greet = () => {
    const title = document.querySelector('.out .title'), h1 = title && title.querySelector('h1'); if (!h1 || !SEASON.face) return;
    const row = document.createElement('div'), face = SEASON.face.split('\n'), shut = face.map((r, i) => SEASON.blink[i] || r), open = face.map((r, i) => SEASON.call[i] || r), U = 4; row.className = 'season';
    const c = paint(face, U); c.className = 'season-face'; row.append(c); title.insertBefore(row, h1); made.push(row);
    style(`.title .season{--u:3px;display:flex;flex-wrap:nowrap;justify-content:flex-start;align-items:center;gap:calc(var(--u)*5);margin:0 0 clamp(12px,1.5vw,26px)}.season canvas{display:block;flex:none;image-rendering:pixelated;filter:drop-shadow(0 2px 10px #0e131080)}.season-face{width:calc(var(--u)*${face[0].length})}`);
    // ドットが不ぞろいにならないよう、1ドットを端末の画素の整数倍にする
    const size = () => { const d = devicePixelRatio || 1; row.style.setProperty('--u', Math.max(Math.min(3, Math.floor((title.clientWidth - 4) / 118 * d) / d), Math.min(5, Math.round(innerWidth * .0028 * d) / d)) + 'px'); };
    size(); addEventListener('resize', size);
    const look = rows => { c.getContext('2d').clearRect(0, 0, c.width, c.height); paint(rows, U, { canvas: c }); };
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const blink = async () => { look(shut); await wait(150); look(face); };
    addEventListener('brco-call', async e => { if (over || still) return; look(open); await wait(e.detail * 800); look(face); });
    const nod = () => { if (c.animate) c.animate([{ transform: 'none' }, { transform: 'translateY(calc(var(--u)*2))' }, { transform: 'none' }], { duration: 460, easing: 'steps(3)' }); };
    if (!still) (async () => { while (!over) { await wait(2600 + Math.random() * 3800); if (document.hidden) continue; await blink(); if (Math.random() < .3) { await wait(130); await blink(); } } })();
    const say = async () => {
      const [glyphs, at, w] = letters(SEASON.words);
      const t = Object.assign(document.createElement('canvas'), { width: (w + 3) * U, height: 9 * U }), g = t.getContext('2d'); t.style.width = `calc(var(--u)*${w + 3})`; t.setAttribute('role', 'img'); t.setAttribute('aria-label', SEASON.words); row.append(t);
      const put = i => paint(glyphs[i], U, { ink: PAPER, x: at[i], canvas: t });
      if (still) return glyphs.forEach((_, i) => put(i));
      const caret = (x, on) => { g.clearRect(x * U, 0, 4 * U, 9 * U); if (on) { g.fillStyle = PAPER; g.fillRect(x * U, 0, 3 * U, 7 * U); } };
      for (let i = 0; i < 4; i++) { caret(0, i % 2 === 0); await wait(420); }
      for (let i = 0; i < glyphs.length; i++) { caret(at[i], false); put(i); caret(at[i] + glyphs[i][0].length + 1, true); await wait(SEASON.words[i] === ' ' ? 260 : 85 + Math.random() * 90); }
      for (let i = 0; i < 5; i++) { caret(w, i % 2 === 1); await wait(420); } caret(w, false);
      await blink(); nod();
    };
    const soon = () => { if (over) return; if (due()) say(); else setTimeout(soon, 1000); }; // 開いたまま0時を迎えたら、その場で話しかける
    setTimeout(soon, still ? 0 : 900);
  };

  // --- 羊の声：録音のひと鳴きを、間をあけて鳴らす ---
  // 録音は「Sheep bleating」zachrau（freesound.org、383144、CC0）の、最初のひと鳴き
  window.brcoBleat = (ctx, out) => {
    let next = 0, buf = null, last = null, pitch = 0; const r = (a, b) => a + Math.random() * (b - a);
    fetch(SEASON.voice).then(x => x.arrayBuffer()).then(x => new Promise((ok, no) => ctx.decodeAudioData(x, ok, no))).then(b => { buf = b; }).catch(() => { /* 読めないときは、鳥の声だけ */ });
    return {
      now(t, high = 0) { next = t; pitch = high; }, // ボタンを押したら、すぐ鳴く
      stop() { if (last) last.gain.setTargetAtTime(0, ctx.currentTime, .02); },
      fill(from, until) {
        if (!buf) return; next = Math.max(next, from);
        while (next < until) {
          if (last) { last.gain.setTargetAtTime(0, next, .02); } // 続けて押されたら、前の声を引っこめて鳴き直す
          const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner();
          s.buffer = buf; s.playbackRate.value = pitch || r(.97, 1.04); pitch = 0; /* 驚いたときは、裏返った高い声 */ g.gain.value = matchMedia('(pointer:coarse)').matches ? .11 : .05; /* スマホの小さなスピーカーでは、同じ音量だと聞こえない */ last = g; p.pan.value = r(-.35, .35); s.connect(g); g.connect(p); p.connect(out); s.start(next);
          setTimeout(() => dispatchEvent(new CustomEvent('brco-call', { detail: buf.duration })), Math.max(0, (next - ctx.currentTime) * 1000));
          next += r(14, 26);
        }
      }
    };
  };
  const PILL = 'z-index:20;right:var(--pad);min-height:44px;padding:0 18px 0 14px;border:0;border-radius:22px;background:#0e1310b3;color:var(--fog);font:15px/1.3 var(--body);display:flex;align-items:center;gap:10px;cursor:pointer';
  const pill = (name, face, css) => {
    const b = document.createElement('button'), t = document.createElement('span'); b.type = 'button'; b.className = name;
    if (face) b.append(paint(SEASON.face.split('\n'), 4)); b.append(t);
    style(`.${name}{${PILL};${css}}.${name}:hover{background:#0e1310}.${name}:focus-visible{outline:2px solid #e8896a;outline-offset:3px}.${name} canvas{width:46px;image-rendering:pixelated}body:has(.nav details[open]) .${name}{visibility:hidden}`);
    return b;
  };
  const sound = () => {
    const s = window.brcoSound, main = document.querySelector('.sound'); if (!s || !main) return;
    const words = SEASON.sound[lang()] || SEASON.sound.en, b = pill('season-voice', true, 'position:fixed;top:136px');
    let mute = false; try { mute = sessionStorage.getItem('brco-sheep') === 'off'; } catch (e) { /* 覚えられないだけ */ }
    const show = () => { const on = s.on() && !mute; b.lastChild.textContent = words[on ? 1 : 0]; b.classList.toggle('mute', !on); b.setAttribute('aria-pressed', String(on)); };
    style('.season-voice.mute canvas{opacity:.45}');
    b.addEventListener('click', () => {
      mute = s.on() && !mute; try { sessionStorage.setItem('brco-sheep', mute ? 'off' : 'on'); } catch (e) { /* 覚えられないだけ */ }
      s.add(mute ? null : window.brcoBleat); if (!mute) s.start(); show();
    });
    addEventListener('brco-sound', show); main.after(b); show(); if (!mute) s.add(window.brcoBleat);
    made.push(b, { remove() { s.add(null); } });
  };

  // --- パースの中を歩く ---
  const [CW, CH] = SEASON.cell;
  const seq = (a, n) => Array.from({ length: n }, (_, i) => a + i);
  const DOWN = seq(30, 10), CHEW = seq(40, 4), LOOK = seq(44, 6), TURN = seq(24, 6), WALK = 24, STAND = 30;
  class Actor {
    constructor(a) { Object.assign(this, { dir: 1, mode: 'stand', t: 0, left: 1.2, f: STAND }, a); this.px = a.x[0] + (a.x[1] - a.x[0]) * (a.start ?? .55); this.phase = 0; }
    // 決まったコマを順に見せる。終わったら next へ
    play(frames, fps, next) { this.mode = 'play'; this.frames = frames; this.fps = fps; this.t = 0; this.next = next; }
    // 驚く：しゃがむ→跳ね上がって「！」→べちゃっと着地→こちらを見て固まり、ぷるぷる→あわてて逃げる
    startle(wait) { this.mode = 'startle'; this.t = -wait; this.high = (this.h < 60 ? .95 : .6) * (.9 + Math.random() * .2); }
    get shape() { // [持ち上がり, 横の伸び, 縦の伸び, 傾き, 「！」の大きさ]
      const t = this.t; if (this.mode !== 'startle' || t < 0) return [0, 1, 1, 0, 0];
      const q = (a, b) => (t - a) / (b - a), hop = v => 4 * v * (1 - v), pop = t < .1 ? 0 : t < .24 ? 1.35 * q(.1, .24) : t < .34 ? 1.35 - .35 * q(.24, .34) : t < 1.5 ? 1 : Math.max(0, 1 - q(1.5, 1.6));
      if (t < .1) return [0, 1 + .16 * q(0, .1), 1 - .26 * q(0, .1), 0, pop];
      if (t < .56) { const v = q(.1, .56); return [hop(v) * this.high, .9 + .08 * v, 1.16 - .12 * v, Math.sin(v * Math.PI * 4) * .13, pop]; }
      if (t < .7) { const v = hop(q(.56, .7)); return [0, 1 + .24 * v, 1 - .3 * v, 0, pop]; }
      if (t < .86) return [hop(q(.7, .86)) * .1, 1, 1, 0, pop];
      return [0, 1 + Math.sin(t * 95) * .018, 1, Math.sin(t * 80) * .012, pop];
    }
    walk() { this.mode = 'walk'; this.left = 3 + Math.random() * 5; }
    rest(s = 1) { this.mode = 'stand'; this.left = s * (.6 + Math.random()); this.f = STAND; }
    choose() {
      const r = Math.random(), g = this.graze || 0, l = this.look || 0, n = this.sniff || 0;
      if (r < g + n) { const c = []; for (let i = 0, k = 2 + Math.random() * (g ? 6 : 1); i < k; i++) c.push(...CHEW); this.play([...DOWN, ...c, ...[...DOWN].reverse()], 9, () => this.walk()); }
      else if (r < g + n + l) this.play([...LOOK, ...Array(18).fill(49), ...[...LOOK].reverse()], 11, () => this.walk());
      else this.walk();
    }
    step(dt) {
      this.t += dt;
      if (this.mode === 'walk') {
        const unit = this.h / 1.12, cycle = this.hurry > 0 ? .42 : 1.15; this.hurry = Math.max(0, (this.hurry || 0) - dt); // 一巡りの秒数。足が滑らないよう、進む速さを歩幅から決める
        this.phase = (this.phase + dt / cycle) % 1; this.px += this.dir * dt / cycle * SEASON.stride * unit; this.f = Math.floor(this.phase * WALK); this.left -= dt;
        if ((this.dir > 0 && this.px >= this.x[1]) || (this.dir < 0 && this.px <= this.x[0])) this.turn();
        else if (this.left < 0 && this.f < 2) { this.rest(.5); this.after = true; }
      } else if (this.mode === 'startle') {
        if (this.t >= 0) { this.f = 49; this.face = 0; }
        if (this.t > 1.6) { this.dir = this.px - this.x[0] > this.x[1] - this.px ? -1 : 1; this.walk(); this.hurry = 1.5; this.left = 3; }
      } else if (this.mode === 'stand') { this.left -= dt; if (this.left < 0) { if (this.after) { this.after = false; this.choose(); } else this.walk(); } }
      else { const i = Math.floor(this.t * this.fps); if (i >= this.frames.length) this.next(); else { const f = this.frames[i]; if (f < 0) { this.f = -f; this.face = -this.dir; } else { this.f = f; this.face = 0; } } }
    }
    turn() { this.play([STAND, ...TURN, 29, 29, 29, ...[...TURN].reverse().map(f => -f)], 11, () => { this.dir *= -1; this.face = 0; this.rest(.4); }); }
  }

  const scene = (img, name, sheet) => {
    const list = SEASON.actors.filter(a => a.photo === name);
    if (!list.length) return;
    const progress = () => window.walkProgress && CSS.supports('animation-timeline:view()') && !still ? window.walkProgress() : null;
    const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true'); canvas.style.cssText = 'position:absolute;pointer-events:none';
    img.parentNode.append(canvas); made.push(canvas);
    const ctx = canvas.getContext('2d'), tmp = document.createElement('canvas'), tc = tmp.getContext('2d'); const q0 = name === 'forest' ? .5 : 1, TW = CW * q0, TH = CH * q0; tmp.width = TW; tmp.height = TH; tc.imageSmoothingQuality = 'high'; // 小さく出すときは先に縮めて、毛のちらつきを抑える
    const bang = paint(SEASON.shock.split('\n'), 4); let tall, actors, box, k, S;
    // 写真のどこが見えているか（object-fit: cover）に合わせ、動く範囲にだけ小さな描画面を重ねる
    const fit = () => {
      const w = img.clientWidth, h = img.clientHeight, W = img.naturalWidth, H = img.naturalHeight; if (!w || !W) return;
      const t = /-tall/.test(img.currentSrc);
      if (t !== tall) { tall = t; actors = list.filter(a => !a.only || (a.only === 'tall') === t).map(a => new Actor(a)).sort((a, b) => a.y - b.y); }
      const m = t ? [.8, 0, 352] : [1, 0, 0]; // 縦長の写真は、横長の写真を0.8倍にして352下げた位置に当たる
      const W1 = img.currentSrc.includes('forest') ? (t ? 1600 : 2000) : 1920, H1 = W1 === 1600 ? 1600 : W1 === 2000 ? 1200 : 890;
      k = Math.max(w / W1, h / H1);
      const [ox, oy] = getComputedStyle(img).objectPosition.split(' ').map(v => parseFloat(v) / 100);
      const x0 = Math.min(...actors.map(a => a.x[0] - a.h)), x1 = Math.max(...actors.map(a => a.x[1] + a.h)), y0 = Math.min(...actors.map(a => a.y - a.h * (still ? 1.3 : 2.75))), y1 = Math.max(...actors.map(a => (a.water ? a.y + a.h * .7 : a.y + a.h * .15)));
      box = [x0, y0, x1, y1]; S = k * m[0];
      const zoom = name === 'forest' && progress() !== null ? 2 : 1, dpr = Math.min(devicePixelRatio || 1, 2) * zoom;
      canvas.style.left = (w - W1 * k) * ox + (x0 * m[0] + m[1]) * k + 'px'; canvas.style.top = (h - H1 * k) * oy + (y0 * m[0] + m[2]) * k + 'px';
      canvas.style.width = (x1 - x0) * S + 'px'; canvas.style.height = (y1 - y0) * S + 'px';
      canvas.width = Math.round((x1 - x0) * S * dpr); canvas.height = Math.round((y1 - y0) * S * dpr); S *= dpr;
    };
    const draw = () => {
      if (!box) return; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(S, 0, 0, S, -box[0] * S, -box[1] * S); ctx.imageSmoothingQuality = 'high';
      for (const a of actors) {
        const [up, sx, sy, tilt, mark] = a.shape;
        tc.globalCompositeOperation = 'source-over'; tc.clearRect(0, 0, TW, TH);
        tc.drawImage(sheet, a.f % SEASON.cols * CW, Math.floor(a.f / SEASON.cols) * CH, CW, CH, 0, 0, TW, TH);
        if (a.tint) { tc.globalCompositeOperation = 'source-atop'; tc.fillStyle = a.tint; tc.fillRect(0, 0, TW, TH); }
        const h = a.h / SEASON.tall, w = h * CW / CH, d = a.face || a.dir;
        const put = () => ctx.drawImage(tmp, -w * SEASON.foot[0], -h * SEASON.foot[1], w, h);
        ctx.save(); ctx.translate(a.px, a.y - a.h * .02); ctx.scale(1 - up * .35, .16); // 足もとの影
        const r = a.h * .62, g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, 'rgba(8,8,8,.62)'); g.addColorStop(.55, 'rgba(8,8,8,.34)'); g.addColorStop(1, 'rgba(8,8,8,0)'); ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore();
        if (a.water) { ctx.save(); ctx.beginPath(); ctx.rect(box[0], a.water, box[2] - box[0], 34); ctx.clip(); ctx.globalAlpha = .2; ctx.translate(a.px, a.y + (a.water - a.y) * .5); ctx.scale(d * sx, -.62 * sy); ctx.translate(0, -a.h * up); put(); ctx.restore(); }
        ctx.save(); ctx.translate(a.px, a.y - a.h * up); ctx.rotate(tilt); ctx.scale(d * sx, sy); put(); ctx.restore();
        if (mark > 0) { const mh = a.h * .62 * mark, mw = mh * bang.width / bang.height; ctx.imageSmoothingEnabled = false; ctx.drawImage(bang, a.px + d * a.h * .3 - mw / 2, a.y - a.h * (up + 1.1) - mh, mw, mh); ctx.imageSmoothingEnabled = true; }
        if (a.front) { // 手前の幹を、写真そのものから切り抜いて重ねる
          const m = tall ? .8 : 1, q = tall ? 352 : 0; ctx.save(); ctx.beginPath(); a.front.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.clip();
          ctx.drawImage(img, 700 * m, 780 * m + q, 90 * m, 220 * m, 700, 780, 90, 220); ctx.restore();
        }
      }
    };
    fit(); draw(); img.addEventListener('load', () => { fit(); draw(); });
    new ResizeObserver(() => { fit(); draw(); }).observe(img);
    if (still) return;
    addEventListener('brco-call', () => { const a = actors && actors[actors.length - 1]; if (a && a.mode !== 'play' && a.mode !== 'startle') a.play([...LOOK, ...Array(14).fill(49), ...[...LOOK].reverse()], 11, () => a.walk()); });
    // スクロールで建物に近づいたとき、室内に入ったときに驚く。離れて戻れば、また驚く
    const near = p => p !== null ? p > (name === 'forest' ? .09 : .6) : name === 'forest' ? scrollY > innerHeight * .1 : canvas.getBoundingClientRect().bottom < innerHeight * .9;
    const away = p => p !== null ? p < (name === 'forest' ? .03 : .5) : name === 'forest' ? scrollY < innerHeight * .03 : canvas.getBoundingClientRect().top > innerHeight;
    let calm = !near(progress()), again = 0; // 途中から開いたときは、驚かせない
    const surprise = (p, now) => {
      if (!calm) { calm = away(p); return; } if (!near(p) || now < again) return;
      calm = false; again = now + 4000; [...actors].reverse().forEach((a, i) => a.startle(i * .16)); if (window.brcoSound && window.brcoSound.cry) window.brcoSound.cry(1.32);
    };
    let on = false, last = 0; new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(img);
    const loop = now => {
      if (over) return; requestAnimationFrame(loop);
      if (now - last < 30) return; const dt = Math.min((now - last) / 1000, .1); last = now;
      const p = progress(); if (document.hidden || !on || (p !== null && (name === 'forest' ? p > .56 : p < .34))) return;
      surprise(p, now); actors.forEach(a => a.step(dt)); draw();
    };
    requestAnimationFrame(loop);
  };

  // 年始のあいさつ（new-year.js）は、これが true なら出さない
  // --- 海外の方が、日本のお正月を選んで見るためのボタン（トップページだけ） ---
  const invite = () => {
    const hero = document.querySelector('.out'); if (!hero || !SEASON.invite) return;
    const on = chosen.on, b = pill('season-invite', !on, `position:absolute;top:${on ? 192 : 136}px${on ? ';padding-left:18px' : ''}`);
    b.lastChild.textContent = (SEASON.invite[lang()] || SEASON.invite.en)[on ? 1 : 0]; hero.append(b); made.push(b);
    b.addEventListener('click', () => { chosen.on = !on; location.reload(); });
  };

  const home = here(); // 対象の国からの方か
  window.brcoSeason = home.then(v => v || chosen.on);
  Promise.all([home, window.brcoSeason]).then(([local, yes]) => {
    if (!local) invite();
    if (!yes) return; pointer(); gate(); greet(); sound();
    const spots = [['.out img', 'forest'], ['.in img', 'living']].map(([sel, name]) => [document.querySelector(sel), name]).filter(([img]) => img);
    if (!spots.length) return; const sheet = new Image(); sheet.src = SEASON.sheet;
    sheet.decode().then(() => spots.forEach(([img, name]) => img.decode().catch(() => {}).then(() => scene(img, name, sheet)))).catch(() => { /* 読めないときは、いつもの画面のまま */ });
  });
})();
