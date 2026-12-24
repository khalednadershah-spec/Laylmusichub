/* LAY-L — I Guess the Fortune Teller Was Right…
   Card effects: one small WebGL canvas visits whichever card you are looking at.
   Every card has its own shader, built from its own illustration (nothing is redrawn).
   Also: the crystal-ball opening (the ball's video seen through moving refraction, the title surfacing). */
(function () {
  'use strict';
  const FX = (window.FTFX = { ok: false });
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const VERT = 'attribute vec2 p;varying vec2 vUv;void main(){vUv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const LIB = `
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p*=2.03;a*=.5;}return v;}
vec2 rot(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}
`;
  const HEAD = `precision highp float;varying vec2 vUv;
uniform sampler2D uTex;uniform sampler2D uAux;uniform vec2 uImg;uniform vec2 uMouse;uniform vec4 uWin;
uniform float uTime,uHover,uLevel,uBass,uBeat,uClick,uSeed;
float AR;
${LIB}
float gauss(vec2 uv,vec2 c,float r){vec2 d=(uv-c)*vec2(AR,1.);return exp(-dot(d,d)/(r*r));}
float inWin(vec2 uv){vec2 a=smoothstep(uWin.xy,uWin.xy+.006,uv)*smoothstep(uWin.zw,uWin.zw-.006,uv);return a.x*a.y;}
vec2 clampWin(vec2 q){return clamp(q,uWin.xy+.003,uWin.zw-.003);}
vec4 tex(vec2 uv){return texture2D(uTex,uv);}
vec4 win(vec2 uv,vec2 q){return mix(texture2D(uTex,uv),texture2D(uTex,clampWin(q)),inWin(uv));}
`;
  const MAIN = 'void main(){AR=uImg.x/uImg.y;gl_FragColor=effect(vUv);}';

  /* ---- thirteen cards, thirteen behaviours (positions are measured on each card) ---- */
  const FXS = {
    /* I Boo — the phone lights up and buzzes when Casper calls, unannounced */
    boo: { rest: [0.52, 0.56], glsl: `
vec4 effect(vec2 uv){
  vec2 c=vec2(.52,.565);
  vec2 lp=rot((uv-c)*vec2(AR,1.),.2);
  vec2 dd=abs(lp)-vec2(.152,.30)+.03;float sdf=length(max(dd,0.))+min(max(dd.x,dd.y),0.)-.03;
  float phone=smoothstep(.04,-.01,sdf);
  float cyc=fract(uTime/3.4+uSeed);
  float ring=smoothstep(0.,.02,cyc)*(1.-smoothstep(.30,.34,cyc));
  ring=max(ring,uHover*.85);
  float buzz=ring*step(.5,fract(uTime*2.6));
  vec2 jit=vec2(sin(uTime*97.),cos(uTime*89.))*.0022*buzz*phone;
  vec4 col=win(uv,uv-jit);
  float glow=phone*(.05+.22*ring*(.65+.35*sin(uTime*9.))+.22*uBeat);
  col.rgb+=vec3(1.,.92,.80)*glow*col.a;
  float br=length((uv-vec2(.80,.785))*vec2(AR,1.));float ph=fract(uTime*1.3);
  col.rgb+=vec3(.45,1.,.75)*smoothstep(.006,0.,abs(br-(.032+.07*ph)))*(1.-ph)*ring*.9*col.a;
  return col;}` },

    /* II Frankenstein — the picture comes apart at the seams and stitches itself back with a jolt */
    frank: { rest: [0.5, 0.55], glsl: `
vec4 effect(vec2 uv){
  float yb=(uv.y-uWin.y)/(uWin.w-uWin.y);float bands=6.;
  float jag=(noise(vec2(uv.x*18.,floor(yb*bands)+3.))-.5)*.05;
  float bb=(yb+jag)*bands;float idx=floor(bb);float f=fract(bb);
  float dir=mod(idx,2.)<1.?-1.:1.;
  float cyc=fract(uTime/4.2+uSeed);float jolt=1.-smoothstep(0.,.1,cyc);
  float idle=.003+.003*sin(uTime*.8+idx);
  float apart=(idle+.032*uHover*(.55+.45*sin(uTime*1.3+idx)))*(1.-jolt)+uBeat*.008;
  vec2 off=vec2(dir*apart*(.6+.8*hash(vec2(idx,1.))),apart*.15*sin(idx*2.3));
  vec4 col=win(uv,uv-off);
  float seam=smoothstep(.025,0.,min(f,1.-f))*smoothstep(.25,.6,uHover+jolt);
  col.rgb=mix(col.rgb,col.rgb*.55,seam*.6*inWin(uv));
  col.rgb+=vec3(.55,1.,.45)*seam*(jolt*.55+uBeat*.3)*.45*inWin(uv)*col.a;
  return col;}` },

    /* III Frog in a Prince Suit — the bow tie breathes, and hops when you get close */
    frog: { rest: [0.53, 0.62], glsl: `
