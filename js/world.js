// Renderer, light, sky and materials. The world is drawn on a small pixel grid, cel-shaded, then inked.
import * as THREE from 'three';
import { ramp } from './pix.js';
export { THREE };

Math.hypot = (x, y, z = 0) => Math.sqrt(x * x + y * y + z * z); // the built-in one is slow and makes garbage, and this is called thousands of times a frame
export const Q = { tier: 2 };                      // 0 phone, 1 modest, 2 full
{
  const m = matchMedia('(pointer:coarse)').matches, small = Math.min(innerWidth, innerHeight) < 600;
  Q.touch = m; Q.tier = m || small ? 0 : ((navigator.hardwareConcurrency || 4) >= 8 ? 2 : 1);
  const f = new URLSearchParams(location.search).get('q'); if (f) Q.tier = +f;
}
export const U = {
  uTime: { value: 0 }, uLamp: { value: 1 }, uRoom: { value: new THREE.Color() }, uSky: { value: new THREE.Color() }, uGround: { value: new THREE.Color() }, uGL: { value: null }, uGS: { value: null }, uWind: { value: 1 }, uFire: { value: 1 },
  uCut: { value: new THREE.Vector4(0, 0, 0, 0) }, uSunW: { value: new THREE.Vector3(0, 1, 0) }, uSunC: { value: new THREE.Color() }, uRim: { value: 1 }, uIn: { value: .42 },
  uSnow: { value: 0 }, uWet: { value: 0 }, uLeaf: { value: new THREE.Vector2(0, 0) }, // snow lying, how wet it is, and leaves: [autumn, winter]
};
/** the weather, as far as light is concerned. weather.js moves these */
export const WX = { cloud: 0, dark: 0, fog: 0, flash: 0 };
export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(42, 1, 0.15, 1800);
export let renderer;

/* ---------- one job per material ----------
   Three.js rebuilds its idea of a material whenever the next thing drawn with it is a different kind of object, and rewires a shape's buffers whenever two
   sets of copies share it. Both happened hundreds of times a frame. So each kind gets its own twin, which reads everything live from the original
   (change the original's colour and the twin has changed too), and each set of copies gets its own thin wrapper round the same buffers. */
export function tidy(root) {
  const kinds = new Map(), used = new Set(); root.traverse(o => {
    if (!o.isMesh || !o.geometry) return; const g = o.geometry, sig = (o.isInstancedMesh ? 1 : 0) + (o.instanceColor ? 2 : 0) + (g.attributes.color?.itemSize === 4 ? 4 : 0);
    if (!Array.isArray(o.material)) { const m = o.material; let k = kinds.get(m); if (!k) kinds.set(m, k = { [sig]: m }); if (!k[sig]) { const t = k[sig] = Object.create(m); Object.defineProperty(t, 'id', { value: new THREE.Material().id }); } o.material = k[sig]; }
    if (o.isInstancedMesh) { if (used.has(g)) { const w = new THREE.BufferGeometry(); w.attributes = g.attributes; w.index = g.index; w.groups = g.groups; w.boundingBox = g.boundingBox; w.boundingSphere = g.boundingSphere; w.drawRange = g.drawRange; o.geometry = w; } else used.add(g); }
  });
}
/* ---------- pixels ----------
   One fixed, small buffer. It never changes size while you look at it, so nothing can blink. */
