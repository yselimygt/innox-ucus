// Innox Koşu – yapı taşları: basit geometriler, kıvrılan dünya gölgelendiricileri, yüzey dokusu ve tabela atlası.
// Renk, bayt olarak karekökü alınmış doğrusal renktir; dördüncü bileşen yüzey türünü taşır (taş, kiremit, ahşap...).
import * as THREE from 'three';
import { BUK, rotaU as rota } from './rota.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const C = h => new THREE.Color(h);
// Tuvalden ekran kartına doğrudan kopya bazı telefonlarda simsiyah çıkıyor; sekme arka plandan dönünce tuval de boşalabiliyor.
// Bu yüzden pikseller belleğe okunur ve ham veri olarak yüklenir. Tarayıcı okumayı engelliyorsa tuval kullanılır.
const okunur = (() => { try { const t = document.createElement('canvas'); t.width = t.height = 2; const x = t.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#c86432'; x.fillRect(0, 0, 2, 2); const p = x.getImageData(0, 0, 2, 2).data; return Math.abs(p[0] - 200) < 9 && Math.abs(p[1] - 100) < 9 && Math.abs(p[2] - 50) < 9 && p[3] > 246; } catch { return false; } })();
export function tuvalDoku(w, h) {
  const t = document.createElement('canvas'); t.width = w; t.height = h; const x = t.getContext('2d', { willReadFrequently: true }); let d;
  if (okunur) { d = new THREE.DataTexture(new Uint8Array(w * h * 4), w, h); d.magFilter = THREE.LinearFilter; d.minFilter = THREE.LinearMipmapLinearFilter; d.generateMipmaps = true; d.flipY = true; } else d = new THREE.CanvasTexture(t);
  d.colorSpace = THREE.SRGBColorSpace; return { x, doku: d, yenile() { if (okunur) d.image.data = new Uint8Array(x.getImageData(0, 0, w, h).data.buffer); d.needsUpdate = true; } };
}
/** Bütün malzemelerin paylaştığı zaman ve gökyüzü değerleri. */
export const ORTAK = { saat: { value: 0 }, gece: { value: 0 }, gokA: { value: C('#27a9d8') }, gokB: { value: C('#c9f1ea') }, kar: { value: 0 }, sonbahar: { value: 0 }, bahar: { value: 0 }, islak: { value: 0 } };
export const TUR = { duz: 0, tas: 1, kiremit: 2, ahsap: 3, kaya: 4, yaprak: 5, parlak: 6, parke: 7, cim: 8 };

// ------------------------------------------------------------------ yüzey dokusu: R taş örgü, G kiremit, B tahta/kurşun, A gürültü
function yuzeyDokusu() {
  const N = 256, v = new Uint8Array(N * N * 4), r = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const gur = (x, y, k) => { const X = x / N * k, Y = y / N * k, i = Math.floor(X), j = Math.floor(Y), f = t => t * t * (3 - 2 * t), u = f(X - i), w = f(Y - j), g = (a, b) => r((a % k) + k * 7, b % k); return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - w) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * w; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const sira = y >> 5, kx = (x + (sira % 2) * 32) % N, blok = kx >> 6, dx = kx % 64, dy = y % 32, der = Math.min(dx, 63 - dx, dy, 31 - dy), n = gur(x, y, 6) * .45 + gur(x, y, 16) * .3 + gur(x, y, 48) * .25, o = (y * N + x) * 4;
    v[o] = 255 * (der < 1.5 ? .16 : .46 + r(blok, sira) * .2 + (n - .5) * .22);
    const t = x % 32 / 32, s = y % 42; v[o + 1] = 255 * Math.max(.05, Math.sin(t * Math.PI) * .62 + (s < 5 ? -.12 : .1) + (r(x >> 5, y / 42 | 0) - .5) * .16);
    v[o + 2] = 255 * (x % 32 < 2 ? .2 : .5 + (gur(x * 4 % N, y, 24) - .5) * .4); v[o + 3] = 255 * n;
  }
  const d = new THREE.DataTexture(v, N, N); d.wrapS = d.wrapT = THREE.RepeatWrapping; d.generateMipmaps = true; d.minFilter = THREE.LinearMipmapLinearFilter; d.magFilter = THREE.LinearFilter; d.anisotropy = 4; d.needsUpdate = true; return d;
}
export const DOKU = { value: yuzeyDokusu() };

// ------------------------------------------------------------------ gölgelendiriciler
const IZ = `#include <project_vertex>
 #ifdef USE_INSTANCING
  float wz = (modelMatrix*instanceMatrix*vec4(transformed,1.)).z;
 #else
  float wz = (modelMatrix*vec4(transformed,1.)).z;
 #endif
 mvPosition.xyz += kivrim(wz); gl_Position = projectionMatrix*mvPosition;`;
/** Dünyayı rotaya göre yana ve yukarı kıvırır; ek: kaynak metni değiştiren işlev. */
export function bukuk(m, ek) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, ORTAK, { rota, doku: DOKU }); s.vertexShader = BUK + s.vertexShader.replace('#include <project_vertex>', IZ);
    if (m.vertexColors) s.vertexShader = s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n vColor.rgb *= vColor.rgb;\n #ifdef USE_COLOR_ALPHA\n float tur = floor(vColor.a*255./20.+.5); vColor.a = 1.;\n #endif');
    ek?.(s);
  }; m.customProgramCacheKey = () => (ek ? ek.toString().length : 0) + m.type; return m;
}
const yuzey = isik => s => {            // yüzey dokusu, kenar ışığı, yaprak salınımı; zeminlerde önceden hesaplanmış gölge
  s.vertexShader = 'uniform float saat,kar,sonbahar,bahar; varying float vKar; varying vec4 vAg; varying vec2 vYu; varying float vPar;\n' + (isik ? 'attribute vec2 uv1; varying vec2 vIs;\n' : '\n') + s.vertexShader
    .replace('#include <begin_vertex>', `#include <begin_vertex>
      float ol = .33; vAg = vec4(0.,0.,0.,.1); vPar = .07;
      if(tur==1.){ol=.3;vAg=vec4(.55,0.,0.,.2);} else if(tur==2.){ol=.5;vAg=vec4(0.,.85,0.,.15);} else if(tur==3.){ol=.55;vAg=vec4(0.,0.,.7,.1);} else if(tur==4.){ol=.17;vAg=vec4(0.,0.,0.,.95);}
      else if(tur==5.){ol=.6;vAg=vec4(0.,0.,0.,.6);vPar=.16; float w=saat*1.7+position.x*.6+position.z*.4; transformed.x+=sin(w)*.035*position.y; transformed.z+=cos(w*.8)*.02*position.y;}
      else if(tur==6.){vAg=vec4(0.);vPar=.55;} else if(tur==7.){ol=.42;vAg=vec4(.42,0.,0.,.3);vPar=0.;} else if(tur==8.){ol=.21;vAg=vec4(0.,0.,0.,1.);vPar=0.;}
      float hs = fract(sin(dot(floor(position.xz*.24),vec2(12.9,78.2)))*43758.5);
      if(tur==5.){ if(vColor.g>vColor.r){ vColor.rgb=mix(vColor.rgb,mix(vec3(.8,.2,.02),vec3(.95,.55,.05),hs)*(.5+vColor.g),sonbahar*.88); if(hs>.55) vColor.rgb=mix(vColor.rgb,vec3(.95,.42,.58),bahar*.85); } vColor.rgb=mix(vColor.rgb,vec3(.4,.42,.36),kar*.3); }
      if(tur==8.) vColor.rgb=mix(vColor.rgb,vec3(.5,.36,.1),sonbahar*.5);
      vKar = tur==6.?0.:kar*smoothstep(.15,.7,normal.y);
      vYu = uv*ol;` + (isik ? 'vIs = uv1;' : ''));
  s.fragmentShader = 'uniform sampler2D doku; uniform vec3 gokA,gokB; varying float vKar; varying vec4 vAg; varying vec2 vYu; varying float vPar;\n' + (isik ? 'uniform sampler2D isikH; varying vec2 vIs;\n' : '\n') + s.fragmentShader
    .replace('#include <color_fragment>', `#include <color_fragment>
      diffuseColor.rgb *= 1. + dot(texture2D(doku, vYu) - .5, vAg);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.84,.89,.97), clamp(vKar*(.35+texture2D(doku, vYu*.7+.3).a*1.1),0.,.94));` + (isik ? 'float gl = texture2D(isikH, vIs).r; diffuseColor.rgb *= mix(vec3(.47,.53,.72), vec3(1.05), gl);' : ''))
    .replace('#include <opaque_fragment>', (isik ? '' : 'float kn = 1. - abs(dot(normalize(vNormal), normalize(vViewPosition))); outgoingLight = mix(outgoingLight, mix(gokB, gokA, .35), kn*kn*vPar);\n') + '#include <opaque_fragment>');
  if (isik) s.uniforms.isikH = isikHaritasi;
};
export const isikHaritasi = { value: null };
export const MAT = bukuk(new THREE.MeshLambertMaterial({ vertexColors: true }), yuzey(false));
export const ZEMIN = bukuk(new THREE.MeshLambertMaterial({ vertexColors: true }), yuzey(true)); ZEMIN.customProgramCacheKey = () => 'zemin';
export const PARLAK = bukuk(new THREE.MeshBasicMaterial({ vertexColors: true }), s => {
  s.vertexShader = 'varying float vK;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vK = 1.-abs(normalize(normalMatrix*mat3(instanceMatrix)*normal).z);'); s.fragmentShader = 'varying float vK;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, vec3(1.,.8,.24), pow(1.-vK, 2.5)*.75);\n#include <opaque_fragment>');
});
/** Ray döşeli yol: dokusu bölgeye göre değişir, gölgesi ışık haritasından gelir. */
export const yolMat = harita => { const m = bukuk(new THREE.MeshLambertMaterial({ map: harita }), s => {
  s.uniforms.isikH = isikHaritasi; s.vertexShader = 'attribute vec2 uv1; varying vec2 vIs;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vIs = uv1;');
  s.fragmentShader = 'uniform sampler2D isikH,doku; uniform float kar,islak; uniform vec3 gokB; varying vec2 vIs;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'float sg = smoothstep(.42,.62,texture2D(doku, vMapUv*vec2(.5,.55)).a); outgoingLight = mix(outgoingLight*(1.-islak*.28), gokB, islak*(.12+.34*sg)*pow(1.-abs(normalize(vViewPosition).y),2.));\n#include <opaque_fragment>').replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.84,.89,.97), kar*(.16+.62*smoothstep(.4,.6,texture2D(doku, vMapUv*vec2(1.,1.1)).a)));\n diffuseColor.rgb *= mix(vec3(.47,.53,.72), vec3(1.05), texture2D(isikH, vIs).r);');
}); m.customProgramCacheKey = () => 'yol'; return m; };
/** Pencereler: çerçeve, gökyüzü yansıması, perde; gece bir kısmının ışığı yanar. color.r = rastgele, color.g = vitrin mi. */
export const PENCERE = new THREE.ShaderMaterial({ uniforms: { ...ORTAK, rota, ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog) }, fog: true,
  vertexShader: `${BUK} attribute vec3 color; varying vec2 vU; varying vec3 vC; varying float vF;
    void main(){ vU=uv; vC=color; vec4 p=modelViewMatrix*vec4(position,1.); p.xyz+=kivrim((modelMatrix*vec4(position,1.)).z); vF=-p.z; gl_Position=projectionMatrix*p; }`,
  fragmentShader: `uniform vec3 gokA,gokB,fogColor; uniform float gece,fogNear,fogFar; varying vec2 vU; varying vec3 vC; varying float vF;
    void main(){ bool vit=vC.g>.5; vec2 q=abs(vU-.5)*2.; float kx=vit?abs(fract(vU.x*3.)-.5)*2.:q.x; float ay=vit?abs(vU.y-.74):abs(vU.y-.62);
      float cer=max(smoothstep(.8,.86,vit?max(kx+.06,q.y):q.x),max(smoothstep(.86,.9,q.y),max(smoothstep(.035,.02,ay),vit?0.:smoothstep(.06,.035,q.x))));
      float yan=step(vC.r,vit?.95:.62)*gece; vec3 cam=mix(gokB*.62,gokA*.5,vU.y)+.22*smoothstep(.12,.0,abs(fract(vU.x*.8+vU.y*.7+vC.r*3.)-.5)-.06);
      cam=mix(cam,vec3(.93,.86,.74)*(1.-gece*.7),vit?0.:step(.55,vC.r)*smoothstep(.34,.4,q.x)*.8);
      vec3 ic=mix(vec3(1.,.62,.24),vec3(1.,.86,.52),vU.y)*(vit?1.15:1.); if(vit) cam=mix(cam,vec3(.95,.66,.36),.3+.18*sin(vU.x*37.)*step(vU.y,.4));
      vec3 c=mix(mix(cam,ic,yan),(vit?vec3(.2,.13,.09):vec3(.93,.88,.78))*(1.-gece*.62),cer);
      c=mix(c,fogColor,smoothstep(fogNear,fogFar,vF)); gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }` });
