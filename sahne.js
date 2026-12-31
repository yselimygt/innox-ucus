// Innox Uçuş – 3B sahne. Koşudaki Konya parçalarının bir yanı, yandan görünecek biçimde arka plana dizilir.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { C, ORTAK, MAT, ZEMIN, PENCERE, PARLAK, TABELA_MAT, haleMat, tabelaCiz, tuvalDoku, yildiz, silindir, kure, birles, sik } from './ortak/yapi.js';
import { parca } from './ortak/konya.js';
import { yolMalzeme } from './ortak/yol.js';
import { OZEL, susGeo, susMat } from './ortak/ozel.js';
import { KOSTUM } from './ortak/kostum.js';
import { Goz } from './ortak/goz.js';
import { Hareket } from './ortak/hareket.js';
import { alevGeo, pervaneGeo, ZAMAN, gokMat, karYap, kenarIsik, sadelestir, gucGeo, dronGeo } from './cizim.js';
import { sutunGeo } from './sutun.js';
import { IZLER } from './iz.js';
import { ARALIK, ILK, GUC, DRON_UZ, sutunNo, sutunX } from './kural.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), EN = 44, UZAK = 36, FOV = 2 * Math.atan(15 / 2 / UZAK);
/** Bölgelerin sokak parçaları [koşudaki bölge, parça, yan] ve sütun türü; sıra kural.js'teki BOLGE ile aynıdır. */
const YER = [
  { par: [[0, 0, 1], [0, 3, -1], [0, 1, 1]], sutun: 'cini' }, { par: [[1, 0, 1], [1, 3, -1], [1, 1, 1]], sutun: 'tente' }, { par: [[0, 6, 1], [8, 0, 1], [8, 3, -1]], sutun: 'kitap' },
  { par: [[4, 2, 1], [4, 3, -1], [4, 1, 1]], sutun: 'gul' }, { par: [[2, 0, 1], [2, 1, -1], [2, 3, -1]], sutun: 'tugla' }, { par: [[5, 2, 1], [5, 0, 1], [5, 1, -1]], sutun: 'kasik' },
  { par: [[7, 0, 1], [7, 3, -1], [7, 1, 1]], sutun: 'kule' }, { par: [[6, 0, 1], [6, 3, -1], [6, 1, 1]], sutun: 'dal' }, { par: [[3, 0, 1], [3, 3, -1], [3, 1, 1]], sutun: 'silo' },
];
/** Sütunlar kar tutmaz, rengi her havada belli olur. */
const SUTUN_MAT = MAT.clone(); SUTUN_MAT.onBeforeCompile = s => { MAT.onBeforeCompile(s); s.uniforms.kar = { value: 0 }; }; SUTUN_MAT.customProgramCacheKey = () => 'sutun';
const KALITE = [[2, true], [1.5, true], [1.15, true], [1, false], [.75, false]];
/** Tilki Gözü'nde sokak hafifçe kıvrılır, böylece arkadaki sütunlar öndekinin yanından görünür. Yalnız görüntüdür, kurallar düz bir yolda işler. */
const KIV = 2.1, KIV_W = .135, kivrim = x => KIV * Math.sin(x * KIV_W), kivYon = x => Math.atan(KIV * KIV_W * Math.cos(x * KIV_W));
/** Parçanın istenen yanındaki üçgenleri bırakır (y 0 ise iki yan); köşe dizileri paylaşılır. */
function kirp(g, y, sinir) {
  const p = g.attributes.position, I = g.index?.array || [...Array(p.count).keys()], L = []; for (let i = 0; i < I.length; i += 3) { const Q = [0, 1, 2].map(k => [y ? p.getX(I[i + k]) * y : Math.abs(p.getX(I[i + k])), p.getY(I[i + k])]), direk = Q.every(q => q[0] < 7.55) && Math.max(...Q.map(q => q[1])) > 11.5;   // tramvay telinin direkleri burada sütunla karışıyor
    if (!direk && Q.every(q => q[0] > sinir)) L.push(I[i], I[i + 1], I[i + 2]); }
  const n = new THREE.BufferGeometry(); for (const k in g.attributes) n.setAttribute(k, g.attributes[k]); n.setIndex(L); n.boundingSphere = g.boundingSphere; return n;
}