vec4 effect(vec2 uv){
  vec2 fc=vec2(.535,.635);float g=gauss(uv,fc,.17);
  float throat=gauss(uv,vec2(.535,.675),.07);float br=.5+.5*sin(uTime*6.3);
  vec2 q=fc+(uv-fc)/(1.+(.035+.06*uBass)*br*throat);
  float hp=fract(uTime/2.4+uSeed);float hop=hp<.22?sin(hp/.22*3.14159):0.;hop*=(.2+.8*uHover);
  float big=smoothstep(0.,.15,uClick)*(1.-smoothstep(.15,.55,uClick));
  q.y+=(hop*.024+big*.05)*g;q.x+=sin(uTime*1.3)*.002*g;
  return win(uv,q);}` },

    /* IV Witch Blair — a glass lens follows you; her shadow ripples like heat */
    witch: { rest: [0.42, 0.52], glsl: `
vec4 effect(vec2 uv){
  vec2 m=uMouse;vec2 d=(uv-m)*vec2(AR,1.);float r=length(d);float R=.17;
  float lens=(1.-smoothstep(0.,R,r))*(.18+.82*uHover);
  vec2 refr=-(uv-m)*lens*.34;
  float zone=smoothstep(.38,.6,uv.x)*smoothstep(.24,.34,uv.y);
  vec4 base=tex(uv);float dark=clamp(1.2-dot(base.rgb,vec3(.4,.4,.2))*2.,0.,1.);
  vec2 turb=(vec2(fbm(uv*5.+vec2(0.,uTime*.18)),fbm(uv*5.+vec2(4.1,-uTime*.15)))-.5)*(.018+.02*uLevel)*zone*dark;
  vec2 q=uv+refr+turb;vec2 ca=refr*.25+vec2(.0015)*lens;
  vec4 col=vec4(texture2D(uTex,clampWin(q+ca)).r,texture2D(uTex,clampWin(q)).g,texture2D(uTex,clampWin(q-ca)).b,texture2D(uTex,clampWin(q)).a);
  col=mix(base,col,inWin(uv));
  float rim=smoothstep(R,R-.008,r)*smoothstep(R-.03,R-.008,r)*uHover;
  col.rgb+=vec3(1.,.95,.85)*rim*.22*col.a;
  return col;}` },

    /* V Bye Bye Birdie — the bird sings, and startles away from your hand */
    birdie: { rest: [0.85, 0.85], glsl: `
vec4 effect(vec2 uv){
  vec2 bc=vec2(.47,.53);float g=gauss(uv,bc,.23);
  vec2 dm=bc-uMouse;float dist=length(dm*vec2(AR,1.));
  vec2 away=normalize(dm+1e-4)*smoothstep(.45,.08,dist)*.03*uHover;
  float st=length(away)/.03;float fl=sin(uTime*46.)*.003*st;
  float bob=sin(uTime*2.6)*.003+uBeat*.008;
  float fly=smoothstep(0.,.25,uClick)*(1.-smoothstep(.45,1.1,uClick));
  vec2 off=(away+vec2(fl*.5,-bob-abs(fl))+vec2(.02,-.06)*fly)*g;
  vec2 hc=vec2(.755,.38);float hg=gauss(uv,hc,.075);
  vec2 hq=hc+rot(uv-hc,sin(uTime*5.)*.05*(.3+uLevel+uHover*.5));
  return win(uv,mix(uv,hq,hg)-off);}` },

    /* VI So Board — the planchette drifts on its own, and freezes when watched */
    board: { rest: [0.2, 0.2], glsl: `
