// 接続元の国を見て、クッキーの許諾が要る地域（EEA・英国・スイス）かどうかだけを返す。
// IPアドレスも国名も保存せず、返しもしない。
const EUROPE = new Set('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH GF GP MQ RE YT MF AX GI JE GG IM'.split(' '));

export default (request, context) => {
  const code = context.geo?.country?.code;
  // 国が分からないときは null を返し、ページ側で端末の時間帯から判断する
  return new Response(JSON.stringify({ ask: code ? EUROPE.has(code) : null }), {
    headers: { 'content-type': 'application/json', 'cache-control': 'private, no-store' },
  });
};

export const config = { path: '/region' };
