// engine.js: layers, camera, light, water shader, small drawing vocabulary.
const W = 1920, H = 1080, PITCH = 820, ROOM_H = 760;
const X0 = 190, X1 = 1730;              // interior walls
const HA = 1480, HB = 1640;             // hatch in every floor
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d'); };
const S = mk(W, H), P = mk(W, H), C = mk(W, H), L = mk(W / 2, H / 2), G = mk(W / 2, H / 2), TMP = mk(420, 520);
const { sin, cos, PI, abs, min, max, floor, exp, hypot, atan2, sqrt } = Math, TAU = PI * 2;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lin = (a, b, x) => clamp((x - a) / (b - a));
const outBack = k => { k = clamp(k) - 1; return 1 + 2.7 * k * k * k + 1.7 * k * k; };
const hash = n => { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - floor(x); };
const noise = x => { const i = floor(x), f = x - i; return mix(hash(i), hash(i + 1), f * f * (3 - 2 * f)) * 2 - 1; };
const BEAT = 60 / 132, B0 = .27273;
const beatPhase = t => ((t - B0) / BEAT) - floor((t - B0) / BEAT);
const pulse = (t, k = 6) => exp(-beatPhase(t) * k);
// piecewise-eased scalar track: [[t, v], ...]
const track = (ks, t, ease = 1) => {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) {
    let k = (t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0]); if (ease) k = k * k * (3 - 2 * k);
    return mix(ks[i - 1][1], ks[i][1], k);
  }
  return ks[ks.length - 1][1];
};
// --- waves: must match the shader
let NOW = 0, AMP = 5;
const wave = (x, t = NOW) => AMP * (sin(x * .0062 + t * 1.7) * .9 + sin(x * .0131 - t * 2.3) * .55 + sin(x * .0277 + t * 3.1) * .25);