vec4 effect(vec2 uv){
  vec2 pc=vec2(.47,.675);float g=gauss(uv,pc,.21);
  vec2 path=vec2(sin(uTime*.42+uSeed*6.28)*.045+sin(uTime*.9)*.01,sin(uTime*.29+1.7)*.028);
  float watched=smoothstep(.34,.12,length((uMouse-pc)*vec2(AR,1.)))*uHover;
  path*=(1.-watched);float tr=sin(uTime*31.)*.0012*(1.-watched);
  return win(uv,uv-(path+vec2(tr,0.))*g);}` },

    /* VII Blame the Moon — the moon goes through its phases; on hover, you choose the phase */
    moon: { rest: [0.5, 0.5], glsl: `
vec4 effect(vec2 uv){
  vec2 mc=vec2(.494,.513);float mr=.197;
  vec2 d=(uv-mc)*vec2(AR,1.);float r=length(d);
  float inMoon=smoothstep(mr,mr-.004,r);
  float ph=mix(sin(uTime*.22+uSeed*6.)*.92,clamp((uMouse.x-.5)*2.6,-1.1,1.1),uHover);
  float xn=d.x/mr,yn=d.y/mr;float lim=ph*sqrt(max(0.,1.-yn*yn));
  float shade=1.-smoothstep(lim-.08,lim+.08,xn);
  float cz=smoothstep(.6,.7,uv.y);
  vec2 q=uv+vec2((fbm(vec2(uv.y*9.,uTime*.12))-.5)*.012*cz+sin(uTime*.2)*.006*cz,0.);
  vec4 col=win(uv,q);
  col.rgb*=mix(1.,.3,shade*inMoon*.92);
  float halo=smoothstep(mr*1.45,mr,r)*(1.-inMoon);
  col.rgb+=vec3(1.,.93,.72)*halo*(.07+.3*uLevel+.25*uBeat)*inWin(uv)*col.a;
  return col;}` },

    /* VIII Friendship Autopsy — the photo opens along its stitches, layer by layer */
    autopsy: { rest: [0.5, 0.6], glsl: `
float tearX(float y){
  float x=y<.62?mix(.588,.606,smoothstep(.43,.62,y)):mix(.606,.654,smoothstep(.62,.86,y));
  return x+(noise(vec2(y*70.,2.))-.5)*.008;}
vec4 effect(vec2 uv){
  float photo=smoothstep(.40,.43,uv.y)*smoothstep(.875,.85,uv.y);
  float tx=tearX(uv.y);
  float sep=(.004+.022*uHover+.01*uBeat+.003*sin(uTime*.9))*photo;
  float side=uv.x<tx?-1.:1.;
  vec2 off=side<0.?vec2(-sep,sep*.35):vec2(sep,-sep*.25);
  vec2 par=(uMouse-.5)*.014*uHover*side;
  vec4 col=win(uv,uv-off-par*photo);
  float dx=uv.x-tx;float gap=sep*.95;
  if(abs(dx)<gap&&photo>.5){
    float k=uv.y*62.;float s=fract(k);float zig=(s-.5)*2.;
    float line=smoothstep(.0028,0.,abs(dx-zig*gap*sign(sin(floor(k)*1.7+.5))));
    col=vec4(mix(vec3(.04,.14,.15),vec3(.66,.09,.08),line),1.);
  }
  return col;}` },

    /* IX Costume Party — the mask turns to look at you; the pearls swing */
    costume: { rest: [0.5, 0.5], glsl: `
vec4 effect(vec2 uv){
  vec2 mc=vec2(.50,.50);float g=gauss(uv,mc,.30)*(1.-smoothstep(.6,.68,uv.y));
  vec2 m=uMouse-mc;
  float ang=(clamp(m.x,-.35,.35)*.22+sin(uTime*.7)*.02)*(.3+.7*uHover);
  vec2 q=mc+rot((uv-mc)*vec2(AR,1.),-ang*g)/vec2(AR,1.);
  q.y+=(sin(uTime*1.1)*.006+clamp(m.y,-.3,.3)*.03*uHover)*g;
  float pearls=smoothstep(.55,.63,uv.y)*(1.-smoothstep(.84,.88,uv.y));
  q.x+=sin(uTime*1.7-uv.y*7.)*(.006+.01*uHover+.012*uBass)*pearls;
  return win(uv,q);}` },

    /* X Self Protection — the eye behind the peephole follows you; the brass catches the light */
    selfprot: { rest: [0.5, 0.5], glsl: `