/** Toplamalı ışık halesi: fenerler (gece) ve farlar (her zaman). color = renk, uv = merkez -1..1 */
export const haleMat = (gece = false) => { const guc = { value: 1 }; const m = new THREE.ShaderMaterial({ uniforms: { rota, guc }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  vertexShader: `${BUK} attribute vec3 color; varying vec2 vU; varying vec3 vC; void main(){ vU=uv*2.-1.; vC=color;
    #ifdef USE_INSTANCING
      vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.); p.xy+=position.xy*length(instanceMatrix[0].xyz); p.z+=.1; float wz=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).z;
    #else
      vec4 p=modelViewMatrix*vec4(position,1.); float wz=(modelMatrix*vec4(position,1.)).z;
    #endif
    p.xyz+=kivrim(wz); gl_Position=projectionMatrix*p; }`,
  fragmentShader: 'uniform float guc; varying vec2 vU; varying vec3 vC; void main(){ float d=max(0.,1.-length(vU)); gl_FragColor=vec4(vC,d*d*guc); }' }); m.guc = guc; return m; };

// ------------------------------------------------------------------ geometriler
const RENK = new Map(), TEMEL = new Map();
/** Sık kullanılan biçimleri bir kez üretir, sonra dizilerini kopyalar. */
function temel(ad, yap) { let q = TEMEL.get(ad); if (!q) TEMEL.set(ad, q = yap()); const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) { const a = q.attributes[k]; g.setAttribute(k, new THREE.BufferAttribute(a.array.slice(), a.itemSize)); } if (q.index) g.setIndex(q.index); return g; }
/** Köşeleri paylaşan küre: aynı görünüş, dört kat az köşe. */
function kureTemel(k) { const g = new THREE.IcosahedronGeometry(1, k); if (!k) return g; const p = g.attributes.position, n = new Map(), P = [], U = [], I = []; for (let i = 0; i < p.count; i++) { const a = [p.getX(i), p.getY(i), p.getZ(i)], s = a.map(v => Math.round(v * 1e4)).join(); let j = n.get(s); if (j === undefined) { n.set(s, j = P.length / 3); P.push(...a); U.push(g.attributes.uv.getX(i), g.attributes.uv.getY(i)); } I.push(j); } const y = new THREE.BufferGeometry(); y.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); y.setAttribute('normal', new THREE.Float32BufferAttribute(P, 3)); y.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); y.setIndex(I); return y; }
const OZEL = new Map();                  // renk -> yüzey türü
export const turVer = (tur, ...R) => R.forEach(r => OZEL.set(r, tur));
/** Rengi ve türü yazar; uv metre cinsindendir. */
export function boya(g, renk, tur = OZEL.get(renk) ?? 0, ku = 1, kv = 1) {
  let b = RENK.get(renk); if (!b) { const c = C(renk); RENK.set(renk, b = [c.r, c.g, c.b].map(v => Math.round(Math.sqrt(v) * 255))); }
  const n = g.attributes.position.count, a = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const j = i * 4; a[j] = b[0]; a[j + 1] = b[1]; a[j + 2] = b[2]; a[j + 3] = tur * 20; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 4, true)); const q = g.attributes.uv; if (q && (ku !== 1 || kv !== 1)) for (let i = 0; i < n; i++) q.setXY(i, q.getX(i) * ku, q.getY(i) * kv);
  if (!g.index) g.setIndex([...Array(n).keys()]); return g;
}
export function kutu(renk, w, h, d, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, tur) {
  const ds = d > 20 ? Math.ceil(d / 4) : 1, k = 4 * (ds + 1), g = new THREE.BoxGeometry(w, h, d, 1, 1, ds), q = g.attributes.uv; for (let i = 0; i < q.count; i++) { const f = Math.min(2, i / k | 0);   // uzun parçalar virajda kırılmasın diye bölünür
     q.setXY(i, q.getX(i) * (f ? w : d), q.getY(i) * (f === 1 ? d : h)); }
  if (rz) g.rotateZ(rz); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); return boya(g, renk, tur).translate(x, y, z);
}
export const silindir = (renk, r1, r2, h, x = 0, y = 0, z = 0, n = 10, rx = 0, rz = 0) => boya(temel('s' + r1 + ',' + r2 + ',' + h + ',' + n, () => new THREE.CylinderGeometry(r1, r2, h, n)).rotateX(rx).rotateZ(rz), renk, undefined, Math.max(1, Math.round(6.28 * r2)), h).translate(x, y, z);
export const koni = (renk, r, h, x = 0, y = 0, z = 0, n = 10, ry = 0) => boya(new THREE.ConeGeometry(r, h, n, 1, true).rotateY(ry), renk, undefined, Math.max(1, Math.round(6.28 * r)), h).translate(x, y, z);
export const kure = (renk, r, x = 0, y = 0, z = 0, k = 1, sy = 1, sz = 1) => boya(temel('k' + k, () => kureTemel(k)).scale(r, r * sy, r * sz), renk, undefined, 6 * r, 3 * r).translate(x, y, z);
export const kubbe = (renk, r, x = 0, y = 0, z = 0, sy = 1, n = 16) => boya(temel('b' + n, () => new THREE.SphereGeometry(1, n, 7, 0, Math.PI * 2, 0, Math.PI / 2)).scale(r, r * sy, r), renk, undefined, n * .9, r).translate(x, y, z);
export const halka = (renk, R, r, x = 0, y = 0, z = 0, rx = 0, ry = 0, n = 22) => boya(new THREE.TorusGeometry(R, r, 7, n).rotateX(rx).rotateY(ry), renk).translate(x, y, z);
/** Girintili yaprak kümesi: altı koyu, üstü açık. */
export function yaprak(renk, r, x, y, z, sy = 1, tohum = 1) {
  const g = temel('k1', () => kureTemel(1)).scale(r, r, r), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) / r, b = p.getY(i) / r, c = p.getZ(i) / r, k = 1 + .13 * Math.sin(a * 5 + tohum * 9) * Math.sin(b * 6 + tohum) + .1 * Math.sin(c * 7 + tohum * 5); p.setXYZ(i, a * r * k, b * r * k * sy, c * r * k); }
  boya(g, renk, TUR.yaprak, 5 * r, 3 * r); const c = g.attributes.color, n = g.attributes.normal; for (let i = 0; i < c.count; i++) { const k = .78 + .24 * n.getY(i); for (let j = 0; j < 3; j++) c.array[i * 4 + j] = Math.min(255, c.array[i * 4 + j] * k); } return g.translate(x, y, z);
}
/** Kırma çatı; mahya uzun kenar boyuncadır. */
export function cati(renk, w, h, d, x, y, z) {
  const u = Math.min(w, d) / 2, a = w / 2, b = d / 2, mx = a - u, mz = b - u, K = [[-a, 0, b], [a, 0, b], [a, 0, -b], [-a, 0, -b]], M = [[-mx, h, mz], [mx, h, mz], [mx, h, -mz], [-mx, h, -mz]], P = [], U = [], e = Math.hypot(u, h);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, L = Math.hypot(K[j][0] - K[i][0], K[j][2] - K[i][2]), m = Math.hypot(M[j][0] - M[i][0], M[j][2] - M[i][2]), s = (L - m) / 2; P.push(...K[i], ...K[j], ...M[j]); U.push(0, 0, L, 0, L - s, e); if (m > .01) { P.push(...K[i], ...M[j], ...M[i]); U.push(0, 0, L - s, e, s, e); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return boya(g, renk, TUR.kiremit).translate(x, y, z);
}
export function yuvarlak(renk, w, h, d, r, x = 0, y = 0, z = 0) {
  const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2);
  return boya(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 4 }), renk).translate(x, y, z - d / 2);
}
/** Sivri kemerli açıklığı olan duvar; +z'ye bakar, tabanı y=0. */
export function kemer(renk, w, h, d, aw, ah, x = 0, y = 0, z = 0, ry = 0) {
  const s = new THREE.Shape([[-w / 2, 0], [-w / 2, h], [w / 2, h], [w / 2, 0], [aw / 2, 0]].map(q => new THREE.Vector2(...q))), k = ah * .6;
  s.lineTo(aw / 2, k); s.quadraticCurveTo(aw / 2, k + (ah - k) * .7, 0, ah); s.quadraticCurveTo(-aw / 2, k + (ah - k) * .7, -aw / 2, k); s.lineTo(-aw / 2, 0);
  return boya(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 7 }), renk).translate(0, 0, -d / 2).rotateY(ry).translate(x, y, z);
}
/** Sekiz köşeli Selçuklu yıldızı (iki döndürülmüş kare); +z'ye bakar. */
export const yildiz = (renk, r, x, y, z, ry = 0, d = .06) => birles([0, Math.PI / 4].map(a => kutu(renk, r * 1.42, r * 1.42, d, 0, 0, 0, 0, 0, a))).rotateY(ry).translate(x, y, z);
export const birles = p => { if (p.some(g => !g.index)) p.forEach(g => g.index || g.setIndex([...Array(g.attributes.position.count).keys()])); return mergeGeometries(p); };
/** Normalleri bayta indirir ve kıvrımı da kapsayan bir sınır küresi verir; böylece görünmeyen parça çizilmez. */
export function sik(g, pay = 1.25) {
  const n = g.attributes.normal; if (n && n.array instanceof Float32Array) { const a = new Int8Array(n.count * 4); for (let i = 0; i < n.count; i++) for (let j = 0; j < 3; j++) a[i * 4 + j] = Math.round(n.array[i * 3 + j] * 127); g.setAttribute('normal', new THREE.BufferAttribute(a, 4, true)); }
  g.computeBoundingSphere(); g.boundingSphere.radius = g.boundingSphere.radius * pay + 8; return g;
}
export const bosGeo = () => new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([], 3));