export const PX = { w: 4, h: 4, size: 3, on: true, fine: 1, auto: 0 }; // fine: 0 chunky, 1 normal, 2 fine
const ROWS = [330, 440, 680];
let rtS, rtB1, rtB2, quad, qScene, qCam, mFinal, mBlur, mBright;
const FS = `varying vec2 v; void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}`;
export function initRenderer(canvas) {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.toneMapping = THREE.NoToneMapping; renderer.info.autoReset = false; renderer.debug.checkShaderErrors = /[?&]debug/.test(location.search); renderer.setPixelRatio(1);
  const dt = new THREE.DepthTexture(4, 4); dt.type = THREE.UnsignedIntType; rtS = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: dt }); rtS.texture.minFilter = rtS.texture.magFilter = THREE.LinearFilter;
  const o = { type: THREE.HalfFloatType, depthBuffer: false }; rtB1 = new THREE.WebGLRenderTarget(4, 4, o); rtB2 = new THREE.WebGLRenderTarget(4, 4, o);
  qScene = new THREE.Scene(); qCam = new THREE.Camera(); quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; qScene.add(quad);
  const M = (u, f) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: FS, fragmentShader: f, depthTest: false, depthWrite: false, toneMapped: false });
  mBright = M({ t: { value: null }, p: { value: new THREE.Vector2() } }, `varying vec2 v; uniform sampler2D t; uniform vec2 p; void main(){vec3 c=vec3(0.); for(int i=-1;i<=1;i+=2)for(int j=-1;j<=1;j+=2) c+=min(texture2D(t,v+vec2(i,j)*p).rgb,vec3(5.)); c*=.25; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(1.15,2.2,l),1.);}`);
  mBlur = M({ t: { value: null }, p: { value: new THREE.Vector2() } }, `varying vec2 v; uniform sampler2D t; uniform vec2 p; void main(){vec3 c=texture2D(t,v).rgb*.2; for(int i=1;i<=5;i++){float w=.19-.03*float(i); c+=(texture2D(t,v+p*float(i)).rgb+texture2D(t,v-p*float(i)).rgb)*w;} gl_FragColor=vec4(c,1.);}`);
  // ink: 1/depth is flat across any flat surface, so its second difference finds edges and folds exactly
  mFinal = M({ t: { value: null }, d: { value: dt }, b: { value: rtB1.texture }, p: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2(.1, 1000) }, k: { value: 1 }, tint: { value: new THREE.Vector4(0, 0, 0, 0) }, ink: { value: 1 } }, `
    varying vec2 v; uniform sampler2D t,b; uniform highp sampler2D d; uniform vec2 p,nf; uniform float k,ink; uniform vec4 tint;
    float iz(vec2 q){float z=texture2D(d,q).r; return (1.-z)/nf.x+z/nf.y;}
    float by(vec2 q){vec2 a=mod(floor(q),4.); float x=a.x,y=a.y; float u=mod(x,2.)*2.+mod(x+y,2.)*3.; u=mod(x+y,2.)<.5?mod(x,2.)*1.:2.+mod(x,2.); float w=mod(floor(x/2.)+floor(y/2.),2.)<.5?mod(floor(x/2.),2.)*1.:2.+mod(floor(x/2.),2.); return (u*4.+w+.5)/16.-.5;}
    void main(){
      vec3 c=texture2D(t,v).rgb; float z=iz(v),l=iz(v-vec2(p.x,0.)),r=iz(v+vec2(p.x,0.)),u=iz(v+vec2(0.,p.y)),o=iz(v-vec2(0.,p.y));
      float D=1./z, e1=(z*2.-l-r)*D, e2=(z*2.-u-o)*D; float far=smoothstep(130.,24.,D);
      float edge=max(max((z-l),(z-r)),max((z-u),(z-o)))*D;                       // this pixel stands in front of a neighbour
      float sil=smoothstep(.05,.13,edge)*far*step(.0,max(e1,e2)); float fold=smoothstep(.012,.035,-min(e1,e2))*(1.-sil)*far, ridge=smoothstep(.006,.016,max(e1,e2))*(1.-sil)*far;
      c=mix(c,c*vec3(.20,.17,.34),sil*.82*ink); c=mix(c,c*vec3(.60,.56,.74),fold*.7*ink); c*=1.+ridge*.22*ink;
      c+=texture2D(b,v).rgb*k;
      c=mix(c,tint.rgb,tint.a); float m=max(c.r,max(c.g,c.b)); c*=1./max(1.,1.+(m-.86)*step(.86,m)*.62);                                      // soft shoulder keeps the hue
      float g=dot(c,vec3(.30,.55,.15)); c=max(vec3(0.),mix(vec3(g),c,1.16));
      c=mix(12.92*c,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(vec3(.0031308),c));
      c=floor(clamp(c+by(v/p)*.024,0.,1.)*30.+.5)/30.; gl_FragColor=vec4(c,1.);}`);
  return renderer;
}
export function sizePixels(cv, vw, vh) {
  const dpr = Math.min(devicePixelRatio || 1, 3), tall = vh > vw, fine = Math.max(0, PX.fine - PX.auto); let css = PX.on ? Math.max(fine > 1 ? 1 : 1.6, (tall ? vh / (ROWS[fine] * 1.2) : Math.min(vh / ROWS[fine], vw / (ROWS[fine] * 1.58)))) : Math.max(1, Math.min(vh / 720, vw / 1100)); if (PX.auto > PX.fine) css *= 1.35; const dev = Math.max(1, Math.round(css * dpr)); css = dev / dpr; PX.size = css;
  const w = Math.ceil(vw / css), h = Math.ceil(vh / css); cv.style.width = w * css + 'px'; cv.style.height = h * css + 'px'; if (w === PX.w && h === PX.h) return false; PX.w = w; PX.h = h; renderer.setSize(w, h, false); rtS.setSize(w, h); const a = Math.ceil(w / 2), b = Math.ceil(h / 2); rtB1.setSize(a, b); rtB2.setSize(a, b); mFinal.uniforms.p.value.set(1 / w, 1 / h); mBright.uniforms.p.value.set(.5 / w, .5 / h); return true;
}
const pass = (m, to) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(qScene, qCam); };
export const LENS = { bloom: .8 };
export const sceneTarget = () => rtS;
export function draw() {
  renderer.setRenderTarget(rtS); renderer.render(scene, camera);
  mBright.uniforms.t.value = rtS.texture; pass(mBright, rtB1); const a = 2 / PX.w, b = 2 / PX.h; mBlur.uniforms.t.value = rtB1.texture; mBlur.uniforms.p.value.set(a, 0); pass(mBlur, rtB2); mBlur.uniforms.t.value = rtB2.texture; mBlur.uniforms.p.value.set(0, b); pass(mBlur, rtB1);
  const u = mFinal.uniforms; u.t.value = rtS.texture; u.nf.value.set(camera.near, camera.far); u.k.value = LENS.bloom; pass(mFinal, null);
}
export const lens = () => mFinal.uniforms;