vec4 effect(vec2 uv){
  vec2 pc=vec2(.493,.493);float pr=.135;
  vec2 d=(uv-pc)*vec2(AR,1.);float r=length(d);
  float inside=smoothstep(pr,pr-.01,r);
  vec2 ec=vec2(.675,.522);float ge=gauss(uv,ec,.085)*inside;
  vec2 look=clamp((uMouse-ec)*.09,vec2(-.015,-.011),vec2(.015,.011));
  vec2 q=uv-look*ge;
  float fish=inside*(.08+.07*uHover);
  q=pc+(q-pc)*(1.-fish*(1.-r/pr));
  vec4 col=win(uv,q);
  float ring=smoothstep(pr+.05,pr+.02,r)*smoothstep(pr-.005,pr+.01,r);
  float ang=atan(d.y,d.x);float sw=mod(uTime*.8,6.2832)-3.1416;
  float sweep=smoothstep(.4,0.,abs(ang-sw));
  col.rgb+=vec3(1.,.85,.5)*ring*sweep*(.12+.38*uHover)*col.a;
  return col;}` },

    /* XI Why Are You Behaving Like This? — the tied feet keep trying to walk */
    why: { rest: [0.5, 0.5], glsl: `
vec4 effect(vec2 uv){
  float sp=1.5+2.6*uHover+uLevel*1.5;float ph=uTime*sp;
  float l=max(0.,sin(ph*3.14159));float rr=max(0.,-sin(ph*3.14159));
  vec2 q=uv;
  q.y+=l*.017*gauss(uv,vec2(.29,.74),.16);
  q.y+=rr*.017*gauss(uv,vec2(.80,.66),.14);
  q+=vec2(-.006*l+.006*rr,.005*(l+rr))*gauss(uv,vec2(.52,.60),.10);
  float st=smoothstep(0.,.2,uClick)*(1.-smoothstep(.3,.9,uClick));
  q=vec2(.5,.8)+rot(q-vec2(.5,.8),st*.045);
  return win(uv,q);}` },

    /* XII If I Never Met You — the two faces in the palm drift apart, and meet when you come close */
    never: { rest: [0.9, 0.2], glsl: `
vec4 effect(vec2 uv){
  vec2 mid=vec2(.545,.56);
  float near=mix(.5+.5*sin(uTime*.45+uSeed*6.),smoothstep(.42,.06,length((uMouse-mid)*vec2(AR,1.))),uHover);
  float apart=(1.-near)*.028;
  vec2 q=uv;
  q.x+=apart*gauss(uv,vec2(.432,.553),.075);
  q.x-=apart*gauss(uv,vec2(.654,.566),.075);
  vec4 col=win(uv,q);
  float meet=smoothstep(.75,1.,near);
  col.rgb+=vec3(1.,.78,.5)*gauss(uv,mid,.06)*meet*(.18+.2*uBeat)*col.a;
  return col;}` },

    /* XIII The Phase — her shadow has a mind of its own, and reaches for you */
    phase: { rest: [0.2, 0.34], aux: (location.pathname.includes('/ft/') ? '' : 'ft/') + 'fx-phase.webp', glsl: `
