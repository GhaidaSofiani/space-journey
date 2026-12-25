// المشهد ثلاثي الأبعاد: الشمس والقمر والأرض والنجوم
import * as T from './three.module.min.js';
import STARS from './stars.js';

export const RAD = Math.PI / 180;
const canvas = document.getElementById('gl');
export const gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
gl.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, .1, 400);
cam.position.z = 10;
export const view = { w: 1, h: 1, half: 10 * Math.tan(17.5 * RAD), wide: true };

const cache = {};
const lazy = (name, srgb) => cache[name] ??= tex(name, srgb);
async function tex(name, srgb = true) {
  const blob = await (await fetch('media/' + name)).blob();
  const t = new T.Texture(await createImageBitmap(blob, { imageOrientation: 'flipY' }));
  t.flipY = false; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter;
  if (srgb) t.colorSpace = T.SRGBColorSpace;
  t.needsUpdate = true; return t;
}

// نجوم حقيقية في مواقعها
const stars = (() => {
  const n = STARS.length / 4, p = new Float32Array(n * 3), c = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const [ra, de, m, bv] = STARS.slice(i * 4, i * 4 + 4), r = 150, cd = Math.cos(de * RAD);
    p.set([r * cd * Math.cos(ra * RAD), r * Math.sin(de * RAD), -r * cd * Math.sin(ra * RAD)], i * 3);
    const k = Math.min(1, Math.max(0, (bv + .2) / 1.6));
    c.set([.75 + .25 * k, .86 - .06 * k, 1 - .35 * k, Math.min(1, Math.pow(10, -.17 * (m - 1.4)) + .22)], i * 4);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('col', new T.BufferAttribute(c, 4));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { a: { value: 1 }, px: { value: gl.getPixelRatio() } },
    vertexShader: 'attribute vec4 col;varying vec4 v;uniform float px;void main(){v=col;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=(1.5+3.6*col.a*col.a)*px;}',
    fragmentShader: 'varying vec4 v;uniform float a;void main(){float d=length(gl_PointCoord-.5)*2.;float k=v.a*a*smoothstep(1.,.1,d);gl_FragColor=vec4(v.rgb*k,k);}', premultipliedAlpha: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
  const o = new T.Points(g, m); scene.add(o); return o;
})();

const V = 'varying vec2 u;varying vec3 n;varying vec3 p;void main(){u=uv;n=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
const blank = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true;
const sun = { value: new T.Vector3(-1, 0, 0) };

const sunMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { m: { value: blank }, a: { value: 1 } },
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec2 u;uniform sampler2D m;uniform float a;void main(){vec3 c=texture2D(m,u).rgb;float d=length(u-.5)*2.;
  float k=max(smoothstep(.858,.846,d),max(c.r,c.g));k*=smoothstep(1.,.93,d);gl_FragColor=vec4(c*a*smoothstep(1.,.93,d),k*a);
  #include <colorspace_fragment>
  }`, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
const sunDisc = new T.Mesh(new T.PlaneGeometry(2.353, 2.353), sunMat); // نصف قطر القرص = 1
scene.add(sunDisc);

const moonMat = new T.ShaderMaterial({ uniforms: { m: { value: blank }, s: sun, e: { value: new T.Vector3(0, 0, 0) }, k: { value: 1.25 } }, vertexShader: V, // e: ظل الأرض (س، ص، نصف قطره) لمشهد الخسوف
  fragmentShader: 'varying vec2 u;varying vec3 n;uniform sampler2D m;uniform vec3 s,e;uniform float k;void main(){vec3 N=normalize(n);float d=dot(N,s);vec3 c=texture2D(m,u).rgb*smoothstep(-.02,.5,d)*k;if(e.z>0.){float q=smoothstep(e.z*.96,e.z*1.04,length(N.xy-e.xy));c*=mix(vec3(.42,.12,.06),vec3(1.),q);}gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' });
const moon = new T.Mesh(new T.SphereGeometry(1, 96, 64), moonMat); scene.add(moon);

const rocky = () => { const m = new T.Mesh(moon.geometry, new T.ShaderMaterial({ uniforms: { m: { value: blank }, s: sun, e: { value: new T.Vector3() }, k: { value: 1.25 } }, vertexShader: V, fragmentShader: moonMat.fragmentShader })); scene.add(m); return m; };
const mercury = rocky(), venus = rocky();

const earthMat = new T.ShaderMaterial({ uniforms: { day: { value: blank }, night: { value: blank }, rel: { value: blank }, s: sun, eye: { value: cam.position } }, vertexShader: V,
  fragmentShader: `varying vec2 u;varying vec3 n;varying vec3 p;uniform sampler2D day,night,rel;uniform vec3 s,eye;
  void main(){vec3 N=normalize(n),E=normalize(eye-p);vec3 r=texture2D(rel,u).rgb;float cloud=smoothstep(.25,.95,r.b);
  vec2 q=vec2(1./2048.,1./1024.);float hx=texture2D(rel,u+vec2(q.x,0.)).r-texture2D(rel,u-vec2(q.x,0.)).r,hy=texture2D(rel,u+vec2(0.,q.y)).r-texture2D(rel,u-vec2(0.,q.y)).r;
  vec3 e=normalize(cross(vec3(0.,1.,0.),N)+1e-5),o=cross(N,e);vec3 B=normalize(N-(e*hx+o*hy)*1.3*(1.-cloud));
  float d=dot(N,s),b=dot(B,s);float lit=smoothstep(-.10,.16,d);
  vec3 g=texture2D(day,u).rgb;g=mix(g,vec3(.92),cloud*.85);
  float sp=pow(max(dot(reflect(-s,N),E),0.),110.)*(1.-smoothstep(.2,.7,r.g))*(1.-cloud);
  vec3 L=g*(.05+1.45*max(b,0.))+vec3(1.,.85,.65)*sp*.35;
  vec3 dusk=vec3(1.,.36,.12)*exp(-pow((d-.03)*20.,2.))*.075;
  vec3 k=texture2D(night,u).rgb;vec3 D=k*vec3(1.35,1.05,.72)*1.7*(1.-cloud*.6)+g*vec3(.010,.016,.032);
  vec3 c=mix(D,L,lit)+dusk;float f=pow(1.-max(dot(N,E),0.),3.2);c+=vec3(.28,.58,1.)*f*smoothstep(-.25,.5,d)*.85;
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }` });
const globe = new T.Group(), ball = new T.Mesh(new T.SphereGeometry(1, 160, 96), earthMat); globe.add(ball);
const airMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.BackSide, uniforms: { s: sun, c: { value: new T.Vector3() }, r: { value: 1 }, eye: { value: cam.position } }, vertexShader: V,
  fragmentShader: `varying vec3 n;varying vec3 p;uniform vec3 s,c,eye;uniform float r;void main(){vec3 d=normalize(p-eye);vec3 oc=c-eye;float h=length(cross(oc,d))/r;
  float a=pow(clamp((1.075-h)/.075,0.,1.),2.4)*step(.995,h);vec3 m=normalize(p-c);float l=smoothstep(-.3,.45,dot(m,s));a*=l*.9;gl_FragColor=vec4(vec3(.36,.66,1.)*a,a);}`,
  blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
const air = new T.Mesh(new T.SphereGeometry(1.09, 96, 64), airMat); globe.add(air); scene.add(globe);

// كوكب واحد يملأ المشهد في رحلة المجموعة الشمسية
const planet = rocky(), ringGeo = new T.RingGeometry(1.236, 2.327, 128, 1);
{ const p = ringGeo.attributes.position, u = ringGeo.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (Math.hypot(p.getX(i), p.getY(i)) - 1.236) / 1.091, .5); }
const ringMat = new T.MeshBasicMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false }), ring = new T.Mesh(ringGeo, ringMat);
ring.rotation.x = Math.PI / 2; const body = new T.Group(); scene.add(body); body.add(planet, ring);
let bodyName = '';
export const warm = name => lazy(`p-${name}.jpg`).catch(() => {}); // تحميل مسبق
export async function setPlanet(name) {
  if (bodyName === name) return; bodyName = name; ring.visible = false; planet.material.uniforms.m.value = blank;
  const t = await lazy(`p-${name}.jpg`); if (bodyName !== name) return; planet.material.uniforms.m.value = t;
  if (name === 'saturn') { ringMat.map = await lazy('ring.png'); ringMat.needsUpdate = true; ring.visible = bodyName === 'saturn'; }
}

// شبكة الطول والعرض
const at = (lon, lat, r = 1.004) => { const c = Math.cos(lat * RAD) * r; return [c * Math.cos(lon * RAD), Math.sin(lat * RAD) * r, -c * Math.sin(lon * RAD)]; };
const lines = (list, color, opacity, width) => {
  const v = []; for (const f of list) for (let i = 0; i < 120; i++) v.push(...f(i / 120), ...f((i + 1) / 120));
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  return new T.LineSegments(g, new T.LineBasicMaterial({ color, transparent: true, opacity }));
};
const par = lat => k => at(k * 360, lat), mer = lon => k => at(lon, k * 180 - 90), net = new T.Group();
net.add(lines([...Array(11)].map((_, i) => par(-75 + i * 15)).concat([...Array(24)].map((_, i) => mer(i * 15))), 0xffffff, .3));
for (const e of [0, .003, -.003]) net.add(lines([k => at(k * 360, e * 57, 1.005), k => at(e * 57, k * 180 - 90, 1.005)], 0xff7d3b, 1), lines([23.5, -23.5, 66.5, -66.5].map(par), 0xa9dcff, .8));
ball.add(net);

// مدار الأرض في رحلة الفصول
const axis = lines([k => [0, k * 3.2 - 1.6, 0]], 0xffffff, 1); globe.add(axis);
const path = lines([k => [Math.cos(k * 6.2832), 0, Math.sin(k * 6.2832)]], 0xffffff, .45); scene.add(path);

const NOISE = 'float hh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}float fb(vec3 p){return ns(p)*.5+ns(p*2.1)*.25+ns(p*4.3)*.13+ns(p*9.1)*.08+ns(p*19.)*.04;}';
// كوكب الطالبة: w نسبة الماء، c الحرارة من ٠ (متجمد) إلى ١ (ملتهب)
const genMat = new T.ShaderMaterial({ uniforms: { s: sun, w: { value: .5 }, c: { value: .5 }, eye: { value: cam.position } },
  vertexShader: V.replace('u=uv;', 'u=uv;o=position;').replace('varying vec3 p;', 'varying vec3 p;varying vec3 o;'),
  fragmentShader: `varying vec2 u;varying vec3 n;varying vec3 p;varying vec3 o;uniform vec3 s,eye;uniform float w,c;${NOISE}
  void main(){float h=fb(o*2.4+7.),lv=mix(.24,.74,w);float lat=abs(o.y),cold=c-lat*.42+(h-.5)*.25;
  vec3 land=mix(vec3(.34,.42,.16),vec3(.66,.47,.27),smoothstep(.45,.8,cold+h*.3));land=mix(land,vec3(.5,.13,.05),smoothstep(.8,1.05,c+h*.15));land*=.65+fb(o*9.)*.8;
  vec3 sea=mix(vec3(.02,.10,.22),vec3(.05,.26,.36),smoothstep(lv-.12,lv,h));
  vec3 g=mix(sea,land,smoothstep(lv-.006,lv+.006,h));g=mix(vec3(.84,.9,.95)*(.75+fb(o*7.)*.5),g,smoothstep(.12,.2,cold));
  float cl=smoothstep(.52,.72,fb(o*3.1+vec3(3.,1.,9.)))*w*(1.-smoothstep(.9,1.,c));g=mix(g,vec3(.95),cl*.8);
  vec3 N=normalize(n);float d=dot(N,s);float f=pow(1.-max(dot(N,normalize(eye-p)),0.),3.);
  gl_FragColor=vec4(g*(.02+1.2*smoothstep(-.05,.8,d))+mix(vec3(.3,.6,1.),vec3(1.,.45,.2),c)*f*smoothstep(-.2,.5,d)*.6,1.);
  #include <colorspace_fragment>
  }` });
const gen = new T.Mesh(moon.geometry, genMat); scene.add(gen);

// الصعود من سطح البحر إلى الفضاء: كل بكسل شعاع يُحسب تقاطعه مع كرة الأرض، فالانحناء حقيقي
const riseMat = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { h: { value: 0 }, look: { value: 0 }, asp: { value: 1 }, off: { value: new T.Vector2() }, t: { value: 0 }, day: earthMat.uniforms.day, rel: earthMat.uniforms.rel, sm: { value: 1 } },
  vertexShader: 'varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader: `varying vec2 q;uniform float h,look,asp,t,sm;uniform vec2 off;uniform sampler2D day,rel;${NOISE}
  void main(){vec2 k=(q-off)*vec2(asp,1.)*.4663;float a=look;vec3 d=normalize(vec3(k.x,-sin(a)+k.y*cos(a),cos(a)+k.y*sin(a)));
  float b=(1.+h)*d.y,c=h*(2.+h),D=b*b-c,km=h*6371.;vec3 col;
  float lo=b<0.?max(sqrt(max((1.+h)*(1.+h)*(1.-d.y*d.y),0.))-1.,0.):h;float den=exp(-lo*6371./13.);
  vec3 sky=mix(vec3(.31,.55,.74),vec3(.03,.17,.44),pow(clamp(d.y*1.5+.02,0.,1.),.55));
  sky=mix(sky,vec3(.30,.60,1.),smoothstep(20.,120.,km));col=sky*den;
  if(b<0.&&D>0.){float L=c/(-b+sqrt(D));vec3 P=vec3(0.,1.+h,0.)+L*d;P=normalize(P);
    float la=.436,lo2=.92;vec3 U=vec3(cos(la)*cos(lo2),sin(la),-cos(la)*sin(lo2)),E=vec3(-sin(lo2),0.,-cos(lo2)),N=cross(U,E);
    vec3 F=normalize(N*.5-E*.87),R=cross(F,U);vec3 W=U*P.y+R*P.x+F*P.z;
    vec2 uv=vec2(atan(-W.z,W.x)/6.28318+.5,asin(clamp(W.y,-1.,1.))/3.14159+.5);
    vec3 g=textureGrad(day,uv,vec2(.0002*(1.+km*.0004),0.),vec2(0.,.0004*(1.+km*.0004))).rgb;float cloud=smoothstep(.25,.95,texture2D(rel,uv).b)*smoothstep(6.,60.,km);
    g=mix(g,vec3(.92),cloud*.85);
    vec2 s=d.xz/max(-d.y,1e-5)*max(km*1000.,2.);float far=length(s);float wv=fb(vec3(s.x*.35,s.y*.12+t*.5,t*.35))*.6+fb(vec3(s*.03,t*.1))*.4;
    vec3 sea=mix(vec3(.02,.17,.27),vec3(.16,.42,.52),smoothstep(.3,.75,mix(wv,.5,smoothstep(150.,2600.,far))));
    g=mix(sea,g,smoothstep(1.,9.,km));
    float lit=mix(1.,max(dot(P,normalize(vec3(.45,.75,-.3))),0.)*1.35+.02,smoothstep(1500.,9000.,km));
    g*=lit*1.15;float hz=(1.-exp(-L*6371./(60.+km*1.6)))*exp(-km/900.)*.9;col=mix(g,vec3(.31,.55,.74)*exp(-km/500.)+vec3(.2,.45,.8)*(1.-exp(-km/500.)),hz);
    float rim=pow(1.-max(dot(P,-d),0.),4.);col+=vec3(.2,.45,.9)*rim*smoothstep(80.,600.,km)*.7*lit;}
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
  }` });
const rise = new T.Mesh(new T.PlaneGeometry(2, 2), riseMat); rise.frustumCulled = false; rise.renderOrder = -1; scene.add(rise);

// الحالة التي يرسمها المشهد: x و y بنسبة من نصف الشاشة، r بنسبة من نصف ارتفاعها
const spot = () => ({ x: 0, y: 0, r: 0 });
export const S = { sun: { ...spot(), a: 1 }, moon: spot(), mercury: spot(), venus: spot(), planet: spot(), gen: spot(), earth: spot(), sunLon: 203, utc: 9, tilt: 16, star: 1, sky: 0 };
// أوضاع خاصة ببعض المشاهد، تُمسح عند كل انتقال
export const X = { spin: null, net: false, orbit: null, rise: null, bodySpin: 0, water: .5, heat: .5, lean: 0, shade: null, moonLit: 1.25 };
const fresh = { ...X }; export const clearModes = () => Object.assign(X, fresh);

const put = (o, k) => { o.visible = k.r > .002; o.position.set(k.x * view.half * view.asp, k.y * view.half, 0); o.scale.setScalar(Math.max(k.r, .001) * view.half); };
export function spin() { return X.spin ?? S.sunLon + (S.utc - 12) * 15; }
const RX = new T.Vector3(1, 0, 0), RZ = new T.Vector3(0, 0, 1), qa = new T.Quaternion(), qb = new T.Quaternion(), LEAN = 24 * RAD;
export function draw() {
  put(sunDisc, S.sun); sunMat.uniforms.a.value = S.sun.a; sunDisc.position.z = -.5;
  put(moon, S.moon); moon.rotation.y = -1.7 + S.sky * .4; moonMat.uniforms.k.value = X.moonLit;
  if (X.shade) moonMat.uniforms.e.value.set(...X.shade); else moonMat.uniforms.e.value.z = 0;
  put(mercury, S.mercury); put(venus, S.venus); mercury.rotation.y = venus.rotation.y = S.sky * 3;
  put(body, S.planet); body.rotation.set(.32, 0, bodyName === 'saturn' ? -.22 : -.08); planet.rotation.y = X.bodySpin;
  put(gen, S.gen); gen.rotation.set(0, X.bodySpin, -X.lean * RAD, 'ZYX'); genMat.uniforms.w.value = X.water; genMat.uniforms.c.value = X.heat;
  put(globe, S.earth); globe.rotation.set(S.tilt * RAD, 0, 0); ball.rotation.y = spin() * RAD;
  sun.value.set(Math.cos(S.sunLon * RAD), 0, -Math.sin(S.sunLon * RAD));
  net.visible = X.net; axis.visible = path.visible = !!X.orbit;
  if (X.orbit) {
    const o = X.orbit, a = o.a * view.half * view.asp, c = new T.Vector3(o.x * view.half * view.asp, o.y * view.half, 0), g = o.turn * RAD;
    globe.position.set(a * Math.cos(g), 0, -a * Math.sin(g)).applyAxisAngle(RX, LEAN).add(c);
    globe.quaternion.copy(qa.setFromAxisAngle(RX, LEAN)).multiply(qb.setFromAxisAngle(RZ, -o.tilt * RAD));
    path.position.copy(c); path.scale.setScalar(a); path.quaternion.copy(qa); sun.value.copy(c).sub(globe.position).normalize();
  }
  airMat.uniforms.c.value.copy(globe.position); airMat.uniforms.r.value = globe.scale.x;
  rise.visible = !!X.rise; if (X.rise) { const u = riseMat.uniforms; u.h.value = X.rise.km / 6371; u.look.value = X.rise.look; u.asp.value = view.asp; u.off.value.set(X.rise.x, X.rise.y); u.t.value = X.rise.t; }
  stars.material.uniforms.a.value = S.star; stars.rotation.set(.3, 1.2 + S.sky, .1);
  gl.render(scene, cam);
}
const q = new T.Vector3(), nrm = new T.Vector3();
export function project(lon, lat) { // موقع المدينة على الشاشة
  const a = (lon + spin()) * RAD, c = Math.cos(lat * RAD);
  nrm.set(c * Math.cos(a), Math.sin(lat * RAD), -c * Math.sin(a)).applyAxisAngle(new T.Vector3(1, 0, 0), S.tilt * RAD);
  q.copy(nrm).multiplyScalar(globe.scale.x).add(globe.position);
  const facing = nrm.dot(new T.Vector3().copy(cam.position).sub(q).normalize());
  q.project(cam);
  return { x: (q.x + 1) / 2 * view.w, y: (1 - q.y) / 2 * view.h, on: facing > .12 };
}
export function size() {
  view.w = innerWidth; view.h = innerHeight; view.asp = view.w / view.h; view.wide = view.w > 820;
  gl.setSize(view.w, view.h, false); cam.aspect = view.asp; cam.updateProjectionMatrix();
}
export async function load() {
  size();
  sunMat.uniforms.m.value = await tex('sun.jpg');
  const rest = Promise.all([tex('earth-day.jpg'), tex('earth-night.jpg'), tex('earth-relief.jpg', false), tex('moon.jpg'), lazy('mercury.jpg'), lazy('venus.jpg')]).then(([a, b, c, d, e, f]) => {
    mercury.material.uniforms.m.value = e; venus.material.uniforms.m.value = f;
    earthMat.uniforms.day.value = a; earthMat.uniforms.night.value = b; earthMat.uniforms.rel.value = c; moonMat.uniforms.m.value = d;
  });
  return rest;
}