/* ---------- data ---------- */
export const A = 'assets/';
/** binary data travels deflated, as base64 inside .json, so any host serves it as plain data */
export async function bin(name, onP) {
  const r = await fetch(`${A}${name}.data.json`); if (!r.ok) throw new Error(name + ' ' + r.status); let s = ''; if (r.body && onP) { const rd = r.body.getReader(), d = new TextDecoder(); for (; ;) { const { done, value } = await rd.read(); if (done) break; s += d.decode(value, { stream: true }); onP(value.length); } } else s = await r.text();
  const b = JSON.parse(s).z; let u; if (Uint8Array.fromBase64) u = Uint8Array.fromBase64(b); else { const t = atob(b); u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); }
  return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
}
/** a picture that is fully decoded before the first frame, so nothing pops in later */
const waits = []; export const pictures = () => Promise.all(waits.splice(0));
export function tex(url, { srgb = false, flip = false } = {}) {
  const t = new THREE.Texture(); t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.generateMipmaps = srgb; t.minFilter = srgb ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  waits.push((async () => { const b = await fetch(url).then(r => { if (!r.ok) throw new Error(url); return r.blob(); }); try { t.image = await createImageBitmap(b, { imageOrientation: flip ? 'flipY' : 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch { t.image = await createImageBitmap(b); } t.needsUpdate = true; })()); return t;
}

/* ---------- light model ----------
   sun: three hard steps with live shadows. Shade: baked in Blender for the building, a warm room tone or the open sky for everything else. */
export const HOUSE = { a: [-17.9, 0, -5.9], b: [18.1, 3.7, 12.3], c: [-17.9, 4.25, 1.8], d: [4.2, 7.5, 12.3] };
const v3 = a => `vec3(${a.map(v => v.toFixed(2))})`;
export const GLSL = {
  common: `uniform float uTime,uLamp,uRim; uniform vec3 uSky,uGround,uRoom;
  float inB(vec3 p,vec3 a,vec3 b){vec3 e=max(a-p,p-b);return smoothstep(.25,-.05,max(e.x,max(e.y,e.z)));}
  vec3 hemi(vec3 n){return mix(uGround,uSky,n.y*.5+.5);}
  vec3 ambient(vec3 p,vec3 n){float i=max(inB(p,${v3(HOUSE.a)},${v3(HOUSE.b)}),inB(p,${v3(HOUSE.c)},${v3(HOUSE.d)}));return mix(hemi(n),uRoom*(.80+.30*n.y+.12*n.x),i);}`,
  cut: `uniform vec4 uCut; varying vec3 vW;
  float bay(vec2 q){vec2 a=mod(floor(q),2.),b=mod(floor(q*.5),2.); return (mod(a.x*2.+a.y*3.,4.)*4.+mod(b.x*2.+b.y*3.,4.)+.5)/16.;}`,
  // snow on whatever faces up, patchy until there's plenty, and everything a shade darker in the rain
  weather: `uniform float uSnow,uWet,uSn; varying vec2 vT;
  float wh(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.23);return fract(p.x*p.y);} float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+1.),f.x),f.y);}
  vec3 settle(vec3 c,vec3 w,float up,float o){ if(uSnow+uWet<=0.) return c; float u=smoothstep(.25,.6,up)*o; c*=1.-.30*uWet*u; if(uSnow>0.){float n=(wn(w.xz*1.1+w.y)*.55+wn(w.xz*.27)*.45)*.92,a=uSnow*uSn; c=mix(c,vec3(.80,.87,1.02)*(1.-.06*step(.9,wh(floor(w.xz*5.)))),smoothstep(n,n+.05,a)*u);} return c; }`,
  puddle: `if(uWet>0.&&uSn<.7){float pn=wn(vW.xz*.52+3.)*.8+wn(vW.xz*1.7)*.2,pd=smoothstep(.64,.67,pn)*uWet*(1.-uSnow); vec2 rp=vW.xz*2.2,ri=floor(rp),rf=fract(rp)-.5; float rh=wh(ri),ra=fract(uTime*1.4+rh*7.),rr=abs(length(rf)-ra*.45); outgoingLight=mix(outgoingLight,uSky*1.15+uSunC*.05+step(rr,.04)*(1.-ra)*uWet*.5*uSky,pd*.46);}`,
  leaf: `{float lu=dot(diffuseColor.rgb,vec3(.35,.55,.10)); if(uLeaf.x>0.) diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(1.5,.34,.08),vec3(1.7,.95,.10),fract(vColor.r*7.31+vColor.b*3.7))*lu,uLeaf.x*step(fract(vColor.g*5.3+vColor.b*9.1)*.9,uLeaf.x)); if(uLeaf.y>0.) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.22,.62,.50)*lu,uLeaf.y);}`,
  doCut: `if(uCut.w>0.){vec3 ab=uCut.xyz-cameraPosition; float L=length(ab); ab/=L; float t=dot(vW-cameraPosition,ab); if(t<L-uCut.w*.72&&vW.y>uCut.y-uCut.w*.42){float d=length(vW-cameraPosition-ab*t); if(smoothstep(uCut.w*.62,uCut.w,d)<bay(gl_FragCoord.xy)) discard;}}`,
};
/** self-lit things fade out of the camera's way like everything else */
export function selfLit(m, near) { m.onBeforeCompile = s => { s.uniforms.uCut = U.uCut; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', `#include <project_vertex>
      {vec4 lp=vec4(transformed,1.);
        #ifdef USE_INSTANCING
        lp=instanceMatrix*lp;
        #endif
        vW=(modelMatrix*lp).xyz;}`); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${GLSL.cut}`).replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${near ? GLSL.doCut.replace('t<L-uCut.w*.72', 't<L*.5') : GLSL.doCut}`); }; m.customProgramCacheKey = () => 'self' + (near ? 1 : 0); return m; }
/** patch a toon material into the light model. mode: lm (lightmap) | pr (room or open air, by position) | sk (open air) | gr (ground plane bake) */
export function lit(m, o = {}) {
  const { mode = 'pr', lm = null, lift = { value: 0 }, wind = 0, vtx = '', frag = '', cfrag = '', head = '', fhead = '', rim = .5, cut = true, uni = {}, inn = .1, snow = 1, leaf = 0 } = o; // snow: how readily it settles, 0 for things that move
  m.gradientMap = ramp; m.userData.lift = lift;
  m.onBeforeCompile = s => {
    for (const k of ['uTime', 'uLamp', 'uRoom', 'uSky', 'uGround', 'uGL', 'uGS', 'uWind', 'uFire', 'uCut', 'uSunW', 'uSunC', 'uRim', 'uSnow', 'uWet', 'uLeaf']) s.uniforms[k] = U[k]; s.uniforms.uIn = { value: inn }; s.uniforms.uSn = { value: snow }; Object.assign(s.uniforms, { uLift: lift }, uni); if (lm) { s.uniforms.uLA = { value: lm[0] }; s.uniforms.uLB = { value: lm[1] }; }
    const gr = mode === 'gr', L = mode === 'lm';
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      ${GLSL.common} uniform float uWind,uLift; varying vec3 vW; ${L ? 'attribute vec2 lmuv; varying vec2 vLM;' : gr ? '' : 'varying vec3 vIrr;'} ${snow ? 'varying vec2 vT;' : ''} ${head}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      ${wind ? `{vec3 ip=vec3(0.);
        #ifdef USE_INSTANCING
        ip=instanceMatrix[3].xyz;
        #endif
        float k=${wind.toFixed(3)}*uWind*max(0.,position.y); transformed.x+=k*(sin(uTime*1.5+ip.x*.4+position.y*.8)+.5*sin(uTime*3.1+position.z*2.+ip.z)); transformed.z+=k*.7*cos(uTime*1.3+ip.z*.5+position.x);}` : ''} ${vtx}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
      {vec4 lp=vec4(transformed,1.);vec3 ln=objectNormal;
        #ifdef USE_INSTANCING
        lp=instanceMatrix*lp; mat3 im=mat3(instanceMatrix); ln/=vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2])); ln=im*ln;
        #endif
        lp=modelMatrix*lp; ln=normalize(mat3(modelMatrix)*ln); vW=lp.xyz;
        ${L ? 'vLM=lmuv;' : gr ? '' : mode === 'pr' ? 'lp.y-=uLift; vIrr=ambient(lp.xyz,ln);' : 'vIrr=hemi(ln);'} ${!snow ? '' : L ? 'vT=vec2(ln.y,uLift);' : mode === 'pr' ? `vT=vec2(ln.y,1.-max(inB(lp.xyz,${v3(HOUSE.a)},${v3(HOUSE.b)}),inB(lp.xyz,${v3(HOUSE.c)},${v3(HOUSE.d)})));` : 'vT=vec2(ln.y,1.);'}}`);
    let f = s.fragmentShader.replace('#include <common>', `#include <common>
      ${GLSL.common} uniform float uFire,uIn; uniform vec3 uSunW,uSunC; ${cut ? GLSL.cut : 'varying vec3 vW;'} ${L ? 'uniform sampler2D uLA,uLB; varying vec2 vLM;' : gr ? 'uniform sampler2D uGL,uGS;' : 'varying vec3 vIrr;'}
      ${snow ? GLSL.weather : ''}
      vec3 sq(vec3 c,float m){return c*c*m;}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${cut ? cut === 'near' ? GLSL.doCut.replace('t<L-uCut.w*.72', 't<L*.5') : GLSL.doCut : ''}`)
      .replace('#include <map_pars_fragment>', `#include <map_pars_fragment>\n${fhead}`).replace('#include <map_fragment>', `#include <map_fragment>\n${cfrag}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${leaf ? GLSL.leaf : ''}${snow ? `{float o=${L ? `1.-max(inB(vW-vec3(0.,vT.y,0.),${v3(HOUSE.a)},${v3(HOUSE.b)}),inB(vW-vec3(0.,vT.y,0.),${v3(HOUSE.c)},${v3(HOUSE.d)}))` : 'vT.y'}; diffuseColor.rgb=settle(diffuseColor.rgb,vW,vT.x,o);}` : ''}`)
      .replace('#include <lights_fragment_maps>', `
      vec3 bk=${L ? 'min(sq(texture2D(uLA,vLM).rgb,4.)*uLamp,vec3(1.25,1.0,.80))+max(sq(texture2D(uLB,vLM).rgb,1.3),vec3(.14))*uSky+uRoom*uIn' : gr ? 'vec3(0.)' : 'vIrr'};
      ${gr ? `{vec2 g=vec2((vW.x+32.)/64.,(vW.z+28.)/64.); vec2 e=smoothstep(vec2(0.),vec2(.12),g)*smoothstep(vec2(0.),vec2(.12),1.-g); float k=e.x*e.y; bk=min(sq(texture2D(uGL,g).rgb,4.)*uLamp*k,vec3(1.3,1.,.7))+uSky*mix(vec3(1.),sq(texture2D(uGS,g).rgb,1.3),k*.8);}` : ''}
      irradiance+=bk*PI;`)
      .replace('#include <opaque_fragment>', `${rim ? `{vec3 V=normalize(vViewPosition); float fr=1.-max(dot(V,normal),0.); outgoingLight+=diffuseColor.rgb*(bk+uSunC*.12)*smoothstep(.62,.72,fr)*${rim.toFixed(2)}*uRim;}` : ''} ${gr ? GLSL.puddle : ''} ${frag}\n#include <opaque_fragment>`);
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => [mode, snow ? 1 : 0, leaf, wind, rim, cut, vtx.length, frag.length, cfrag.length, head.length, fhead.length, frag.slice(0, 40), cfrag.slice(0, 40)].join('|');
  return m;
}
export const toon = (p, o) => lit(new THREE.MeshToonMaterial(p), o);

/* ---------- time of day: the real sun over Waukee, Iowa on June 21, in poster colours ---------- */
const D2R = Math.PI / 180, LAT = 41.60895 * D2R, JUNE = [23.44 * D2R, 13.292]; let [DEC, NOON] = JUNE; // CDT solar noon
/** which day's sun to use: a day of the year and the clock's offset from UTC in hours, or nothing for June 21 */
export function sunDay(d, off = -5) { if (d === undefined) { [DEC, NOON] = JUNE; return; } const b = (d - 81) / 365.24 * 2 * Math.PI; DEC = 23.44 * D2R * Math.sin(b); NOON = 12 + 93.87 / 15 + off - (9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b)) / 60; }
export function sunAt(h) {
  const H = (h - NOON) * 15 * D2R, s = Math.sin(LAT) * Math.sin(DEC) + Math.cos(LAT) * Math.cos(DEC) * Math.cos(H), el = Math.asin(s);
  const az = Math.atan2(-Math.sin(H) * Math.cos(DEC), Math.sin(DEC) * Math.cos(LAT) - Math.cos(DEC) * Math.sin(LAT) * Math.cos(H)); // from north, east +
  return { el: el / D2R, dir: new THREE.Vector3(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)) };       // scene: +X north, +Z east
}
const K = [
  // elevation, zenith, horizon, sun colour*power, shade, lamps, room tone
  [-20, [.030, .030, .170], [.150, .095, .380], [.10, .12, .30], [.15, .17, .46], 1.0, [.90, .70, .55]],
  [-9, [.045, .055, .290], [.480, .160, .460], [.10, .10, .26], [.20, .20, .52], 1.0, [.90, .70, .55]],
  [-4, [.110, .170, .600], [1.05, .400, .380], [.30, .12, .20], [.35, .32, .64], .92, [.90, .72, .57]],
  [0, [.150, .330, .850], [1.15, .640, .330], [1.7, .72, .30], [.45, .43, .68], .80, [.90, .74, .59]],
  [5, [.110, .400, .960], [1.10, .840, .520], [2.5, 1.62, .82], [.47, .52, .74], .66, [.90, .77, .62]],
  [14, [.060, .390, 1.00], [.700, .880, .980], [2.75, 2.25, 1.45], [.46, .57, .78], .52, [.90, .80, .67]],
  [32, [.035, .330, .980], [.500, .840, 1.00], [2.75, 2.5, 1.95], [.44, .58, .80], .42, [.90, .82, .70]],
  [75, [.030, .310, .960], [.460, .820, 1.00], [2.75, 2.6, 2.1], [.44, .58, .80], .40, [.90, .82, .71]]];
