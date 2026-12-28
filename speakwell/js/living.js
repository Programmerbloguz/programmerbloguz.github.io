// Living pictures: one painting and its depth map become a moving scene in a single WebGL shader.
// valley and city get drifting mist, a breathing sun and lit windows; arthur breathes, blinks and moves his jaw with the voice.
const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FRAG = `precision highp float;
uniform sampler2D img,dep;uniform vec2 res,foc,par;uniform float t,zoom,lvl,blink,show,fade,kind;uniform vec2 sun;
const vec2 S=vec2(1280.,720.);
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
vec3 pic(vec2 p){return texture2D(img,clamp(p/S,.001,.999)).rgb;}
void eye(inout vec2 p,vec2 c,mat2 R,out float line){vec2 e=R*(p-c);line=0.;float r=length(e/vec2(21.,11.5));if(r<1.){float y=mix(-11.,6.,blink);float lim=y*(1.-.35*(e.x/21.)*(e.x/21.));if(e.y<lim){float k=(e.y+11.5)/(lim+11.51);p=c+vec2(e.x,mix(-13.,-9.,k))*R;}line=smoothstep(2.2,.3,abs(e.y-lim))*smoothstep(1.,.75,r)*step(.15,blink);}}
void main(){
 vec2 uv=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/res;
 float k=max(res.x/S.x,res.y/S.y)*zoom;vec2 v=res/k;vec2 o=clamp(foc*S-v*.5,vec2(0.),S-v);vec2 p=o+uv*v;
 float d=texture2D(dep,p/S).r;p+=par*(d-.45);d=texture2D(dep,clamp(p/S,0.,1.)).r;
 vec3 c;
 if(kind<.5){
  vec2 nk=vec2(640.,440.);float w=smoothstep(.45,.8,d)*smoothstep(520.,300.,p.y);
  float an=(sin(t*.55)*.010+sin(t*.23+1.)*.008+lvl*.012*sin(t*2.1))*w;vec2 q=p-nk;p=nk+vec2(q.x*cos(an)-q.y*sin(an),q.x*sin(an)+q.y*cos(an));
  p.y+=sin(t*1.25)*1.3*smoothstep(.4,.7,d)+lvl*1.6*w*sin(t*5.);
  mat2 R=mat2(.94,.342,-.342,.94);
  float l1,l2;eye(p,vec2(556.,214.),R,l1);eye(p,vec2(645.,185.),R,l2);
  vec2 m=R*(p-vec2(633.,301.));float op=lvl*9.;float px=smoothstep(66.,14.,abs(m.x));float slit=0.;
  if(m.y>0.){float g=op*max(0.,1.-m.x*m.x/1150.);slit=smoothstep(-.6,1.2,g-m.y)*step(.6,g);p-=vec2(0.,op*px*smoothstep(104.,34.,m.y)*(1.-slit))*R;}
  c=pic(p);c=mix(c,mix(vec3(.62,.5,.46),vec3(.16,.03,.04),smoothstep(.0,3.2,m.y)),slit*.92);
  c=mix(c,vec3(.16,.06,.05),max(l1,l2)*.75);
  float glow=exp(-length((p-vec2(431.,318.))/vec2(120.,95.)));c+=vec3(.5,.22,.06)*glow*(.25+.2*n(vec2(t*1.7,2.)));
  float beam=smoothstep(.2,.0,abs(fract((p.x*.6+p.y)*.0012+.18)-.5)-.02);c+=vec3(.12,.16,.30)*beam*.12*fbm(p*.012+vec2(t*.12,-t*.05));
 }else{
  c=pic(p);
  float warm=smoothstep(.45,.75,c.r)*smoothstep(.36,.22,c.b)*step(170.,p.y);
  c+=c*warm*(.35*n(vec2(floor(p.x/9.)+floor(p.y/11.)*17.,t*.9))+.12*sin(t*3.+p.x));
  float mist=fbm(vec2(p.x*.0042-t*.045,p.y*.011+t*.012));mist*=fbm(vec2(p.x*.009+t*.03,p.y*.02));
  float band=smoothstep(130.,300.,p.y)*smoothstep(690.,420.,p.y);c=mix(c,vec3(.66,.76,.96),clamp(mist*band*(1.15-d)*1.25,0.,.72));
  float s=length((p-sun)/vec2(1.,.92));c+=vec3(1.,.62,.30)*(exp(-s/62.)*.55+exp(-s/240.)*.26)*(.85+.15*sin(t*.8));
  float dust=0.;for(int i=0;i<2;i++){float z=70.+float(i)*60.;vec2 g=p+vec2(t*(9.+float(i)*7.),-t*(6.+float(i)*4.));vec2 id=floor(g/z);vec2 f=fract(g/z)-.5-(vec2(h(id),h(id+9.))-.5)*.7;dust+=smoothstep(.022,.0,length(f))*step(.62,h(id+3.))*(.5+.5*sin(t*2.+h(id)*40.));}
  c+=vec3(1.,.85,.55)*dust*.8*smoothstep(80.,420.,p.y);
 }
 c+=(h(gl_FragCoord.xy+fract(t))-.5)*.035;
 gl_FragColor=vec4(c,1.);}`;