// --- drawing vocabulary
// eased radii can round to -1e-14; canvas throws on that
for (const [k, ids] of [['ellipse', [2, 3]], ['arc', [2]]]) { const f = CanvasRenderingContext2D.prototype[k]; CanvasRenderingContext2D.prototype[k] = function (...a) { for (const i of ids) a[i] = Math.max(0, a[i]); return f.apply(this, a); }; }
const rr = (c, x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (f) { c.fillStyle = f; c.fill(); } };
const rect = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
const circ = (c, x, y, r, f, ry) => { c.beginPath(); c.ellipse(x, y, max(0, r), max(0, ry ?? r), 0, 0, TAU); c.fillStyle = f; c.fill(); };
const line = (c, pts, w, s, cap = 'round') => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.lineWidth = w; c.strokeStyle = s; c.lineCap = cap; c.lineJoin = 'round'; c.stroke(); };
const poly = (c, pts, f) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = f; c.fill(); };
// closed smooth blob through points
const blob = (c, p, f) => { const n = p.length, m = i => [(p[i % n][0] + p[(i + 1) % n][0]) / 2, (p[i % n][1] + p[(i + 1) % n][1]) / 2]; c.beginPath(); c.moveTo(...m(0)); for (let i = 1; i <= n; i++) c.quadraticCurveTo(...p[i % n], ...m(i)); c.fillStyle = f; c.fill(); };
const text = (c, s, x, y, size, f, font = 'Gochi', al = 'center') => { c.font = `${size}px ${font}`; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = f; c.fillText(s, x, y); };
const at = (c, x, y, fn, rot = 0, sx = 1, sy = sx) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (sx !== 1 || sy !== 1) c.scale(sx, sy); fn(c); c.restore(); };
// radial light, additive
const glow = (c, x, y, r, col, a = 1) => { if (a <= 0 || r <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(.35, `rgba(${col},${a * .5})`); g.addColorStop(.7, `rgba(${col},${a * .13})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };

// --- GL composite
const out = document.getElementById('c'); out.width = W; out.height = H;
const gl = out.getContext('webgl', { preserveDrawingBuffer: true, antialias: false });
const VS = `attribute vec2 p; varying vec2 uv; void main(){ uv=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;
const FS = `precision highp float; varying vec2 uv;
uniform sampler2D sc, li, gw; uniform vec4 cam; uniform float t, lvl, amp, blue, fade, storm; uniform vec2 inside;
float h2(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }
float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float wv(float x){ return amp*(sin(x*.0062+t*1.7)*.9+sin(x*.0131-t*2.3)*.55+sin(x*.0277+t*3.1)*.25); }
vec3 shade(vec2 u, vec2 w){ 
  float g=n2(w*.045)*.5+n2(w*.17)*.3+n2(w*vec2(.9,.5))*.2;      // gouache: brush density
  vec3 s=texture2D(sc,u).rgb, l=texture2D(li,u).rgb;
  s*=s; s*=.80+.40*g; 
  return s*(l*l*2.7+l*.10); }
float caus(vec2 p){ float a=0.; for(int i=0;i<3;i++){ float k=float(i); p+=vec2(sin(p.y*1.3+t*(.7+.2*k)+k),cos(p.x*1.1-t*(.6+.1*k)+k*2.)); a+=1./(.35+abs(sin(p.x+t*.3)+cos(p.y-t*.2))*3.2);} return a/3.; }
void main(){
  vec2 px=vec2(uv.x*1920.,(1.-uv.y)*1080.)-vec2(960.,540.);
  float cr=cos(cam.w), sr=sin(cam.w); vec2 q=vec2(cr*px.x+sr*px.y,-sr*px.x+cr*px.y)/cam.z; vec2 w=q+cam.xy;
  float d=w.y-(-lvl+wv(w.x));
  // the cut faces of the house stay dry-looking
  float fy=-w.y; float solid=0.;
  if(fy<=-60.) solid=1.; else if(fy>-70. && fy<4925. && w.x>150. && w.x<1770.){ float m=mod(fy+60.,820.); if((m<60. && (w.x<1480.||w.x>1640.)) || w.x<190. || w.x>1730.) solid=1.; }
  vec2 u=uv; float under=smoothstep(-1.5,1.5,d*cam.z);
  if(d>0.){ float k=min(1.,d/60.)*(1.-solid); u+=vec2(sin(w.y*.021+t*2.1)+.5*sin(w.y*.053-t*3.),.7*cos(w.x*.018+t*1.6))*k*vec2(.0021,.0028)*cam.z; }
  vec3 c=shade(u,w);
  vec3 em=texture2D(gw,u).rgb; em*=em;
  // under water
  float dep=1.-exp(-max(d,0.)/900.);
  vec3 deep=mix(vec3(.030,.185,.190),vec3(.012,.055,.105),dep);
  float ca=caus(w*.011)*exp(-max(d,0.)/520.);
  vec3 lum=texture2D(li,u).rgb; lum*=lum;
  vec3 wc=c*mix(mix(vec3(.50,1.02,1.0),vec3(.26,.66,.80),dep),vec3(.58,.98,.90),clamp(lum*1.25,0.,1.)*dep)*(.84+ca*.7+dep*.35*pow(n2(w*.006+vec2(t*.25,-t*.18)),2.))*(1.+.22*dep)+deep*(.45+mix(1.5,.5,dep)*lum)*(1.+.35*n2(vec2(w.x*.004-w.y*.002,t*.25)));
  float ray=pow(n2(vec2(w.x*.009+w.y*.0035+t*.12,3.)),3.)*exp(-max(d,0.)/600.); wc+=vec3(.10,.30,.27)*ray*(.35+lum);
  wc=mix(wc,c*.8+deep*.12,solid*.9); if(fy<-60.) wc=c;
  c=mix(c,wc,under);
  // top surface, seen slightly from above, reflecting the room
  float bw=15.+storm*8.; float b=clamp((-d)/bw,0.,1.);
  if(d<0. && d>-bw && solid<.5){ vec2 ru=uv+vec2(sin(w.x*.05+t*3.)*.004,(bw+d)*cam.z*7./1080.); vec3 r=shade(clamp(ru,0.,1.),w); vec3 rl=texture2D(li,uv).rgb; c=mix(r*.55+vec3(.05,.24,.23)*(.35+rl*rl*1.6),c,smoothstep(.75,1.,b)*.7); }
  float e=exp(-pow(abs(d)*cam.z/2.2,2.))*(1.-solid*.8); c+=vec3(.50,.82,.74)*e*(.16+lum*.9);
  c+=em*1.5;
  // the blues
  float y=dot(c,vec3(.25,.6,.15)); c=mix(c,vec3(.10,.22,.85)*y*1.9+vec3(.004,.012,.06),blue);
  c*=1.-.33*dot(uv-.5,uv-.5)*2.;
  c=c*(1.+c*.18)/(1.+c*.55); c=pow(max(c,0.),vec3(1./2.1));
  c+=(h2(px+fract(t)*91.)-.5)*.022;
  gl_FragColor=vec4(c*fade,1.);
}`;
const sh = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
const U = n => gl.getUniformLocation(prog, n);
const texs = ['sc', 'li', 'gw'].map((n, i) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.uniform1i(U(n), i); return t; });
gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
function composite(cam, o) {
  [S, L, G].forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, texs[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, x.canvas); });
  gl.uniform4f(U('cam'), cam.x, -cam.h, cam.z, cam.rot); gl.uniform1f(U('t'), o.t); gl.uniform1f(U('lvl'), o.level); gl.uniform1f(U('amp'), AMP);
  gl.uniform1f(U('blue'), o.blue || 0); gl.uniform1f(U('fade'), o.fade ?? 1); gl.uniform1f(U('storm'), o.storm || 0);
  gl.viewport(0, 0, W, H); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish();
}
function setCam(c, cam, k = 1) { c.setTransform(k, 0, 0, k, 0, 0); c.translate(W / 2, H / 2); c.rotate(cam.rot); c.scale(cam.z, cam.z); c.translate(-cam.x, cam.h); }