// ------------------------------------------------------------------ tabelalar: hepsi tek dokuda
const KREM = '#fff6e6', LACI = '#0f3d4c', TURK = '#0d8f8c', NAR = '#b3263a', SARI = '#ffd34d';
export const TABELA = [['Etliekmek', NAR, KREM], ['Fırın Kebabı', LACI, SARI], ['Mevlana Şekeri', KREM, NAR], ['Çini Atölyesi', TURK, KREM], ['Keçe Evi', SARI, LACI], ['Sahaf', '#5b3a29', KREM], ['Kahve', '#5b3a29', SARI], ['Bamya Çorbası', '#3f7d3a', KREM],
  ['Mevlana', TURK, KREM], ['Alaaddin', TURK, KREM], ['Sille', TURK, KREM], ['Çatalhöyük', '#8a4a2a', KREM], ['ALAADDİN', '#101c22', '#ffb52e'], ['MEVLANA', '#101c22', '#ffb52e'], ['ZAFER', '#101c22', '#ffb52e'], ['DİKKAT', '#101c22', '#ff6a5a'],
  ['Konya’ya hoş geldiniz', TURK, KREM], ['Zafer Caddesi', TURK, KREM], ['Sille', '#8a4a2a', KREM], ['Konya Ovası', '#3f7d3a', KREM], ['Hububat Deposu', KREM, LACI], ['Kaşıkçı', NAR, SARI], ['Çay Bahçesi', NAR, KREM], ['Alaaddin Parkı', '#3f7d3a', KREM],
  ['Meram Bağları', '#6d3f8a', KREM], ['Kelebekler Vadisi', '#d1487a', KREM], ['Selçuklu', '#1d5fa8', KREM], ['Bilim Merkezi', '#1d5fa8', KREM], ['Zazadin Han', '#8a4a2a', KREM], ['Aziziye Camii', TURK, KREM], ['Bağ Evi', '#6d3f8a', KREM], ['Japon Parkı', NAR, KREM], ['Kitap Kafe', LACI, SARI], ['Bisikletçi', '#3f7d3a', KREM], ['Yol kapalı', SARI, LACI], ['Kampüs', '#f49f20', '#18181b'], ['Kütüphane', LACI, KREM], ['Kantin', NAR, KREM], ['Uygulamalı Bilimler', KREM, LACI]];