vec4 effect(vec2 uv){
  vec2 P=vec2(.356,.618);
  vec2 pull=clamp(uMouse-vec2(.24,.36),vec2(-.2,-.2),vec2(.22,.16))*(.25+.75*uHover);
  vec2 sway=vec2(sin(uTime*.7+uSeed*6.),sin(uTime*.53))*.010;
  float wTop=clamp((P.y-uv.y)/.40,0.,1.);
  float wDist=smoothstep(.03,.28,length((uv-P)*vec2(AR,1.)));
  vec2 d=(pull+sway+vec2(0.,-uBass*.012))*wTop*wDist;
  vec4 orig=tex(uv);vec3 bg=texture2D(uAux,vec2(uv.x,uv.y*.5)).rgb;float here=texture2D(uAux,vec2(uv.x,.5+uv.y*.5)).r;
  float green=smoothstep(.02,.07,orig.g-max(orig.r,orig.b));
  float fg=1.-max(here,green);
  vec2 sq=clampWin(uv-d);float s=texture2D(uAux,vec2(sq.x,.5+sq.y*.5)).r;vec4 sc=tex(sq);
  vec4 layer=mix(vec4(bg,1.),vec4(sc.rgb,1.),s);
  vec4 col=mix(layer,orig,fg);
  return mix(orig,col,inWin(uv));}` },
  };
  const KEYS = ['boo', 'frank', 'frog', 'witch', 'birdie', 'board', 'moon', 'autopsy', 'costume', 'selfprot', 'why', 'never', 'phase'];
  FX.keyFor = (i) => KEYS[i];

  /* ---------------------------------------------------------------- the engine */
  let gl = null, canvas = null, buf = null;
  const progs = {}, texCache = new Map();
  let cur = null, raf = 0, last = 0, visible = true;
  const S = { m: [0.5, 0.5], mt: [0.5, 0.5], hov: 0, hovT: 0, click: 99, seed: Math.random(), time: 0 };

  function make() {
    if (reduce) return false;
    canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    try { gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false }) || canvas.getContext('experimental-webgl'); } catch (e) { gl = null; }
    if (!gl) return false;
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); FX.ok = false; stop(); }, false);
    return true;
  }
  function shader(type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn('[fx] shader', gl.getShaderInfoLog(s)); return null; }
    return s;
  }
  function program(key) {
    if (progs[key]) return progs[key];
    const v = shader(gl.VERTEX_SHADER, VERT), f = shader(gl.FRAGMENT_SHADER, HEAD + FXS[key].glsl + MAIN);
    if (!v || !f) return null;
    const p = gl.createProgram(); gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('[fx] link', gl.getProgramInfoLog(p)); return null; }
    const u = {}; ['uTex', 'uAux', 'uImg', 'uMouse', 'uWin', 'uTime', 'uHover', 'uLevel', 'uBass', 'uBeat', 'uClick', 'uSeed'].forEach((n) => (u[n] = gl.getUniformLocation(p, n)));
    progs[key] = { p, u, a: gl.getAttribLocation(p, 'p') };
    return progs[key];
  }
  function loadImg(src) {
    return new Promise((res, rej) => { const im = new Image(); im.decoding = 'async'; im.onload = () => res(im); im.onerror = rej; im.src = src; });
  }
  /* upload a copy resampled to the canvas size: crisp lines without mipmaps */
  function upload(img, w, h, premult) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, w, h);
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premult); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }

  /* attach the canvas to a card: host = positioned box over the card image */
  FX.attach = async function (host, src, index, opts = {}) {
    if (!FX.ok) return;
    const key = KEYS[index]; if (!key) return;
    if (cur && cur.host === host) return;
    const token = {}; FX._token = token;
    const prog = program(key); if (!prog) return;
    let img, aux = null;
    try { img = await loadImg(src); if (FXS[key].aux) aux = await loadImg(FXS[key].aux); } catch (e) { return; }
    if (FX._token !== token) return;
    const r = host.getBoundingClientRect(); const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(2, Math.round(r.width * dpr)), h = Math.max(2, Math.round(r.height * dpr));
    canvas.width = w; canvas.height = h; canvas.classList.remove('live');
    if (cur && cur.tex) { gl.deleteTexture(cur.tex); if (cur.aux) gl.deleteTexture(cur.aux); }
    host.appendChild(canvas);
    const ar = img.naturalWidth / img.naturalHeight;
    cur = {
      host, key, prog, index, ar,
      tex: upload(img, w, h, true), aux: aux ? upload(aux, w, h, false) : null,
      win: index === 12 ? [0.088, 0.122, 0.912, 0.878] : [0.095, 0.116, 0.905, 0.882],
      rest: FXS[key].rest, playing: !!opts.playing,
    };
    S.mt = cur.rest.slice(); S.m = cur.rest.slice(); S.click = 99;
    if (opts.hover) S.hovT = 1;
    requestAnimationFrame(() => canvas.classList.add('live'));
    start();
  };
  FX.detach = function (host) {
    if (!cur || (host && cur.host !== host)) return;
    canvas.classList.remove('live');
    const was = cur; setTimeout(() => { if (cur === was) { stop(); if (canvas.parentNode) canvas.parentNode.removeChild(canvas); gl.deleteTexture(was.tex); if (was.aux) gl.deleteTexture(was.aux); cur = null; } }, 380);
  };
  FX.current = () => (cur ? cur.host : null);
  FX.hover = function (on) { S.hovT = on ? 1 : 0; };
  FX.pointer = function (x, y) {
    if (!cur) return;
    const r = cur.host.getBoundingClientRect();
    const u = (x - r.left) / r.width, v = (y - r.top) / r.height;
    if (u >= -0.05 && u <= 1.05 && v >= -0.05 && v <= 1.05) { S.mt = [u, v]; S.hovT = 1; } else { S.hovT = 0; }
  };
  FX.click = function () { S.click = 0; };

  function start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible && cur) start(); });

  function frame(now) {
    raf = 0; if (!cur || !visible) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now; S.time += dt; S.click += dt;
    if (S.hovT === 0) { const t = S.time * 0.35; S.mt = [cur.rest[0] + Math.cos(t) * 0.06, cur.rest[1] + Math.sin(t * 1.3) * 0.05]; }
    const k = 1 - Math.pow(0.0015, dt), kh = 1 - Math.pow(0.02, dt);
    S.m[0] += (S.mt[0] - S.m[0]) * k; S.m[1] += (S.mt[1] - S.m[1]) * k; S.hov += (S.hovT - S.hov) * kh;
    const A = window.FTAudio || { level: 0, bass: 0, beat: 0 };
    const live = cur.playing && A.on;
    const P = cur.prog;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(P.p); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(P.a); gl.vertexAttribPointer(P.a, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, cur.tex); gl.uniform1i(P.u.uTex, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, cur.aux || cur.tex); gl.uniform1i(P.u.uAux, 1);
    gl.uniform2f(P.u.uImg, cur.ar, 1); gl.uniform2f(P.u.uMouse, S.m[0], S.m[1]);
    gl.uniform4f(P.u.uWin, cur.win[0], cur.win[1], cur.win[2], cur.win[3]);
    gl.uniform1f(P.u.uTime, S.time); gl.uniform1f(P.u.uHover, S.hov); gl.uniform1f(P.u.uClick, S.click); gl.uniform1f(P.u.uSeed, S.seed);
    gl.uniform1f(P.u.uLevel, live ? A.level : 0); gl.uniform1f(P.u.uBass, live ? A.bass : 0); gl.uniform1f(P.u.uBeat, live ? A.beat : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    raf = requestAnimationFrame(frame);
  }
  FX.setPlaying = function (on) { if (cur) cur.playing = on; };
  FX.ok = make();

  /* ---------------------------------------------------------------- the opening: crystal ball + title */
  FX.gate = function (cv, video, titleImg) {
    if (reduce) return null;
    let g; try { g = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true }); } catch (e) { g = null; }
    if (!g) return null;
    const vs = (() => { const s = g.createShader(g.VERTEX_SHADER); g.shaderSource(s, VERT); g.compileShader(s); return s; })();
    const fsrc = `precision highp float;varying vec2 vUv;