export class Sahne {
  constructor(tuval, az) {
    this.az = az; const R = this.R = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance', stencil: false }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
    const S = this.S = new THREE.Scene(); S.fog = new THREE.Fog('#cfeef2', UZAK + 1, UZAK + 95); this.K = new THREE.PerspectiveCamera(THREE.MathUtils.radToDeg(FOV), 1, 4, 700); this.kam = { x: 0, y: 6, h: 9 };
    this.gunes = new THREE.DirectionalLight('#fff', 2.5); const g = this.gunes.shadow; this.gunes.castShadow = true; g.mapSize.set(1024, 1024); Object.assign(g.camera, { left: -16, right: 16, top: 15, bottom: -13, near: 1, far: 70 }); g.bias = -.0012; g.normalBias = .03; this.ortam = new THREE.HemisphereLight('#fff', '#c79a6a', 1.7); S.add(this.gunes, this.gunes.target, this.ortam);
    this.fener = new THREE.PointLight('#ffd9a0', 0, 9, 1.4); S.add(this.fener);   // gece Innox'un çevresini aydınlatır
    this.gokM = gokMat(); this.gok = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 16), this.gokM); this.gok.frustumCulled = false; this.gok.renderOrder = 9; this.gok.rotation.y = .5; S.add(this.gok);
    tabelaCiz(); document.fonts?.load('800 56px "Baloo 2"', 'ğİşçöüÇ').then(() => tabelaCiz(), () => {});
    this.kar = karYap(); S.add(this.kar); this.kisAy = this.kis = [11, 0, 1].includes(new Date().getMonth()); ORTAK.kar.value = this.kis ? 1 : 0; ORTAK.sonbahar.value = [8, 9, 10].includes(new Date().getMonth()) ? 1 : 0; ORTAK.bahar.value = [2, 3, 4].includes(new Date().getMonth()) ? 1 : 0;
    this.haleM = haleMat(); this.pGeo = new Map();
    this.parcalar = Array.from({ length: 4 }, () => { const G = new THREE.Group(), k = G.k = {}; for (const [ad, m] of [['yol', yolMalzeme(0)], ['zemin', ZEMIN], ['kati', MAT], ['ince', MAT], ['cam', PENCERE], ['tabela', TABELA_MAT], ['hale', this.haleM]]) { const q = k[ad] = new THREE.Mesh(new THREE.BufferGeometry(), m); q.receiveShadow = ad === 'yol' || ad === 'zemin'; q.frustumCulled = false; q.visible = false; G.add(q); } G.visible = false; S.add(G); return G; });
    this.sutunlar = []; this.alevler = new THREE.InstancedMesh(alevGeo(), PARLAK, 80); this.alevler.frustumCulled = false; S.add(this.alevler);
    this.pm = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial(), 160); this.pm.frustumCulled = false; this.pm.setColorAt(0, C('#fff')); S.add(this.pm); this.toz = []; this.renkler = {};
    this.pervane = new THREE.Mesh(pervaneGeo(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })); this.pervane.frustumCulled = false; this.pervane.renderOrder = 11; S.add(this.pervane);
    this.balon = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35, 3), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { saat: ORTAK.saat }, vertexShader: 'varying vec3 n,p; void main(){ n=normalize(normalMatrix*normal); vec4 q=modelViewMatrix*vec4(position,1.); p=q.xyz; gl_Position=projectionMatrix*q; }', fragmentShader: 'varying vec3 n,p; uniform float saat; void main(){ float k=1.-abs(dot(normalize(n),normalize(p))); gl_FragColor=vec4(vec3(.35,.8,1.)*(k*k*1.1+.1+.05*sin(p.y*14.+saat*7.)),1.); }' })); this.balon.visible = false; S.add(this.balon);
    this.gucM = [0, 1].map(() => { const m = new THREE.Mesh(undefined, SUTUN_MAT); m.frustumCulled = false; m.visible = false; S.add(m); return m; });
    // dron kapışması: dron, attığı toplar, ateşten önceki uyarı çizgisi ve drona uçan alevler
    this.dron = new THREE.Mesh(sik(dronGeo()), SUTUN_MAT); this.dron.castShadow = true; this.dronG = this.dronDus = this.dronVur = 0; this.atis = []; const tg = new THREE.IcosahedronGeometry(1, 2);
    this.topM = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ color: '#ff3a24', fog: false })), h = new THREE.Mesh(tg, this.topHale ||= new THREE.MeshBasicMaterial({ color: '#ff7a3a', transparent: true, opacity: .4, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); h.scale.setScalar(1.55); m.add(h); m.scale.setScalar(.42); return m; });
    this.uyari = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1).translate(-.5, 0, 0), new THREE.MeshBasicMaterial({ color: '#ff2a1a', transparent: true, opacity: .5, depthWrite: false, fog: false })); for (const m of [this.dron, this.uyari, ...this.topM]) { m.frustumCulled = false; m.visible = false; S.add(m); }
    // kuyruk izi
    const im = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }); this.izM = { elmas: new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), im, 80), yildiz: new THREE.InstancedMesh(yildiz('#ffffff', 1, 0, 0, 0, 0, .3), im, 80) }; for (const m of Object.values(this.izM)) { m.setColorAt(0, C('#fff')); m.frustumCulled = false; m.count = 0; S.add(m); } this.izL = []; this.iz = null; this.izT = this.izN = this.sis = this.yagis = 0;
    this.susler = []; this.ozel = null; this.ozelAd = null;
    // meydan okuma bayrağı: arkadaşın geçtiği son sütunun arkasında durur
    this.bayrakT = tuvalDoku(1024, 256); const bg = new THREE.PlaneGeometry(4.2, 1.05, 14, 1).translate(2.16, 10.7, 0); this.bayrakBez = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ map: this.bayrakT.doku, side: THREE.DoubleSide, fog: false })); this.bezHam = bg.attributes.position.array.slice(); this.bayrak = new THREE.Group(); this.bayrak.add(this.bayrakBez, new THREE.Mesh(sik(birles([silindir("#fff6e6", .07, .09, 11.4, 0, 5.7, 0, 8), kure("#e8b93a", .17, 0, 11.5, 0)])), SUTUN_MAT)); this.bayrak.visible = false; S.add(this.bayrak); this.vitrin = false;
    // Tilki Gözü: kameraya bağlı patiler ve sıradaki iki boşluğu gösteren halkalar
    this.goz = new Goz(this.giysiMat = kenarIsik(new THREE.MeshLambertMaterial({ vertexColors: true }), true)); this.K.add(this.goz.g); S.add(this.K); this.gozMod = this.gizli = false; this.gozT = 0;
    this.halkalar = [0, 1].map(i => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, i ? .022 : .032, 8, 44).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, opacity: i ? .4 : .95, depthTest: !i, depthWrite: false, fog: false })); m.frustumCulled = false; m.renderOrder = 10; m.visible = false; S.add(m); return m; });
    this.gv = V(); this.fotoI = null; this.tilki = new THREE.Group(); this.yatis = new THREE.Group(); this.yatis.scale.setScalar(1.15); this.tilki.add(this.yatis); S.add(this.tilki); this.m = new THREE.Object3D(); this.t = 0; this.egim = 0; this.donus = .5; this.sars = 0; this.cirpT = 9; this.yerT = 0; this.kareler = []; this.zaman = 0;
    this.kaliteUygula(matchMedia('(pointer:coarse)').matches ? 1 : 0);
  }
  kaliteUygula(n) { this.basamak = n; const [o, g] = KALITE[n]; this.R.setPixelRatio(Math.min(devicePixelRatio || 1, o)); this.gunes.castShadow = g; this.boyut(); }
  /** Boyut değişince tuval silinir; boş kare görünmesin diye sahne hemen yeniden çizilir. */
  boyut() { const w = innerWidth, h = innerHeight; this.R.setSize(w, h, false); this.K.aspect = w / h; this.K.updateProjectionMatrix(); if (this.cizildi) this.R.render(this.S, this.K); }
  parcaAl(b, v, y) {
    const id = `${b},${v},${y}`; if (this.pGeo.has(id)) return this.pGeo.get(id); const G = parca(b, v), s = { b: G.b, y, yol: G.yol, zemin: G.zemin }; for (const k of ['kati', 'ince', 'cam', 'tabela', 'hale']) if (G[k]) s[k] = kirp(G[k], y, 4.6); const iki = s.iki = { yol: G.yol, zemin: G.zemin }; for (const k of ['kati', 'ince', 'cam', 'tabela', 'hale']) if (G[k]) iki[k] = kirp(G[k], 0, 4.6); this.pGeo.set(id, s); return s;
  }
  async yukle(ilerle) {
    const y = await (window.innoxModel || fetch('innox-model.json')); if (!y.ok) throw new Error('model ' + y.status); const okur = y.body.getReader(), P = []; let top = 0; for (;;) { const { done, value } = await okur.read(); if (done) break; P.push(value); ilerle(top += value.length); }
    const [b64] = JSON.parse(await new Blob(P).text()), ham = Uint8Array.from(atob(b64), c => c.charCodeAt(0)), L = new GLTFLoader(); L.register(p => { p.textureLoader = new THREE.TextureLoader(p.options.manager); return { name: 'innox_doku' }; }); const g = await L.parseAsync(ham.buffer, '');
    g.scene.scale.setScalar(1.7); g.scene.traverse(o => { if (o.isMesh) { o.castShadow = (o.geometry.index?.count || 0) > 6000; o.frustumCulled = false; const e = o.material, m = o.material = (e.sade ||= new THREE.MeshStandardMaterial({ name: e.name, map: e.map, color: e.color, emissive: e.emissive, emissiveMap: e.emissiveMap, emissiveIntensity: e.emissiveIntensity, normalMap: e.normalMap, side: e.side, transparent: e.transparent, alphaTest: e.alphaTest, vertexColors: e.vertexColors })); m.metalness = 0; m.roughness = Math.max(.55, e.roughness ?? .7); kenarIsik(m); } });
    this.kemik = {}; g.scene.traverse(o => { if (o.isSkinnedMesh) o.skeleton.bones.forEach((k, i) => { if (['bas', 'gogus'].includes(k.name) && !this.kemik[k.name]) { const G = new THREE.Group(); G.matrixAutoUpdate = false; G.matrix.copy(o.skeleton.boneInverses[i]); k.add(G); this.kemik[k.name] = G; } }); });
    sadelestir(g.scene); this.h = new Hareket(g.scene, g.animations, this.az); this.h.eksen.position.y = 0; this.govde = new THREE.Group(); this.govde.add(this.h.eksen); this.yatis.add(this.govde); this.h.oyna('Bekleme', 0);
    for (const p of YER[0].par) { this.parcaAl(...p); await new Promise(r => setTimeout(r)); } for (const q of YER) sutunGeo(q.sutun); for (const b of [0, 2, 3, 4]) { this.R.initTexture(yolMalzeme(b).map); await new Promise(r => setTimeout(r)); }
    this.bekleyen = YER.slice(1).flatMap(q => q.par);
  }
  /** Kalan sokaklar menüde boş zamanda kurulur; uçuş başlarsa önce sıradaki bölgenin sokakları gelir. */
  hazirla(o) { const L = this.bekleyen; if (!L.length) return; const u = o(), B = u.sutun.length ? [0, 1].flatMap(i => YER[u.bolge(u.gecilen + i * 10)].par.map(p => p.join())) : [], i = Math.max(0, L.findIndex(p => B.includes(p.join()))), [p] = L.splice(i, 1); this.parcaAl(...p); (window.requestIdleCallback || (f => setTimeout(f, 30)))(() => this.hazirla(o), { timeout: 300 }); }
  /** Bütün malzemeleri açılışta bir kez çizer; uçarken takılma olmaz. */
  isit(o) { this.ciz(0, o, 'uc'); this.balon.visible = this.bayrak.visible = this.goz.g.visible = this.dron.visible = this.uyari.visible = this.topM[0].visible = this.halkalar[0].visible = this.halkalar[1].visible = true; for (const g of this.parcalar) for (const k in g.k) if (g.k[k].geometry.index?.count) g.k[k].visible = true; this.R.render(this.S, this.K); for (const q of YER) for (const g of sutunGeo(q.sutun)) { const m = new THREE.Mesh(g, SUTUN_MAT); m.position.set(this.K.position.x, 0, 0); this.S.add(m); this.R.render(this.S, this.K); m.removeFromParent(); } for (const k in GUC) gucGeo(k); this.goz.g.visible = false; this.temizle(); }
  /** giyilen: { bas, goz, boyun } -> kostüm adı */
  giydir(giyilen) {
    this.giysi ||= {}; for (const y of ['bas', 'goz', 'boyun']) { const ad = KOSTUM[giyilen[y]] ? giyilen[y] : null, e = this.giysi[y]; if (e?.ad === ad) continue; if (e?.m) { e.m.removeFromParent(); e.m.geometry.dispose(); } let m = null; if (ad) { m = new THREE.Mesh(KOSTUM[ad].yap(), this.giysiMat); m.castShadow = true; m.frustumCulled = false; this.kemik[y === 'boyun' ? 'gogus' : 'bas'].add(m); } this.giysi[y] = { ad, m }; }
  }
  bayrakYaz(ad, not) {
    const T = this.bayrakT, x = T.x, yaz = (s, y, b, r) => { let n = b; x.fillStyle = r; do x.font = `800 ${n}px "Baloo 2","Trebuchet MS",sans-serif`; while (x.measureText(s).width > 930 && (n -= 3) > 24); x.fillText(s, 512, y); }; x.fillStyle = '#c8283c'; x.fillRect(0, 0, 1024, 256); x.fillStyle = '#ffd34d'; x.fillRect(0, 0, 1024, 12); x.fillRect(0, 244, 1024, 12); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; yaz(ad, 142, 128, '#fff6e6'); yaz(not, 218, 62, '#ffd34d'); T.yenile();
  }
  bayrakCiz(o, t) {
    const B = this.bayrak, M = o.meydan || (o.bitis ? { x: o.bitis - 2 } : null); B.visible = !!M && Math.abs(M.x - this.K.position.x) < (this.gozA ? 75 : 24); if (!B.visible) return; this.gozA ? (B.position.set(M.x, 0, kivrim(M.x) - 2.16), B.rotation.y = -Math.PI / 2) : (B.position.set(M.x, 0, -1.5), B.rotation.y = 0); const a = this.bayrakBez.geometry.attributes.position, h = this.bezHam; for (let i = 0; i < a.count; i++) { const u = h[i * 3] / 4.2; a.setY(i, h[i * 3 + 1] + Math.sin(t * 4 - u * 7) * .09 * u); } a.needsUpdate = true;
  }
  /** Skor kartı için saydam zeminde uçan Innox. */
  portre(n = 900) {
    const T = this.tilki, e = { p: T.position.clone(), v: T.visible, e: this.yatis.rotation.z, y: this.yatis.position.y, g: this.govde.rotation.y, pv: this.pervane.visible }, S = new THREE.Scene(), K = new THREE.PerspectiveCamera(26, 1, .1, 20), L = new THREE.DirectionalLight('#fff4dd', 2.4), rt = new THREE.WebGLRenderTarget(n, n, { samples: 4 }), R = this.R, al = R.getClearAlpha();
    this.h.sifirla(); this.h.oyna('Bekleme', 0); for (let i = 0; i < 50; i++) this.h.guncelle(1 / 60, { yan: 0, dik: 0, hiz: .5, viraj: 0, yer: false, kos: true, menu: false, per: true, bitti: null });
    T.position.set(0, 0, 0); T.visible = true; this.yatis.rotation.z = .12; this.yatis.position.y = 0; this.govde.rotation.y = .5; L.position.set(-2, 3.5, 4); S.add(T, this.pervane, L, new THREE.HemisphereLight('#ffffff', '#d8b48a', 1.8)); this.pervane.visible = !this.az; S.updateMatrixWorld(true); this.h.kuyruk[3].getWorldPosition(this.pervane.position); this.pervane.rotation.set(.25, this.h.perA, 0); this.pervane.scale.setScalar(1.2); K.position.set(0, .25, 6.3); K.lookAt(0, .08, 0);
    S.updateMatrixWorld(true); T.traverse(m => m.isSkinnedMesh && m.skeleton.update()); const px = new Uint8Array(n * n * 4); R.setClearAlpha(0); R.setRenderTarget(rt); R.clear(); R.render(S, K); R.readRenderTargetPixels(rt, 0, 0, n, n, px); R.setRenderTarget(null); R.setClearAlpha(al); rt.dispose();
    this.S.add(T, this.pervane); T.position.copy(e.p); T.visible = e.v; this.yatis.rotation.z = e.e; this.yatis.position.y = e.y; this.govde.rotation.y = e.g; this.pervane.visible = e.pv;
    const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n), D = im.data; for (let y = 0; y < n; y++) for (let i = 0; i < n; i++) { const s = ((n - 1 - y) * n + i) * 4, q = (y * n + i) * 4, a = px[s + 3]; if (!a) continue; for (let j = 0; j < 3; j++) { const v = Math.min(1, px[s + j] / a); D[q + j] = 255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055); } D[q + 3] = a; } x.putImageData(im, 0, 0); return c;
  }
  /** Tilki Gözü kamerası: k 1 iken gözde, 0 iken Innox'un arkasında. Kafa az eğilir, ufuk çizgisi oyuncuya yüksekliğini gösterir. */
  gozKamera(o, durum, t, k, dt) {
    const K = this.K, p = o.p, x = p.x, y = p.y, A = this.va ||= V(), B = this.vb ||= V(), bak = this.vc ||= V(), oldu = durum === 'bitti' || o.dustu, sr = this.az ? 0 : this.sars * this.sars * .12; this.basE = (this.basE || 0) + ((this.az ? 0 : THREE.MathUtils.clamp(p.vy * .11, -1.1, .9)) - (this.basE || 0)) * (1 - Math.exp(-dt * 7));
    if (oldu) A.set(x - 3.5, Math.max(1.5, y + 1.3), kivrim(x) + 1.4); else A.set(x - 4.3, Math.max(1.2, y + 1.5), kivrim(x - 4.3)); B.set(x + .25, y + .3, kivrim(x + .25)); K.position.lerpVectors(A, B, k); if (sr) K.position.add((this.vd ||= V()).set(0, Math.sin(t * 83) * sr, Math.sin(t * 71) * sr));
    if (oldu) A.set(x, y + .4, kivrim(x)); else A.set(x + 6, y + .4, kivrim(x + 6)); B.set(x + 10, y + .3 + this.basE, kivrim(x + 10)); bak.lerpVectors(A, B, k); if (oldu && k > .01) bak.lerpVectors(A, B, k * k); K.lookAt(bak); if (!this.az) K.rotateZ(Math.sin(x * KIV_W) * -.07 * k); K.updateMatrixWorld();
    this.S.fog.near = 12; this.S.fog.far = 92; this.gok.position.copy(K.position); this.gok.rotation.y = -Math.PI / 2;
  }
  /** Halka yeşilken bu yükseklikte geçilir, sarıyken yükselmek ya da alçalmak gerekir. Soluk olan bir sonraki boşluktur. */
  halkaCiz(o, ac, yol, yolY) {
    const L = ac ? o.sutun.filter(s => s.x > o.p.x - .6 && !s.kirik) : []; this.halkalar.forEach((m, i) => { const s = L[i]; m.visible = !!s; if (!s) return; const y = o.orta(s), r = s.bos / 2 - .12; m.position.set(s.x, y, yol(s.x)); m.rotation.y = -yolY(s.x); m.scale.set(1, r, r); m.material.opacity = (i ? .4 : .95) * Math.min(1, Math.max(.12, (s.x - o.p.x) / 4.5)); m.material.color.copy(this.renkAl(i ? '#ffffff' : Math.abs(o.p.y - y) < s.bos / 2 - .5 ? '#2fe6a8' : '#ffc72e')); });
  }
  renkAl(r) { return this.renkler[r] ||= C(r); }
  temizle() { this.toz.length = 0; this.h?.sifirla(); this.egim = 0; this.yerT = 0; this.sars = 0; this.cirpT = 9; this.zamanIlk = true; this.gozT = 0; this.basE = 0; this.dronG = this.dronDus = this.dronVur = 0; if (this.izL) this.izL.length = 0; this.fotoI = null; this.sis = this.yagis = 0; if (this.atis) this.atis.length = 0; if (this.dron) this.dron.visible = false; for (const e of this.sutunlar) e.S = null; }
  sac(n, x, y, renk, h = 4, r = .11, omur = .5, z = 0) { if (this.gizli) { if (x < this.tilki.position.x + 2.6) x = this.tilki.position.x + 2.6; y -= .4; r *= .55; n = Math.ceil(n * .6); } if (this.gozMod) z += kivrim(x); for (let i = 0; i < n && this.toz.length < 160; i++) this.toz.push({ x, y, z, vx: (Math.random() - .5) * h, vy: (Math.random() - .3) * h, vz: (Math.random() - .5) * h * .6, r: r * (.6 + Math.random() * .7), t: omur, o: omur, c: this.renkAl(renk) }); }
  /** Kuyruğun izi: parçacıklar oldukları yerde kalır ve küçülür. Tilki Gözü'nde patilerin yanından akar. */
  izCiz(o, dt, durum, yol) {
    const L = this.izL, I = this.iz && IZLER[this.iz], p = o.p, m = this.m, gz = this.gizli; if (I && !o.dustu && (durum === 'uc' || durum === 'menu') && dt) { this.izT += dt; const ara = I.serit ? .013 : .034; while (this.izT > ara) { this.izT -= ara; const k = this.izN++; if (L.length > 78) L.shift(); const n = I.renk.length, y = I.serit ? (k % n - (n - 1) / 2) * -.13 : (Math.random() - .5) * .5, s = k & 1 ? 1 : -1; L.push({ x: gz ? p.x + 5 : p.x - .75, y: (gz ? p.y - 1.5 : p.y + .15) + y * (gz ? .6 : 1), z: gz ? yol(p.x + 5) + s * 1.5 : this.tilki.position.z - .2, r: (I.serit ? .1 : .1 + Math.random() * .1) * (gz ? .7 : 1), t: 0, s: I.serit ? .9 : 1.2, c: this.renkAl(I.renk[k % n]), d: Math.random() * 6 }); } }
    for (let i = L.length; i--;) if ((L[i].t += dt) > L[i].s) L.splice(i, 1); const ad = I?.sekil || 'elmas'; for (const k in this.izM) { const M = this.izM[k]; M.count = k === ad ? L.length : 0; M.visible = M.count > 0; if (!M.count) continue; L.forEach((q, i) => { const u = q.t / q.s; m.position.set(q.x, q.y - u * u * .25, q.z); m.rotation.set(0, gz ? -Math.PI / 2 : 0, q.d + q.t * 2); m.scale.setScalar(q.r * (k === 'yildiz' ? 1.25 : 1) * Math.min(1, q.t * 14) * (1 - u)); m.updateMatrix(); M.setMatrixAt(i, m.matrix); M.setColorAt(i, q.c); }); M.instanceMatrix.needsUpdate = true; M.instanceColor.needsUpdate = true; }
  }
  /** O anın resmini ister; gec sn sonra çizilen kareden alınır. Kart oranında, Innox ortada kalacak biçimde kırpılır. */
  fotoCek(f, gec = 0) { this.fotoI = { f, gec }; }
  fotoAl(dt) {
    const F = this.fotoI; if (!F || (F.gec -= dt) > 0) return; this.fotoI = null; const r = this.R.domElement, W = r.width, H = r.height, o = 1080 / 880, q = this.gv.copy(this.tilki.position).project(this.K), ic = Math.abs(q.x) < 1 && Math.abs(q.y) < 1 && !this.gizli, w = Math.min(W, H * o), h = w / o, kx = Math.max(0, Math.min(W - w, (ic ? (q.x * .5 + .5) * W : W / 2) - w * .42)), ky = Math.max(0, Math.min(H - h, (ic ? (.5 - q.y * .5) * H : H / 2) - h * .5)), c = document.createElement('canvas'); c.width = 1080; c.height = 880; c.getContext('2d').drawImage(r, kx, ky, w, h, 0, 0, 1080, 880); F.f(c);
  }
  /** Belirli bir noktada kıvılcım; göz modu düzeltmesi uygulanmaz. */
  kivilcim(q, n, renk, h, r, omur) { if (this.gizli && q.x < this.tilki.position.x + 15) { r *= .38; n = Math.ceil(n * .7); } for (let i = 0; i < n && this.toz.length < 160; i++) this.toz.push({ x: q.x, y: q.y, z: q.z, vx: (Math.random() - .5) * h, vy: (Math.random() - .35) * h, vz: (Math.random() - .5) * h, r: r * (.6 + Math.random() * .7), t: omur, o: omur, c: this.renkAl(renk) }); }
  dronaAt(p) { if (this.atis.length < 10) this.atis.push({ x: p.x + (this.gizli ? 1.2 : .3), y: p.y, z: this.tilki.position.z, t: 0 }); }
  dronDustu() { this.dronDus = .001; this.kivilcim(this.dron.position, 34, '#ffb347', 9, .2, .9); this.sars = .5; }
  dronCiz(o, dt, durum, gz, yol, yolY) {
    const M = this.dron, A = o.arena, p = o.p, t = this.t, x = p.x + DRON_UZ, yum = k => 1 - Math.exp(-k * dt), ac = !!A && !o.dustu && durum !== 'menu', B = o.arenalar[0]?.durum ? o.arenalar[0] : null;
    if (this.dronDus > 0) { const u = this.dronDus += dt; M.position.x += dt * (o.hiz() * .7); M.position.y -= dt * u * 15; M.position.z -= dt * 1.5; M.rotation.x += dt * 7; M.rotation.z += dt * 9; if (u < .9 && !this.az) this.kivilcim(M.position, 1, '#5b6b72', 2, .22, .6); if (M.position.y < .4 || u > 1.5) { this.kivilcim(M.position, 26, '#ff9a2e', 9, .2, .7); this.dronDus = this.dronG = 0; M.visible = false; } }
    else { this.dronG += ((ac ? 1 : 0) - this.dronG) * yum(ac ? 4 : 2.2); M.visible = this.dronG > .03 && !!B; if (M.visible) { this.dronVur = Math.max(0, this.dronVur - dt * 5); const g = 1 - this.dronG, sj = A?.sarj > 0, y = (A ? A.y : M.position.y) + g * 9; M.position.set(x + g * 7, y + (sj ? 0 : Math.sin(t * 5) * .07), yol(x)); M.rotation.set(0, (gz ? Math.PI / 2 : Math.PI / 2 + .5) - yolY(x) + (sj ? 0 : Math.sin(t * 1.7) * .15), Math.sin(t * 2.6) * .08 + this.dronVur * .35 * Math.sin(t * 60)); M.scale.setScalar((gz ? 1.15 : 1.35) * (1 + this.dronVur * .14 + (sj ? .1 * Math.sin(t * 40) : 0))); } }
    const U = this.uyari, sj = ac && A.sarj > 0 && !this.dronDus; U.visible = sj; if (sj) { const e = this.gizli ? 4.6 : 16; U.position.set(x - .7, A.y, yol(x - .7)); U.rotation.y = this.gizli ? -yolY(x) : 0; U.scale.set(e, .05 + .07 * (1 - A.sarj / .42), .07); U.material.opacity = .25 + .55 * (1 - A.sarj / .42); }
    this.topM.forEach((m, i) => { const q = o.toplar[i]; m.visible = !!q && !o.bitti; if (m.visible) { m.position.set(q.x, q.y, yol(q.x)); m.children[0].scale.setScalar(1.5 + .15 * Math.sin(t * 30 + i)); } });
  }
  /** Özel günü açar ya da kapatır (null). */
  ozelKur(ad) {
    if (this.ozelAd === ad) return; this.ozelAd = ad; this.ozel = ad ? OZEL[ad] : null; this.zamanIlk = true; this.kis = this.ozel?.mevsim >= 0 ? this.ozel.mevsim === 3 : this.kisAy; ORTAK.kar.value = this.kis ? 1 : 0; for (const g of this.susler) g.removeFromParent(); this.susler = []; if (!ad) return;
    const G = susGeo(this.ozel.sus); this.haleSus ||= haleMat(); this.direkGeo ||= sik(birles([-4.75, 4.75].map(x => silindir('#2f3b42', .09, .1, 5, x, -2.4, 0, 8)))); const q = G.kati.attributes.position, I = G.kati.index.array, L = []; for (let i = 0; i < I.length; i += 3) if (![0, 1, 2].some(k => Math.abs(q.getX(I[i + k])) > 4.6 && (q.getY(I[i + k]) < 8 || q.getY(I[i + k]) > 9.68))) L.push(I[i], I[i + 1], I[i + 2]); const tel = new THREE.BufferGeometry(); for (const k in G.kati.attributes) tel.setAttribute(k, G.kati.attributes[k]); tel.setIndex(L);   // klasikte direksiz: direkler sütunla karışır
    for (let i = 0; i < 8; i++) { const g = new THREE.Group(); for (const k in G) { const m = new THREE.Mesh(G[k], k === 'kati' ? MAT : k === 'hale' ? this.haleSus : susMat(k)); m.frustumCulled = false; if (k === 'hale') m.renderOrder = 10; if (k === 'kati') { g.kati = m; g.tel = tel; g.tam = G.kati; } g.add(m); } g.direk = new THREE.Mesh(this.direkGeo, MAT); g.direk.frustumCulled = false; g.add(g.direk); g.visible = false; this.S.add(g); this.susler.push(g); }
  }
  /** Klasikte süsler sokak boyunca arkada, Tilki Gözü'nde yolun üstünde karşıdan karşıya asılıdır. */
  susCiz(dt, durum, gz, K, xa, xb, gece, W) {
    if (!this.ozel) return; this.haleSus.guc.value = .28 + .5 * gece; const ad = gz ? ARALIK * 3 : 9.5, ofs = gz ? ILK + ARALIK / 2 : 0, k0 = Math.ceil((xa - (gz ? 0 : W * .12 + 4.75) - ofs) / ad), N = this.susler.length; this.susler.forEach((g, i) => { const k = k0 + ((i - k0) % N + N) % N, x = k * ad + ofs; g.visible = gz ? x < xb : x < xb + W * .12 + 4.75; g.position.set(x, gz ? 4.7 : .4, gz ? 0 : -5.2); g.rotation.y = gz ? -Math.PI / 2 : 0; g.kati.geometry = gz ? g.tam : g.tel; g.direk.visible = gz; });
    if (this.ozel.fisek && !this.az && gece > .4 && (this.fisekT = (this.fisekT ?? 1) - dt) <= 0) { this.fisekT = 1.5 + Math.random() * 2; const c = ['#ffd34d', '#ff6a8a', '#36e3b4', '#8fd0ff'][Math.random() * 4 | 0]; this.kivilcim(gz ? { x: K.position.x + 42, y: 17 + Math.random() * 8, z: (Math.random() < .5 ? -1 : 1) * (8 + Math.random() * 14) } : { x: K.position.x + (Math.random() - .3) * W * .8, y: 11 + Math.random() * 3, z: -16 }, 30, c, gz ? 13 : 9, gz ? .3 : .17, 1.2); }
  }
  /** Yakalanan alevde sağ pati uzanır. */
  kap() { if (this.gizli) this.goz.uzan = 1; }
  gizle(v) { if (v === this.gizli) return; this.gizli = v; this.goz.g.visible = v; this.goz.ilk = true; this.yatis.traverse(q => { if (q.isMesh) for (const w of [].concat(q.material)) if (w !== this.giysiMat) w.colorWrite = w.depthWrite = !v; }); for (const e of Object.values(this.giysi || {})) if (e.m) e.m.visible = !v; }   // gölgesi kalsın diye yalnız rengi kapanır
  cirp(p) { this.cirpT = 0; this.sac(4, p.x - .3, p.y - .6, '#dffcf3', 3, .08, .35); }
  konfeti(p) { for (const c of ['#f49f20', '#dc3030', '#ffffff', '#36e3b4']) this.sac(12, p.x + 1, p.y + 1.5, c, 11, .13, 1.2); }
  ciz(dt, o, durum) {
    dt = Math.min(dt, .1); this.t += dt; const t = this.t, p = o.p, yum = k => 1 - Math.exp(-k * dt), menu = durum === 'menu', K = this.K, kam = this.kam; ORTAK.saat.value = t;
    // günün saati her bölgede biraz ilerler
    const hz = ((menu ? 0 : o.gecilen / 14) + (this.ozel?.faz || 0)) % 4; this.zaman = this.zamanIlk ? hz : this.zaman + (((hz - this.zaman + 6) % 4) - 2) * yum(.5); this.zamanIlk = false; const u = ((this.zaman % 4) + 4) % 4, a = ZAMAN[u | 0], b = ZAMAN[((u | 0) + 1) % 4], f = THREE.MathUtils.smoothstep(u % 1, .35, 1), kr = (h, i) => h.lerpColors(a[i], b[i], f), ks = i => a[i] + (b[i] - a[i]) * f;
    kr(ORTAK.gokA.value, 0); kr(ORTAK.gokB.value, 1); kr(this.gokM.uniforms.g.value, 2); if (this.kis) { ORTAK.gokA.value.lerp(this.renkAl('#b4c0ca'), .18); this.gokM.uniforms.bulut.value = .35; } this.S.fog.color.copy(ORTAK.gokB.value); this.gunes.color.copy(this.gokM.uniforms.g.value); this.gunes.intensity = Math.max(2, ks(3)); kr(this.ortam.color, 4); this.ortam.intensity = ks(5); kr(this.ortam.groundColor, 6); const gece = ORTAK.gece.value = ks(7); this.haleM.guc.value = gece * .85;
    // kamera: menüde yakından, uçarken bütün boşluğu gösterecek uzaklıkta
    const dik = K.aspect < 1, H = menu ? (dik ? 9.5 : 6.6) : dik ? Math.min(19.5, Math.max(17.5, 8.6 / K.aspect)) : 15, W = H * K.aspect, hx = menu ? (dik ? 0 : -W * .18) : Math.min(8.5, W * (dik ? .2 : .26)), hy = menu ? p.y + (dik ? this.vitrin ? -2.3 : .1 : .3) : dik ? 14.3 - H / 2 : 6.5, ky = this.kamIlk ? 1 : yum(4.5); this.kamIlk = false;
    kam.h += (H - kam.h) * ky; kam.y += (hy - kam.y) * ky; kam.o = (kam.o ?? hx) + (hx - (kam.o ?? hx)) * ky; this.sars = Math.max(0, this.sars - dt * 2.4); const sr = this.az ? 0 : this.sars * this.sars * .5, uz = kam.h / 2 / Math.tan(FOV / 2);
    K.position.set(p.x + kam.o + Math.sin(t * 71) * sr, kam.y + Math.sin(t * 83 + 1) * sr, uz); K.lookAt(K.position.x, kam.y, 0); K.updateMatrixWorld(); this.S.fog.near = uz + 1.5; this.S.fog.far = uz + 105; this.gok.position.copy(K.position); this.gok.rotation.y = .5 + K.position.x * .0007;
    const gz = this.gozA = this.gozMod && !menu, yol = gz ? kivrim : () => 0, yolY = gz ? kivYon : () => 0; this.gozT = !gz || durum === 'bitti' || o.dustu ? Math.max(0, gz ? this.gozT - dt / .3 : 0) : durum === 'dur' ? this.gozT : Math.min(1, Math.max(0, this.gozT + (durum === 'uc' ? dt / .55 : -dt / .4))); const Gz = this.gozT * this.gozT * (3 - 2 * this.gozT);
    if (gz) this.gozKamera(o, durum, t, Gz, dt); this.gizle(gz && Gz > .86); { const fv = gz ? (dik ? 82 : 66) : THREE.MathUtils.radToDeg(FOV), yn = gz ? .1 : 4; if (K.fov !== fv || K.near !== yn) { K.fov = fv; K.near = yn; K.updateProjectionMatrix(); } } this.kar.material.uniforms.kay.value.set(gz ? 17 : 0, 1, gz ? 0 : -32);
    const xa = gz ? p.x - 6 : K.position.x - W / 2 - 2, xb = gz ? p.x + 84 : K.position.x + W / 2 + 2, ox = gz ? p.x + 7 : K.position.x; this.gunes.position.set(ox - 9, 22, 17); this.gunes.target.position.set(ox, 3, 0);
    const hava = menu ? null : o.hava; this.sis += ((hava === 'sis' ? o.havaGuc : 0) - this.sis) * yum(1.2); this.yagis += ((hava === 'yagis' ? o.havaGuc : 0) - this.yagis) * yum(1.2); if (gz) this.S.fog.far -= 50 * this.sis; else this.S.fog.far -= 74 * this.sis;
    { const Y = this.kar.material.uniforms, ya = this.yagis > .05; Y.tip.value = ya && !this.kis ? 1 : 0; Y.c1.value.copy(this.renkAl(Y.tip.value ? '#bcd6ee' : '#ffffff')); Y.c2.value.copy(this.renkAl(Y.tip.value ? '#dbe9f5' : '#ffffff')); Y.guc.value = (this.kis ? .5 + .5 * this.yagis : this.yagis) * (this.az ? .3 : 1); this.kar.visible = Y.guc.value > .02; ORTAK.islak.value = this.kis ? 0 : this.yagis; }
    if (!this.az && durum === 'uc') { const e = o.esinti(p.x + 3); if (e > .1 && Math.random() < dt * 34 * e && this.toz.length < 120) { const x = p.x + (gz ? 3 + Math.random() * 9 : Math.random() * 9 - 2); this.toz.push({ x, y: p.y - 3 + Math.random() * 3, z: yol(x) + (Math.random() - .5) * (gz ? 5 : 2), vx: -1, vy: 7 + Math.random() * 4, vz: 0, r: gz ? .06 : .09, t: .8, o: .8, g: 0, c: this.renkAl(Math.random() < .4 ? '#7fd06a' : '#ffffff') }); } }
    // arka plan parçaları
    const k0 = Math.floor((gz ? p.x - 16 : K.position.x - W * .95) / EN + .5); this.parcalar.forEach((g, i) => { const k = k0 + ((i - k0) % 4 + 4) % 4, x = k * EN, n = sutunNo(x), bol = YER[o.bolge(n)], y = bol.par[((k % bol.par.length) + bol.par.length) % bol.par.length], id = y.join() + gz; g.visible = gz || Math.abs(x - K.position.x) < W * .95 + EN; g.position.x = x; if (g.id2 === id || !g.visible) { g.k.hale.visible = !!g.G?.hale && gece > .05; return; } g.id2 = id; const G = g.G = this.parcaAl(...y); g.rotation.y = G.y * Math.PI / 2; const Q = gz ? G.iki : G; for (const ad in g.k) { g.k[ad].visible = !!Q[ad]; if (Q[ad]) g.k[ad].geometry = Q[ad]; } g.k.yol.material = yolMalzeme(G.b); g.k.hale.visible = !!G.hale && gece > .05; });
    this.bayrakCiz(o, t);
    // sütunlar
    const gor = o.sutun.filter(s => s.x > xa && s.x < xb && !s.kirik); while (this.sutunlar.length < gor.length) { const e = { S: null, m: [0, 1].map(() => { const m = new THREE.Mesh(undefined, SUTUN_MAT); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; this.S.add(m); return m; }) }; this.sutunlar.push(e); }
    this.sutunlar.forEach((e, i) => { const s = gor[i]; e.m[0].visible = e.m[1].visible = !!s; if (!s) return; if (e.S !== s) { e.S = s; const G = sutunGeo(YER[o.bolge(s.n)].sutun); e.m[0].geometry = G[0]; e.m[1].geometry = G[1]; } const y = o.orta(s); const z = yol(s.x), ry = gz ? -Math.PI / 2 - yolY(s.x) : 0; e.m[0].position.set(s.x, y - s.bos / 2, z); e.m[1].position.set(s.x, y + s.bos / 2, z); e.m[0].rotation.y = e.m[1].rotation.y = ry; });
    this.halkaCiz(o, gz && !o.bitti && !o.arena, yol, yolY); this.dronCiz(o, dt, durum, gz, yol, yolY); this.susCiz(dt, durum, gz, K, xa, xb, gece, W); this.izCiz(o, dt, durum, yol);
    // alevler
    const m = this.m; let n = 0; for (const c of o.alev) { if (c.al || c.x < (gz ? p.x - .5 : xa) || c.x > xb || n > 65) continue; const kc = gz ? .62 * Math.min(1, Math.max(.2, (c.x - p.x) / 10)) : .92; m.position.set(c.x, (c.s ? c.y + o.orta(c.s) - c.s.y : c.y) + Math.sin(t * 4 + c.x) * .08 - (this.gizli ? .3 : 0), yol(c.x)); m.rotation.set(0, t * 3 + c.x, 0); m.scale.setScalar(kc); m.updateMatrix(); this.alevler.setMatrixAt(n++, m.matrix); }
    for (let i = this.atis.length; i--;) { const c = this.atis[i], u = c.t += dt / .3, B = this.dron.position; if (u >= 1 || !this.dron.visible) { if (u >= 1) { this.dronVur = 1; this.kivilcim(B, 4, '#ffd34d', 6, .12, .35); } this.atis.splice(i, 1); continue; } m.position.set(c.x + (B.x - c.x) * u, c.y + (B.y - c.y) * u + Math.sin(u * Math.PI) * .6, c.z + (B.z - c.z) * u); m.rotation.set(0, t * 14, 0); m.scale.setScalar(gz ? .4 : .7); m.updateMatrix(); this.alevler.setMatrixAt(n++, m.matrix); }
    this.alevler.count = n; this.alevler.instanceMatrix.needsUpdate = true;
    { const L = o.guc.filter(g => !g.al && g.x > xa && g.x < xb); this.gucM.forEach((q, i) => { const g = L[i]; q.visible = !!g; if (!g) return; q.geometry = gucGeo(g.tip); q.position.set(g.x, g.y + Math.sin(t * 3) * .12 - (this.gizli ? .2 : 0), yol(g.x)); q.rotation.y = (gz ? -Math.PI / 2 : 0) + Math.sin(t * 2) * .6; q.scale.setScalar(gz ? 1.1 * Math.min(1, Math.max(.4, (g.x - p.x) / 9)) : 1.45); }); }
    // Innox
    const T = this.tilki, oldu = durum === 'bitti' || o.dustu; this.cirpT += dt; this.yerT = o.yerde ? this.yerT + dt : 0; const suz = !oldu && durum !== 'uc'; T.position.set(p.x, p.y + (suz ? Math.sin(t * 2.6) * .16 : 0), yol(p.x)); T.rotation.y = -yolY(p.x);
    const he = o.yerde ? 0 : oldu ? -.5 : suz ? .06 : THREE.MathUtils.clamp(p.vy * .045, -.62, .42); this.egim += (he - this.egim) * yum(oldu ? 6 : 11); this.yatis.rotation.z = this.egim; const hd = menu ? .42 : o.yerde ? gz ? -Math.PI / 2 + .45 : .55 : Math.PI / 2 - (gz ? 0 : .38); this.donus += (hd - this.donus) * yum(6); this.govde.rotation.y = this.donus;
    this.yatis.position.y = o.yerde ? .92 : -.1; const per = !oldu && (suz || this.cirpT < .42 || p.vy > -4.5), yanip = p.koruma > 0 && Math.sin(t * 34) > .35; T.visible = !yanip;
    if (o.yerde && this.h.ad !== 'Carpma') this.h.oyna('Carpma', .1); else if (!oldu && this.h.ad !== 'Bekleme') this.h.oyna('Bekleme', .1);
    this.h.guncelle(durum === 'dur' ? 0 : dt, { yan: 0, dik: oldu || suz ? 0 : p.vy * .8, hiz: .5, viraj: 0, yer: o.yerde, kos: !o.yerde, menu: false, per, bitti: oldu ? o.yerde ? 'sutun' : 'ucurum' : null });
    { const q = this.h.perQ || 0, P = this.pervane; P.visible = q > .15 && T.visible && !this.az && !this.gizli; if (P.visible) { this.h.kuyruk[3].getWorldPosition(P.position); P.rotation.set(.15, this.h.perA, this.egim); P.scale.setScalar(1.25 * q * (this.cirpT < .3 || suz ? 1 : .8)); } }
    this.fener.position.set(p.x + (gz ? 2.5 : 1.2), T.position.y + 1.6, gz ? T.position.z + 1.5 : 4); this.fener.intensity = gece * 26;
    this.balon.visible = o.kalkan && !oldu && !this.gizli; this.balon.position.copy(T.position); this.balon.scale.setScalar(1 + Math.sin(t * 5) * .03);
    // tozlar
    const Z = this.toz; for (let i = Z.length; i--;) { const z = Z[i]; if ((z.t -= dt) <= 0) { Z[i] = Z[Z.length - 1]; Z.pop(); continue; } z.vy -= (z.g ?? 9) * dt; z.x += z.vx * dt; z.y += z.vy * dt; z.z += z.vz * dt; } Z.forEach((z, i) => { m.position.set(z.x, z.y, z.z); m.rotation.set(z.t * 9, z.t * 7, 0); m.scale.setScalar(z.r * Math.min(1, z.t / z.o * 1.6)); m.updateMatrix(); this.pm.setMatrixAt(i, m.matrix); this.pm.setColorAt(i, z.c); }); this.pm.count = Z.length; this.pm.instanceMatrix.needsUpdate = true; if (this.pm.instanceColor) this.pm.instanceColor.needsUpdate = true;
    if (this.gizli) { K.updateMatrixWorld(true); const hh = Math.tan(K.fov * Math.PI / 360) * .5; this.goz.guncelle(durum === 'dur' ? 0 : dt, { per, perA: this.h.perA, faz: 0, kayYon: 1, hiz: .5, yan: 0, dik: p.vy, yer: false, kay: false, uc: false, ip: false, bin: false, sendele: 0, en: hh * K.aspect, boy: hh, t, az: this.az }); this.goz.per.visible = false; }   // dönen kuyruk üst sütunun ağzını kapatıyordu
    this.R.render(this.S, K); this.cizildi = true; this.fotoAl(dt);
    // Yavaş cihazda kaliteyi basamak basamak indirir; hız artmadıysa sınır ekrandadır, geri alır.
    if (durum !== 'uc' || document.hidden || this.kaliteTamam || !dt) return; this.kareler.push(dt); if (this.kareler.length < 75) return; const ort = this.kareler.reduce((x, y) => x + y) / this.kareler.length; this.kareler.length = 0;
    if (this.onceki && ort > this.onceki.ort * .92) { this.kaliteUygula(this.onceki.basamak); this.kaliteTamam = true; return; } if (ort < 1 / 50) return; if (this.basamak >= KALITE.length - 1) { this.kaliteTamam = true; return; } this.onceki = { ort, basamak: this.basamak }; this.kaliteUygula(this.basamak + 1);
  }
}