export const T = { h: 17, el: 5, lamp: 1, day: 1, night: 0 };
const mixA = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true; scene.add(sun, sun.target);
const skyU = { uSunD: { value: new THREE.Vector3(0, 1, 0) }, uZen: { value: new THREE.Vector3() }, uHor: { value: new THREE.Vector3() }, uSunC: U.uSunC, uEl: { value: 0 }, uTime: U.uTime, uCl: { value: 0 }, uFg: { value: new THREE.Vector4() } };
export const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: `varying vec3 vD; void main(){vD=normalize(position); vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww;}`,
  fragmentShader: `varying vec3 vD; uniform vec3 uSunD,uZen,uHor,uSunC; uniform float uEl,uTime,uCl; uniform vec4 uFg;
  float h(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.23);return fract(p.x*p.y);}
  void main(){vec3 d=normalize(vD);float y=max(d.y,0.),mu=dot(d,uSunD); float low=smoothstep(20.,-2.,uEl),az=dot(normalize(d.xz+1e-5),normalize(uSunD.xz+1e-5))*.5+.5;
    float g=1.-pow(1.-y,2.6); g=(floor(g*9.)+smoothstep(.35,.65,fract(g*9.)))/9.; vec3 hor=mix(uHor,mix(uHor*vec3(.6,.55,1.)+uZen*.3,uHor,az),low*.85); vec3 c=mix(hor,uZen,g);
    float see=1.-smoothstep(.35,.8,uCl), up=smoothstep(-.04,.02,uSunD.y)*see, a=acos(clamp(mu,-1.,1.)); c+=uSunC*.05*up*(1.-smoothstep(.10,.11,a))+uSunC*.05*up*(1.-smoothstep(.17,.18,a)); c=mix(c,vec3(3.2,2.7,1.5),up*(1.-smoothstep(.050,.054,a)));
    vec3 md=normalize(vec3(-.62,.42,.55)); float mo=acos(clamp(dot(d,md),-1.,1.)),nt=smoothstep(-1.,-6.,uEl)*see; float cr=(1.-smoothstep(.040,.043,mo)); c=mix(c,vec3(1.6,1.55,1.25),cr*nt); c+=vec3(.10,.10,.2)*(1.-smoothstep(.09,.10,mo))*nt;
    if(nt>0.&&d.y>.02){vec2 q=d.xz/(d.y+.4)*46.,s=floor(q);float r=h(s);vec2 f=abs(fract(q)-.5);float st=step(.965,r)*step(min(f.x,f.y),.07+.05*h(s+3.))*step(max(f.x,f.y),.16+.22*h(s+7.)*(.6+.4*sin(uTime*2.+r*90.)));c+=st*vec3(1.1,1.1,1.4)*nt*(1.-cr)*smoothstep(.02,.2,d.y);}
    if(d.y<0.)c=mix(hor,hor*.7,smoothstep(0.,-.25,d.y)); c=mix(c,uFg.rgb,uFg.a*(1.-.35*smoothstep(.1,.7,d.y))); gl_FragColor=vec4(c,1.);}` });