const SCENE = { arthur: { kind: 0, sun: [0, 0] }, valley: { kind: 1, sun: [964, 118] }, city: { kind: 1, sun: [1008, 128] } };
const still = matchMedia('(prefers-reduced-motion:reduce)');
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
export const all = new Set();
export class Living {
  // foc: point of the painting kept in the middle, drift: how far the camera travels sideways on its own
  constructor(box, name, o = {}) {
    Object.assign(this, { box, name, foc: [.5, .5], drift: 0, zoom: 1.04, fade: .62, max: 1.5, ...o }); this.level = 0; this.target = 0; this.talk = false; this.px = this.py = this.mx = this.my = 0; this.q = 1; this.t0 = performance.now(); this.nextBlink = 2600; this.show = 1;
    const flat = () => { this.c?.remove(); const i = new Image(); i.className = 'still'; i.alt = ''; i.src = `img/${name}.webp`; i.style.objectPosition = `${this.foc[0] * 100}% ${this.foc[1] * 100}%`; i.decode().then(() => { if (this.dead) return; box.append(i); void i.offsetWidth; box.classList.add('on'); }).catch(() => { }); };
    const c = this.c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); const g = this.g = c.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!g) return flat();
    const sh = (k, s) => { const x = g.createShader(k); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(x)); return x; };
    const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VERT)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FRAG)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return flat(); g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(p, 'a'), 2, g.FLOAT, false, 0, 0);
    this.u = new Proxy({}, { get: (o, k) => o[k] ??= g.getUniformLocation(p, k) });
    Promise.all([load(`img/${name}.webp`), load(`img/${name}-d.webp`)]).then(im => {
      if (this.dead) return; im.forEach((x, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, x); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); });
      const s = SCENE[name]; g.uniform1i(this.u.img, 0); g.uniform1i(this.u.dep, 1); g.uniform1f(this.u.kind, s.kind); g.uniform2f(this.u.sun, ...s.sun); box.append(c); this.ok = true; this.size(); this.draw(performance.now()); requestAnimationFrame(() => { if (this.dead) return; box.classList.add('on'); this.wake(); });
    }).catch(flat);
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(box); this.io = new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; this.wake(); }); this.io.observe(box);
    this.move = e => { this.mx = (e.clientX / innerWidth - .5) * 2; this.my = (e.clientY / innerHeight - .5) * 2; }; addEventListener('pointermove', this.move, { passive: true }); this.vis = () => this.wake(); document.addEventListener('visibilitychange', this.vis); all.add(this);
  }
  size() { if (!this.ok) return; const r = Math.min(this.max, devicePixelRatio || 1) * this.q, w = Math.round(this.box.clientWidth * r), h = Math.round(this.box.clientHeight * r); if (w && h && (w !== this.c.width || h !== this.c.height)) { this.c.width = w; this.c.height = h; this.g.viewport(0, 0, w, h); if (still.matches) this.draw(performance.now()); } }
  wake() { if (!this.ok || this.dead || this.on || document.hidden || this.seen === false) return; if (still.matches) { this.size(); return this.draw(performance.now()); } this.on = true; this.last = 0; const f = now => { if (this.dead || document.hidden || this.seen === false) { this.on = false; return; } this.draw(now); requestAnimationFrame(f); }; requestAnimationFrame(f); }
  draw(now) {
    const g = this.g, u = this.u, dt = this.last ? now - this.last : 16; this.last = now; const t = (now - this.t0) / 1000;
    // a phone that cannot keep up gets fewer pixels, not fewer frames
    this.avg = (this.avg || 16) * .96 + Math.min(80, dt) * .04; if (this.avg > 25 && this.q > .55 && t > 3) { this.q *= .82; this.avg = 16; this.size(); }
    this.px += (this.mx - this.px) * .05; this.py += (this.my - this.py) * .05;
    if (this.talk) this.target = this.meter ? this.meter() : Math.max(0, .42 + .4 * Math.sin(t * 13.1) + .3 * Math.sin(t * 7.7 + 1) + .22 * Math.sin(t * 21.3)) * (Math.sin(t * 1.9) > -.86 ? 1 : .1); else this.target = 0;
    this.level += (Math.min(1, this.target) - this.level) * (this.target > this.level ? .45 : .28);
    let b = 0; if (now - this.t0 > this.nextBlink) { const x = (now - this.t0 - this.nextBlink) / 190; b = x < 1 ? Math.sin(x * Math.PI) : 0; if (x >= 1) this.nextBlink = now - this.t0 + 1800 + Math.random() * 3600; }
    g.uniform2f(u.res, this.c.width, this.c.height); g.uniform2f(u.foc, this.foc[0] + Math.sin(t * .07) * this.drift, this.foc[1]); g.uniform2f(u.par, this.px * 16 + Math.sin(t * .31) * 7, this.py * 9 + scrollY * .06);
    g.uniform1f(u.t, t % 3600); g.uniform1f(u.zoom, this.zoom); g.uniform1f(u.lvl, this.level); g.uniform1f(u.blink, b); g.uniform1f(u.show, this.show); g.uniform1f(u.fade, this.fade); g.drawArrays(g.TRIANGLES, 0, 3);
  }
  stop() { this.dead = true; this.ro?.disconnect(); this.io?.disconnect(); removeEventListener('pointermove', this.move); document.removeEventListener('visibilitychange', this.vis); all.delete(this); this.g?.getExtension('WEBGL_lose_context')?.loseContext(); this.c?.remove(); }
}
// Every [data-living] box in the page gets its scene; boxes that left the page are switched off.
export function mount(root = document) {
  for (const l of [...all]) if (!l.box.isConnected) l.stop();
  root.querySelectorAll('[data-living]').forEach(b => { if (b.living) return; const d = b.dataset; b.living = new Living(b, d.living, { foc: (d.foc || '.5,.5').split(',').map(Number), drift: +d.drift || 0, zoom: +d.zoom || 1.04, fade: +d.fade || .62 }); });
}
