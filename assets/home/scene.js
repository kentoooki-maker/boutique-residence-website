// 写真を動かす：木々のそよぎ、水面の波紋、炉の炎。写真そのものは差し替えず、上に重ねて描く。
// WebGLが使えない環境や、動きを減らす設定では、元の写真がそのまま見える。
(() => {
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const walk = document.querySelector('header');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// 0=森の入口、1=室内まで入りきったところ
window.walkProgress = () => {
  const r = walk.getBoundingClientRect(), span = r.height - innerHeight;
  return span > 50 ? clamp(-r.top / span, 0, 1) : 0;
};
const layered = CSS.supports('animation-timeline:view()') && !still;

const VERT = `attribute vec2 a;varying vec2 q;void main(){q=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}`;
const FRAG = `precision highp float;
varying vec2 q;uniform sampler2D I,M;uniform vec4 C,MT,F,K;uniform float t,A;
// C:切り抜き MT:マスクの位置 F:炎の根元と大きさ K:x=風の強さ y=水平線 z=波紋 w=1なら外観の水盤
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return ns(p)*.55+ns(p*2.03+7.1)*.28+ns(p*4.1+3.7)*.17;}
// 炎の舌ひとつ。o=横の位置 h=高さ k=ゆらぎの種
float lobe(vec2 p,float o,float h,float k){
 h*=.72+.5*ns(vec2(t*1.3,k));float y=max(p.y,0.)/h,x=p.x-o*(1.-y*.35);
 x+=(ns(vec2(y*1.9-t*1.5,k))-.5)*.42*y+(ns(vec2(y*4.6-t*2.8,k+3.))-.5)*.16*y;
 float w=.3*pow(max(1.-y,.0),.7)*(.75+.5*smoothstep(0.,.25,y))+.015;
 return (1.-abs(x)/w)*.85+(fbm(vec2(x*5.+k,y*2.3-t*1.7))-.5)*1.1-y*.12-step(1.,y)*2.;}
void main(){
 vec2 uv=C.xy+q*C.zw,sq=uv*MT.zw+MT.xy;vec3 m=texture2D(M,sq).rgb;vec2 d=vec2(0.);float hi=0.;
 if(m.r>.01){
  float gust=.45+.9*ns(vec2(uv.x*1.6-t*.22,t*.09));
  float ph=ns(uv*1.8)*3.;
  // 葉（緑）だけを細かく揺らし、幹は大きくゆっくり動かす
  vec3 l=texture2D(I,uv+vec2(.004,.002)).rgb+texture2D(I,uv-vec2(.004,.002)).rgb+texture2D(I,uv+vec2(-.002,.005)).rgb+texture2D(I,uv+vec2(.002,-.005)).rgb;
  float leaf=smoothstep(.02,.2,l.g-max(l.r,l.b));
  d+=vec2(sin(t*.85+ph+uv.x*4.)+.4*sin(t*1.9+ph*1.7),.4*sin(t*1.15+ph*1.3))*.0021*gust;
  vec2 u=uv*vec2(A,1.)*46.;
  d+=(vec2(ns(u+vec2(t*1.5,t*.6)),ns(u+vec2(9.-t*.9,t*1.4)))-.5)*.005*gust*leaf;
  d*=m.r*K.x;d.x/=max(A*.6,1.);
 }
 if(m.g>.01){
  float z=1./max(uv.y-K.y,.03);vec2 P=vec2((uv.x-.5)*A*z,z*1.35),s=vec2(0.);
  // 外観の水盤は、浅い角度から見た平らな面として扱う
  bool basin=K.w>.5;if(basin)P=vec2(sq.x-.535,(sq.y-.635)*3.4)*15.;
  s+=(vec2(ns(P*3.+t*.2),ns(P*3.+31.-t*.17))-.5)*.42;
  for(int i=0;i<5;i++){float fi=float(i),c=t/7.5+fi*.2,n=floor(c),age=fract(c)*7.5;
   vec2 o=vec2(mix(1.25,2.7,h1(vec2(n,fi+1.))),mix(2.3,5.2,h1(vec2(fi+3.,n))));
   if(basin)o=vec2(mix(-1.4,1.3,h1(vec2(n,fi+1.))),mix(-1.2,1.2,h1(vec2(fi+3.,n))));
   vec2 e=P-o;float r=length(e)+.001,w=r-age*.2;
   s+=e/r*sin(w*34.)*exp(-w*w*34.)*exp(-age*.42)*smoothstep(0.,.35,age)*.7*K.z;}
  if(basin){d+=s*vec2(.0014,.0011)/MT.zw*m.g;hi+=s.y*.09*m.g;}
  else{d+=s*vec2(.0045,.0125)*m.g*clamp(2.2/z,.35,1.15);hi+=s.y*.08*m.g;}
 }
 vec3 col=texture2D(I,uv+d).rgb;
 if(K.w>.5&&m.g>.01){vec3 b=vec3(0.);for(int i=0;i<8;i++){float f=float(i)-3.5;b+=texture2D(I,uv+d+vec2(f*.0032,mod(f+.5,2.)*.0024-.0012)).rgb;}col=mix(col,b/8.,.72*m.g);}
 col+=max(hi,-.05)*vec3(.95,1.,.98);
 if(F.z>0.){
  float fl=ns(vec2(t*3.2,1.))*.7+ns(vec2(t*6.,8.))*.3;
  vec2 g=(uv-F.xy+vec2(0.,F.w*.4))*vec2(A,1.);
  col*=1.+vec3(.95,.5,.16)*exp(-dot(g,g)/(F.w*F.w*3.2))*(.1+.24*fl);
  vec2 p=(uv-F.xy)/F.zw;p.y=-p.y;
  if(p.y>-.12&&p.y<1.7&&abs(p.x)<1.2){
   float y=max(p.y,0.),v=lobe(p,0.,1.05,1.);
   v=max(v,lobe(p,-.2,.68,5.)-.04);v=max(v,lobe(p,.19,.8,9.)-.03);
   v*=smoothstep(-.1,.05,p.y);
   float al=smoothstep(.02,.32,v);
   vec3 c=mix(vec3(.62,.12,.01),vec3(1.,.42,.03),smoothstep(.02,.26,v));
   c=mix(c,vec3(1.,.74,.16),smoothstep(.22,.52,v));c=mix(c,vec3(1.,.95,.66),smoothstep(.5,.95,v)*(1.-y*.6));
   col=mix(col,c,al*.88);
   for(int i=0;i<2;i++){float fi=float(i),c2=t*(.26+fi*.05)+fi*.31,n=floor(c2),a=fract(c2);
    vec2 e=vec2((h1(vec2(n,fi))-.5)*.5+sin(a*7.+fi)*.12,.35+a*1.2);
    vec2 dd=(p-e)*F.zw*vec2(A,1.)/F.w;col+=vec3(1.,.5,.12)*smoothstep(.028,.0,length(dd))*(1.-a);}
  }
 }
 gl_FragColor=vec4(col,1.);
}`;

const bitmap = async src => createImageBitmap(await (await fetch(src)).blob());
const shader = (gl, type, src) => {
  const s = gl.createShader(type); gl.shaderSource(s, src.replace(/\/\/.*$/gm, '')); /* 日本語の注記は、古いSafariがGLSLとして受け付けない */ gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
};
const texture = (gl, unit, src) => {
  gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
};

// plate=[炎を消した小さな写真, x, y]、fire=[根元x, 根元y, 幅, 高さ]（写真の画素）
const SCENES = {
  'forest.jpg':      { mask: 'mask-forest.png', at: [0, .22, 1, .6], wind: 1, ripple: 1, basin: 1, plate: ['fire-out.jpg', 1050, 640], fire: [1109, 708, 14, 12] },
  'forest-tall.jpg': { mask: 'mask-forest.png', wind: 1, ripple: 1, basin: 1, plate: ['fire-tall.jpg', 840, 864], fire: [887.5, 918.5, 11.2, 9.6] },
  'living.jpg':      { mask: 'mask-living.png', wind: 1.5, horizon: .35, ripple: 1, plate: ['fire-in.jpg', 265, 335], fire: [363, 453, 44, 38] },
  'room.jpg':        { mask: 'mask-room.png', wind: 1.3 },
  'green.jpg':       { wind: 1.5 },
};

async function start(img, visible) {
  await img.decode().catch(() => {});
  const file = img.currentSrc.split('/').pop().split('?')[0], s = SCENES[file];
  if (!s) return;
  const base = img.currentSrc.slice(0, img.currentSrc.lastIndexOf('/') + 1);
  const [photo, mask, plate] = await Promise.all([bitmap(img.currentSrc), s.mask && bitmap(base + s.mask), s.plate && bitmap(base + s.plate[0])]);
  const W = photo.width, H = photo.height;
  let source = photo;
  if (plate) {
    source = document.createElement('canvas'); source.width = W; source.height = H;
    const c = source.getContext('2d'); c.drawImage(photo, 0, 0); c.drawImage(plate, s.plate[1], s.plate[2]);
  }
  const canvas = document.createElement('canvas'); canvas.className = 'moving'; canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return;
  const pr = gl.createProgram();
  gl.attachShader(pr, shader(gl, gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, shader(gl, gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  texture(gl, 0, source);
  if (mask) texture(gl, 1, mask);
  else { const c = document.createElement('canvas'); c.width = c.height = 2; const x = c.getContext('2d'); x.fillStyle = '#f00'; x.fillRect(0, 0, 2, 2); texture(gl, 1, c); }
  const u = n => gl.getUniformLocation(pr, n), uC = u('C'), uT = u('t');
  gl.uniform1i(u('I'), 0); gl.uniform1i(u('M'), 1); gl.uniform1f(u('A'), W / H);
  gl.uniform4fv(u('MT'), s.at || [0, 0, 1, 1]);
  gl.uniform4fv(u('F'), s.fire ? [s.fire[0] / W, s.fire[1] / H, s.fire[2] / W, s.fire[3] / H] : [0, 0, 0, 0]);
  gl.uniform4fv(u('K'), [s.wind || 0, s.horizon || .55, s.ripple || 0, s.basin || 0]);
  const fit = () => {
    const w = img.clientWidth, h = img.clientHeight, dpr = Math.min(devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); gl.viewport(0, 0, canvas.width, canvas.height);
    const k = Math.max(w / W, h / H), cw = w / k / W, ch = h / k / H;
    const [px, py] = getComputedStyle(img).objectPosition.split(' ').map(v => parseFloat(v) / 100);
    gl.uniform4f(uC, (1 - cw) * px, (1 - ch) * py, cw, ch);
  };
  fit();
  const scene = { draw(t) { gl.uniform1f(uT, t); gl.drawArrays(gl.TRIANGLES, 0, 3); }, visible, canvas };
  scene.draw(1); img.after(canvas);
  const size = new ResizeObserver(() => { fit(); scene.draw(performance.now() / 1000 % 3600); }); size.observe(img);
  canvas.addEventListener('webglcontextlost', () => { canvas.remove(); scenes.delete(scene); size.disconnect(); });
  scenes.add(scene);
  // 画面の幅が変わって別の写真に切り替わったら、作り直す
  img.addEventListener('load', () => { if (!img.currentSrc.includes(file)) { canvas.remove(); scenes.delete(scene); size.disconnect(); start(img, visible); } }, { once: true });
}
const scenes = new Set();
if (!still) {
  const watch = (sel, extra = () => true) => {
    const img = document.querySelector(sel); if (!img) return;
    let on = false, begun = false;
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      if (on && !begun) { begun = true; start(img, () => on && extra()).catch(e => console.warn('静止画のまま表示します', e)); }
    }, { rootMargin: '30%' });
    io.observe(img);
  };
  watch('.out img', () => !layered || walkProgress() < .56);
  watch('.in img', () => !layered || walkProgress() > .36);
  watch('.pair img[src$="green.jpg"]');
  watch('.end figure img');
  watch('.br-hero img');
  watch('.br-band img');
  const loop = now => {
    if (!document.hidden) for (const s of scenes) if (s.visible()) s.draw(now / 1000 % 3600);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
})();