export const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 20), skyMat); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
scene.fog = new THREE.Fog(0x888888, 90, 900);
const lastSun = new THREE.Vector3(9, 9, 9);
export function setTime(h, force) {
  T.h = h; const s = sunAt(h); T.el = s.el; let i = 0; while (i < K.length - 2 && s.el > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], t = THREE.MathUtils.clamp((s.el - a[0]) / (b[0] - a[0]), 0, 1), k = a.map((v, j) => Array.isArray(v) ? mixA(v, b[j], t) : v + (b[j] - v) * t);
  { const c = WX.cloud, f = WX.flash, dk = 1 - .42 * WX.dark, grey = (v, k, t) => { const l = (v[0] * .3 + v[1] * .5 + v[2] * .2) * k; return mixA(v, [l * t[0], l * t[1], l * t[2]], c * .86).map((x, i) => x * dk + f * [.7, .75, 1][i]); }; k[1] = grey(k[1], 1.5, [.86, .97, 1.28]); k[2] = grey(k[2], .92, [.92, .98, 1.12]); k[3] = k[3].map(x => x * (1 - .80 * c)); k[4] = grey(k[4], 1.16, [.93, 1, 1.12]); k[5] = Math.max(k[5], .92 * WX.dark, .62 * c); }
  T.day = THREE.MathUtils.smoothstep(s.el, -4, 8); T.night = 1 - THREE.MathUtils.smoothstep(s.el, -6, 3);
  skyU.uSunD.value.copy(s.dir); skyU.uZen.value.set(...k[1]); skyU.uHor.value.set(...k[2]); U.uSunC.value.setRGB(...k[3]); skyU.uEl.value = s.el;
  U.uSky.value.setRGB(...k[4]); U.uGround.value.setRGB(k[4][0] * .62, k[4][1] * .60, k[4][2] * .58); U.uRoom.value.setRGB(...k[6]); T.lamp = k[5]; U.uLamp.value = k[5] * 5.2;
  const d = s.dir.clone(); if (d.y < .16) { d.y = .16; d.normalize(); } if (s.el < -3) d.set(-.55, .62, .52).normalize(); U.uSunW.value.copy(d); // after dusk the moon takes over
  const L = Math.max(...k[3], .001); sun.intensity = L; sun.color.setRGB(k[3][0] / L, k[3][1] / L, k[3][2] / L);
  scene.fog.color.setRGB(...mixA(k[2], k[1], .3)); skyU.uCl.value = WX.cloud; { const f = scene.fog.color; skyU.uFg.value.set(f.r, f.g, f.b, WX.fog); } if (force || lastSun.distanceTo(d) > .02) { lastSun.copy(d); sun.position.copy(d).multiplyScalar(140).add(sun.target.position); renderer.shadowMap.needsUpdate = true; }
}
export function initSunShadow() { const c = sun.shadow.camera, r = 46; c.left = -r; c.right = r; c.top = r; c.bottom = -r; c.near = 20; c.far = 260; const n = Q.tier ? 2048 : 1024; sun.shadow.mapSize.set(n, n); sun.shadow.bias = -.0006; sun.shadow.normalBias = .06; sun.shadow.radius = 1; sun.target.position.set(0, 0, 4); }