uniform sampler2D uVid,uTitle;uniform vec2 uRes,uMouse;uniform vec3 uBall;uniform vec4 uTR;uniform float uTime,uEmerge,uExpand,uVidOk;
${LIB}
void main(){
  vec2 p=vUv*uRes;vec4 o=vec4(0.);
  float R=uBall.z;vec2 d=(p-uBall.xy)/R;float r=length(d);
  if(r<1.){
    float z=sqrt(1.-r*r);vec2 q=d*(.80+.20*z);
    float a=(1.-r)*.35*sin(uTime*.13)+uExpand*2.2*(1.-r);q=rot(q,a);
    q+=(vec2(fbm(q*1.8+uTime*.05),fbm(q*1.8-uTime*.045+5.))-.5)*(.06+uExpand*.35);
    q+=(uMouse-uBall.xy)/R*.035*(1.-r);
    vec2 vuv=q*.5/1.04+.5;float ca=.002+.008*r*r+uExpand*.014;
    vec3 c=vec3(texture2D(uVid,vuv+d*ca).r,texture2D(uVid,vuv).g,texture2D(uVid,vuv-d*ca).b)*1.3*uVidOk;
    c+=vec3(.98,.85,.6)*pow(1.-z,4.)*.22;
    float al=smoothstep(1.,.985,r)*(1.-smoothstep(.5,.95,uExpand));
    o=vec4(c*al,al);
  }
  vec2 tp=(p-uTR.xy)/uTR.zw;
  if(tp.x>0.&&tp.y>0.&&tp.x<1.&&tp.y<1.){
    float am=1.-uEmerge;
    vec2 w=vec2(fbm(tp*vec2(6.,3.)+uTime*.25),fbm(tp*vec2(6.,3.)+7.-uTime*.25))-.5;
    vec2 lc=vec2(.5+.28*sin(uTime*.7),.5);
    vec2 tq=tp+w*.2*am+(tp-lc)*.22*am*am;float ca2=.014*am+.002;
    vec4 t=texture2D(uTitle,tq);t.r=texture2D(uTitle,tq+vec2(ca2,0.)).r;t.b=texture2D(uTitle,tq-vec2(ca2,0.)).b;
    t*=smoothstep(0.,.55,uEmerge)*(1.-smoothstep(0.,.3,uExpand));
    o=o+t*(1.-o.a);
  }
  gl_FragColor=o;}`;
    const fs = g.createShader(g.FRAGMENT_SHADER); g.shaderSource(fs, fsrc); g.compileShader(fs);
    if (!g.getShaderParameter(fs, g.COMPILE_STATUS)) { console.warn('[gate]', g.getShaderInfoLog(fs)); return null; }
    const pr = g.createProgram(); g.attachShader(pr, vs); g.attachShader(pr, fs); g.linkProgram(pr);
    if (!g.getProgramParameter(pr, g.LINK_STATUS)) return null;
    const U = {}; ['uVid', 'uTitle', 'uRes', 'uMouse', 'uBall', 'uTR', 'uTime', 'uEmerge', 'uExpand', 'uVidOk'].forEach((n) => (U[n] = g.getUniformLocation(pr, n)));
    const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
    const loc = g.getAttribLocation(pr, 'p');
    function mk() { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); ['TEXTURE_MIN_FILTER', 'TEXTURE_MAG_FILTER'].forEach((k) => g.texParameteri(g.TEXTURE_2D, g[k], g.LINEAR)); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0])); return t; }
    const tv = mk(), tt = mk();
    let titleOk = false, vidOk = 0;
    const setTitle = () => { g.bindTexture(g.TEXTURE_2D, tt); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, titleImg); titleOk = true; };
    if (titleImg.complete && titleImg.naturalWidth) setTitle(); else titleImg.addEventListener('load', setTitle, { once: true });
    const st = { emerge: 0, expand: 0, mouse: [0, 0], ball: [0, 0, 1], tr: [0, 0, 1, 1], t0: performance.now(), raf: 0, running: true };
    function frame(now) {
      st.raf = 0; if (!st.running) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      if (video.readyState >= 2) { g.bindTexture(g.TEXTURE_2D, tv); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); try { g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, video); vidOk = 1; } catch (e) { vidOk = 0; } }
      g.viewport(0, 0, w, h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
      g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, b); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
      g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, tv); g.uniform1i(U.uVid, 0);
      g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, tt); g.uniform1i(U.uTitle, 1);
      g.uniform2f(U.uRes, w, h); g.uniform2f(U.uMouse, st.mouse[0] * dpr, st.mouse[1] * dpr);
      g.uniform3f(U.uBall, st.ball[0] * dpr, st.ball[1] * dpr, st.ball[2] * dpr);
      g.uniform4f(U.uTR, st.tr[0] * dpr, st.tr[1] * dpr, st.tr[2] * dpr, st.tr[3] * dpr);
      g.uniform1f(U.uTime, (now - st.t0) / 1000); g.uniform1f(U.uEmerge, titleOk ? st.emerge : 0); g.uniform1f(U.uExpand, st.expand); g.uniform1f(U.uVidOk, vidOk);
      g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
      st.raf = requestAnimationFrame(frame);
    }
    st.raf = requestAnimationFrame(frame);
    return {
      st,
      stop() { st.running = false; if (st.raf) cancelAnimationFrame(st.raf); const ext = g.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext(); },
    };
  };
})();
