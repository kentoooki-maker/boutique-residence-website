// 接続元の国を見て、次の2つだけを返す。IPアドレスも国名も保存せず、返しもしない。
// ask：クッキーの許諾が要る地域（EEA・英国・スイス）か。
// in ：?in=JP のように国を並べてたずねたとき、その中の国からの接続か（季節の演出で使う）。
const EUROPE = new Set('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH GF GP MQ RE YT MF AX GI JE GG IM'.split(' '));

export default (request, context) => {
  const code = context.geo?.country?.code;
  const list = new URL(request.url).searchParams.get('in');
  // 国が分からないときは null を返し、ページ側で端末の時間帯から判断する
  const body = { ask: code ? EUROPE.has(code) : null };
  if (list) body.in = code ? list.split(',').includes(code) : null;
  return new Response(JSON.stringify(body), {
    headers: { 'content-type': 'application/json', 'cache-control': 'private, no-store' },
  });
};

export const config = { path: '/region' };