const TH = 2304, SATIR = 27, tuval = tuvalDoku(1024, TH), doku = tuval.doku; doku.anisotropy = 4;
export const TABELA_MAT = bukuk(new THREE.MeshBasicMaterial({ map: doku }));
// Topluluk panoları: [x, y, en, boy]. Logolar innomis.png içinden gelir; yüklenene kadar yazıyla çizilir.
const PANO = { genis: [0, 1712, 640, 213], logo: [640, 1712, 384, 107], tas: [640, 1819, 384, 107], dik: [0, 1926, 189, 378], dik2: [189, 1926, 189, 378], amblem: [378, 1926, 256, 256], kayit: [640, 1926, 384, 107], kul: [640, 2033, 384, 107] };
const marka = new Image(); marka.onload = () => tabelaCiz(); marka.src = 'innomis.png';
function panoCiz(x) {
  const hz = marka.complete && marka.naturalWidth, YZ = '"Baloo 2","Trebuchet MS",sans-serif', koy = (s, X, Y, w) => x.drawImage(marka, ...s, X, Y, w, w * s[3] / s[2]), AMB = [0, 0, 280, 244], MC = [300, 0, 700, 77], YIL = [300, 90, 290, 161], MCD = [610, 90, 400, 125], BEYAZ = [300, 262, 544, 137], SIYAH = [300, 406, 412, 101];
  const zemin = (ad, a, b) => { const [X, Y, w, h] = PANO[ad], g = x.createLinearGradient(X, Y, X + w, Y + h); g.addColorStop(0, a); g.addColorStop(1, b || a); x.fillStyle = g; x.fillRect(X, Y, w, h); return [X, Y, w, h]; }, yz = (t, X, Y, p, renk, en) => { x.font = `800 ${p}px ${YZ}`; x.fillStyle = renk; x.fillText(t, X, Y, en); };
  let [X, Y, w, h] = zemin('genis', '#0d0d10', '#2a1512'); x.globalAlpha = .16; if (hz) koy(AMB, X + 430, Y - 30, 300); x.globalAlpha = 1; if (hz) { koy(MC, X + 30, Y + 42, 410); koy(YIL, X + 462, Y + 24, 146); } else yz('MIS CONNECT ’27', X + w / 2, Y + 70, 70, '#ffffff', 580); yz('Yapay Zekâ Çağında Dönüşüm', X + w / 2, Y + 154, 42, '#ffb648', 590); x.fillStyle = '#f49f20'; x.fillRect(X, Y + h - 10, w / 2, 10); x.fillStyle = '#dc3030'; x.fillRect(X + w / 2, Y + h - 10, w / 2, 10);
  [X, Y, w, h] = zemin('logo', '#18181b'); hz ? koy(BEYAZ, X + 32, Y + 14, 316) : yz('InnoMIS', X + w / 2, Y + 58, 60, '#fff', 340);
  [X, Y, w, h] = zemin('tas', '#b58d7f'); yz('TAŞ BİNA', X + w / 2, Y + h / 2 + 5, 72, '#3a241c', 350);
  [X, Y, w, h] = zemin('dik', '#0d0d10', '#33150f'); if (hz) { koy(AMB, X + 44, Y + 26, 102); koy(MCD, X + 16, Y + 146, 158); koy(YIL, X + 34, Y + 214, 122); } else yz('MIS CONNECT', X + w / 2, Y + 160, 30, '#fff', 170); yz('InnoMIS', X + w / 2, Y + 330, 34, '#ffb648', 165);
  [X, Y, w, h] = zemin('dik2', '#f49f20', '#e0402c'); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(X + 24, Y + 34, 141, 128, 22); x.fill(); if (hz) koy(AMB, X + 42, Y + 50, 106); yz('InnoMIS', X + w / 2, Y + 206, 42, '#fff', 165); yz('Community', X + w / 2, Y + 246, 30, '#fff', 165); yz('innomis.tr', X + w / 2, Y + 330, 30, '#2a0d00', 165);
  [X, Y, w, h] = zemin('amblem', '#ffffff'); if (hz) koy(AMB, X + 34, Y + 46, 188);
  [X, Y, w, h] = zemin('kayit', '#f49f20', '#e0402c'); yz('Kayıt masası', X + w / 2, Y + h / 2 + 5, 54, '#ffffff', 350);
  [X, Y, w, h] = zemin('kul', '#8f9290'); yz('TAŞ BİNA', X + w / 2, Y + 42, 56, '#22282a', 350); yz('Kültür Merkezi', X + w / 2, Y + 84, 32, '#22282a', 350);
}
export function pano(ad, w, h, x, y, z, ry = 0) { const g = new THREE.PlaneGeometry(w, h), q = g.attributes.uv, [X, Y, W, H] = PANO[ad]; for (let k = 0; k < q.count; k++) q.setXY(k, (X + 1 + q.getX(k) * (W - 2)) / 1024, 1 - (Y + 1 + (1 - q.getY(k)) * (H - 2)) / TH); return g.rotateY(ry).translate(x, y, z); }
export function tabelaCiz() {
  const x = tuval.x, H = TH / SATIR; x.textAlign = 'center'; x.textBaseline = 'middle';
  TABELA.forEach(([y, a, b], i) => { const u = i % 2 * 512, v = (i >> 1) * H, g = x.createLinearGradient(0, v, 0, v + H); g.addColorStop(0, '#ffffff38'); g.addColorStop(.5, '#ffffff00'); g.addColorStop(1, '#00000030'); x.fillStyle = a; x.fillRect(u, v, 512, H); x.fillStyle = g; x.fillRect(u, v, 512, H); x.strokeStyle = b; x.lineWidth = 3; x.strokeRect(u + 7, v + 7, 498, H - 14); x.fillStyle = b; x.font = '800 56px "Baloo 2","Trebuchet MS",sans-serif'; x.fillText(y, u + 256, v + H / 2 + 5, 460); }); panoCiz(x);
  tuval.yenile();
}
export function tabela(i, w, h, x, y, z, ry = 0) {
  const g = new THREE.PlaneGeometry(w, h), q = g.attributes.uv, u = i % 2 / 2, v = 1 - ((i >> 1) + 1) / SATIR;
  for (let k = 0; k < q.count; k++) q.setXY(k, u + q.getX(k) * .498 + .001, v + q.getY(k) * (1 / SATIR - .002) + .001); return g.rotateY(ry).translate(x, y, z);
}
/** Pencere düzlemi; ry yüzün baktığı yön. */
export function pencere(w, h, x, y, z, ry, r, vitrin = 0) { const g = new THREE.PlaneGeometry(w, h).rotateY(ry).translate(x, y, z), a = new Uint8Array(16); for (let i = 0; i < 4; i++) a.set([r * 255, vitrin * 255, 0, 0], i * 4); g.setAttribute('color', new THREE.BufferAttribute(a, 4, true)); g.deleteAttribute('normal'); return g; }
/** Işık halesi düzlemi. */
export function hale(renk, w, h, x, y, z, rx = 0) { const g = new THREE.PlaneGeometry(w, h).rotateX(rx).translate(x, y, z), c = C(renk), a = new Uint8Array(16); for (let i = 0; i < 4; i++) a.set([c.r * 255, c.g * 255, c.b * 255, 0], i * 4); g.setAttribute('color', new THREE.BufferAttribute(a, 4, true)); g.deleteAttribute('normal'); return g; }
