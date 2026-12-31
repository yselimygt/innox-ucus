// Innox Koşu – Konya'nın simgeleri, köşe meydanları, ip geçişleri ve yeni bölgeler. Yapılar sade yorumlardır, ölçekli kopya değildir.
import * as THREE from 'three';
import { rastgele, SERIT, PARCA } from './mantik.js';
import { kutu, silindir, koni, kure, kubbe, kemer, yildiz, birles, tabela, cati, yaprak, pencere, hale, halka, boya, sik, turVer, TUR } from './yapi.js';
import { golgeCiz, isikUv, yolSerit, yolBitir } from './yol.js';
import { yanKampus, kampusKose, malGeo } from './topluluk.js';
import { alem, minare, agac, kavak, yesilKubbe, inceMinare, tasKilise, alaaddinCamii, yanDoldur, fener, kafe, saksi, bank, guvercin, karart, semazen, KALDIRIM, YAN, TAS, TURK, KTURK, KURSUN, KIREMIT, AHSAP } from './konya.js';
const PI = Math.PI, GUL = ['#d8405a', '#ff8fb0', '#ffd34d', '#ffffff', '#b06fd0'], CAM = '#8fd3e6', CAMK = '#4a93b5';
turVer(TUR.parlak, CAM, CAMK, '#bfe9f5', '#46b7d8'); turVer(TUR.tas, '#cfc2a4', '#a8926c'); turVer(TUR.kaya, '#a98a68', '#c4a47c');
const koy = (p, g, x, y, z, ry = 0) => p.push(birles(g).rotateY(ry).translate(x, y, z));
const cevir = (L, a) => { for (const g of L) g.rotateY(a); return L; };

// ------------------------------------------------------------------ simgeler
export function aziziye(p, x, z, ry) {   // pencereleri kapısından büyük, şerefeleri sütunlu ve külahlı
  const g = [kutu('#efe3c8', 11, 8, 10, 0, 4, 0), kutu('#d3bd90', 11.6, .5, 10.6, 0, 8.1, 0), silindir('#e8dcc0', 4.3, 4.6, 1.6, 0, 9, 0, 20), kubbe(KURSUN, 4.4, 0, 9.7, 0, .95, 22), kutu('#efe3c8', 11, 4.4, 3, 0, 2.2, 6.4), kutu(AHSAP, 1.5, 2.6, .2, 0, 2.3, 7.95)]; alem(g, 0, 13.8, 0, 1.4);
  for (const a of [-3.6, 0, 3.6]) g.push(kubbe(KURSUN, 1.6, a, 4.4, 6.4, .75, 12), kemer('#fbf3df', 3.4, 4.5, .35, 2.5, 3.9, a, 0, 8.05)); for (const a of [-3.7, 0, 3.7]) for (const y of [6]) g.push(kemer('#fbf3df', 2.6, 3.2, .25, 1.9, 2.9, a, y - 1.2, 5.05), kutu(CAMK, 1.8, 2.3, .1, a, y, 5));
  for (const s of [-1, 1]) { const a = s * 6.3; g.push(kutu('#e8dcc0', 1.9, 6, 1.9, a, 3, 5.6), silindir('#f3ead2', .62, .72, 9, a, 10.4, 5.6, 14), silindir('#d9c49a', 1.15, .7, .7, a, 14.6, 5.6, 14), koni(KURSUN, 1.35, 1, a, 17.4, 5.6, 14), silindir('#f3ead2', .42, .42, 2, a, 15.9, 5.6, 10), koni(KURSUN, .5, 2.4, a, 19, 5.6, 12)); for (let i = 0; i < 6; i++) { const q = i * PI / 3; g.push(silindir('#fbf7ee', .07, .07, 1.9, a + Math.sin(q) * 1.05, 15.9, 5.6 + Math.cos(q) * 1.05, 5)); } alem(g, a, 20, 5.6, .8); }
  koy(p, g, x, .1, z, ry);
}
export function zazadin(p, t, x, z, ry) { // ovadaki Selçuklu kervansarayı
  const g = [kutu('#cfc2a4', 24, 6, 9, 0, 3, 0), kutu('#a8926c', 24.4, .5, 9.4, 0, 6.1, 0)]; for (const a of [-11.6, -7.4, 7.4, 11.6]) g.push(silindir('#cfc2a4', 1.1, 1.25, 6.4, a, 3.2, 4.6, 8), koni('#a8926c', 1.2, .9, a, 6.8, 4.6, 8)); for (const a of [-9.5, 9.5]) for (const q of [-1, 1]) g.push(kutu('#4a3324', .35, 1.1, .1, a + q, 4, 4.56));
  g.push(kemer('#e4d2ac', 7.6, 9, 1.6, 3.4, 6.6, 0, 0, 5), kemer('#8f7a58', 4.6, 7.4, 1.7, 3.2, 6.4, 0, 0, 5.06), kutu(AHSAP, 3.2, 5.6, .2, 0, 2.8, 4.7)); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) g.push(kutu(i % 2 ? '#8f7a58' : '#f3e6c8', 1.35, .62, .12, s * 3.02, .9 + i * 1.05, 5.86)); for (const a of [-2.6, 2.6]) g.push(yildiz(KTURK, .5, a, 8.1, 5.86));
  t.push(tabela(28, 4.4, .75, 0, 8.15, 5.95).rotateY(ry).translate(x, .1, z)); koy(p, g, x, .1, z, ry);
}
export function kule(p, x, z, ry) {      // Kule Site: kentin 42 katlı simgesi
  const g = [kutu('#e6ebee', 15, 5, 12, 0, 2.5, 0), kutu(CAMK, 13.4, 2.6, .2, 0, 2.2, 6.05), kutu('#1d5fa8', 15.3, .6, 12.3, 0, 5, 0), silindir(CAM, 3.7, 3.9, 38, 0, 23, 0, 20)]; for (let i = 0; i < 18; i++) g.push(silindir('#eef3f5', 3.98, 4.02, .3, 0, 6.4 + i * 2, 0, 20)); for (const a of [0, PI / 2, PI, PI * 1.5]) g.push(kutu('#d5dde1', .9, 38, .9, Math.sin(a) * 3.8, 23, Math.cos(a) * 3.8, a));
  g.push(silindir('#eef3f5', 5, 4, 1.6, 0, 42.4, 0, 20), silindir(CAMK, 4.9, 4.9, 1.6, 0, 43.9, 0, 20), silindir('#eef3f5', 3.4, 5.1, 1, 0, 45.2, 0, 20), silindir('#c9d3d8', .12, .3, 7, 0, 49, 0, 6)); koy(p, g, x, .1, z, ry);
}
export function bilimMerkezi(p, t, x, z, ry) {
  const g = [silindir('#e6ebee', 12, 12.6, 3.4, 0, 1.7, 0, 28), silindir(CAMK, 12.2, 12.2, 1.5, 0, 1.9, 0, 28), silindir('#cfd8dc', 12.8, 12.4, .5, 0, 3.6, 0, 28), kutu('#1d5fa8', 7, 4.4, 3, 0, 2.2, 11.6), kutu(CAM, 5, 3, .2, 0, 1.8, 13.15)];
  const w = new THREE.IcosahedronGeometry(8.6, 2), k = w.attributes.position, A = [], B = []; for (let i = 0; i < k.count; i += 3) { let y = 0; for (let j = 0; j < 3; j++) y += k.getY(i + j); if (y < -2) continue; (i / 3 % 3 ? A : B).push(...k.array.slice(i * 3, i * 3 + 9)); } for (const [P, r] of [[A, CAM], [B, '#f4f8fa']]) { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(P.length / 3 * 2, 2)); q.computeVertexNormals(); g.push(boya(q, r).translate(0, 4, -1)); }
  g.push(kure('#ff9a3d', 1.5, 9.5, 8, 5, 2), halka('#ffd34d', 2.4, .13, 9.5, 8, 5, PI / 2.4), silindir('#cfd8dc', .16, .22, 5, 9.5, 4.4, 5, 7), kure('#4a93b5', .8, -9.6, 7, 6, 2), silindir('#cfd8dc', .12, .18, 4.4, -9.6, 4.2, 6, 7));
  t.push(tabela(27, 6, 1, 0, 3.95, 13.2).rotateY(ry).translate(x, .1, z)); koy(p, g, x, .1, z, ry);
}
export function stadyum(p, x, z) {       // yeşil beyaz panelli stat
  const g = []; for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2, X = Math.sin(a) * 13, Z = Math.cos(a) * 17, r = Math.atan2(Math.sin(a) * 17, Math.cos(a) * 13); g.push(kutu(i % 2 ? '#ffffff' : '#1f9d55', 2.45, 8.2, .5, X, 5, Z, r, -.16), kutu('#cfd8dc', 2.6, 1, .6, X, .6, Z, r)); if (i % 4 === 0) g.push(kutu('#eef3f5', .22, 3, .22, X * .93, 10.2, Z * .93, r)); }
  const h = halka('#eef3f5', 1, .1, 0, 0, 0, PI / 2, 0, 36).scale(11.4, 5, 15.2).translate(0, 11.6, 0); g.push(h, silindir('#cfd8dc', 1, 1, .5, 0, .4, 0, 32).scale(13, 1, 17)); koy(p, g, x, .1, z);
}
export function japonParki(p, t, x, z) {
  const g = [silindir('#46b7d8', 6.6, 6.6, .12, 0, .42, 3, 26), kutu('#a8926c', 5.4, .8, 5.4, 0, .6, -7)]; for (let i = 0; i < 3; i++) { const w = 4.6 - i * 1; g.push(kutu('#fbf3e2', w * .78, 1.8, w * .78, 0, 1.9 + i * 2.6, -7), kutu('#c8283c', w * .8, .2, w * .8, 0, 1.1 + i * 2.6, -7), cati('#35525c', w + 1.4, 1, w + 1.4, 0, 2.8 + i * 2.6, -7)); } g.push(silindir('#e8b93a', .06, .1, 1.8, 0, 9.4, -7, 6));
  for (let i = 0; i < 9; i++) { const u = (i - 4) / 4, y = .5 + 1.5 * (1 - u * u); g.push(kutu('#c8283c', 1.5, .16, 1.55, 0, y, 3 + u * 6.4, 0, u * .42)); for (const a of [-.75, .75]) g.push(kutu('#c8283c', .1, 1, .1, a, y + .5, 3 + u * 6.4)); } for (const a of [-1, 1]) for (let i = 0; i < 3; i++) g.push(silindir(AHSAP, .1, .18, 1.7, a * (5.6 + i * .6), 1.2, -5 + i * 5, 6), yaprak('#ff8fb0', 1.25, a * (5.6 + i * .6), 2.9, -5 + i * 5, .8, i), yaprak('#ffb6cc', .8, a * (5 + i * .6), 3.5, -4.6 + i * 5, .8, i + 3));
  t.push(tabela(31, 3, .6, x - Math.sign(x) * 6.6, 2.4, z + 9)); g.push(silindir(AHSAP, .08, .08, 2.2, -Math.sign(x) * 6.6, 1.1, 8.9, 6)); koy(p, g, x, 0, z);
}
export function kelebekBahcesi(p, x, z, ry) { // kelebek biçimli cam sera
  const g = [kutu('#e6ebee', 5, 3.6, 7, 0, 1.8, 6.6), kutu(CAMK, 3.4, 2.6, .2, 0, 1.6, 10.15), boya(new THREE.CapsuleGeometry(1.5, 13, 5, 12).rotateX(PI / 2), '#f4f8fa').translate(0, 4.6, 0)];
  for (const s of [-1, 1]) for (const [a, b, r, w] of [[6.3, 2.6, 6, 1.1], [5, -6.2, 4.4, 1.05]]) { g.push(kubbe('#bfe9f5', r, s * a, .3, b, .82, 20).scale(1, 1, 1)); for (let i = 0; i < 5; i++) g.push(boya(new THREE.TorusGeometry(r * 1.01, .09, 5, 18, PI), '#ffffff').scale(1, .83, 1).rotateY(i * PI / 5).translate(s * a, .3, b)); g.push(silindir('#d1487a', r * 1.03, r * 1.05, .7, s * a, .5, b, 24)); }
  for (const s of [-1, 1]) g.push(silindir('#35525c', .1, .14, 4, s * 1, 7, 7.6, 6, .7, -s * .4), kure('#ffd34d', .4, s * 1.9, 8.6, 8.9, 1)); koy(p, g, x, .1, z, ry);
}
function dereKopru(p, zm, y) {           // Meram Çayı ve taş köprü
  zm.push(kutu('#46b7d8', 5, .1, PARCA, y * 12.5, .36, 0)); for (const a of [9.8, 15.2]) for (let i = 0; i < 11; i++) p.push(kure(i % 2 ? '#a98a68' : '#c4a47c', .55, y * a, .4, -20 + i * 4, 1, .7, 1.3));
  const g = [0, 1, 2].map(i => kemer('#cfc2a4', 3.6, 3.4, 2.8, 2.5, 2.4 + (i === 1 ? .5 : 0), (i - 1) * 3.6)); for (let i = 0; i < 9; i++) { const u = (i - 4) / 4; g.push(kutu('#a8926c', 1.35, .3, 3, u * 5.2, 3.5 + .5 * (1 - u * u), 0, 0, 0, -u * .1)); for (const q of [-1.4, 1.4]) g.push(kutu('#cfc2a4', 1.35, .7, .25, u * 5.2, 3.95 + .5 * (1 - u * u), q, 0, 0, -u * .1)); } koy(p, g, y * 12.6, .1, 4);
}
function tavusbaba(p, r, x, z) {         // yamaçtaki türbe
  p.push(kure('#6fb158', 9, x, -4.6, z, 2, .85, 1.4)); const g = [kutu('#d6c09a', 4.6, 3.6, 4.6, 0, 1.8, 0), kutu('#a8926c', 4.9, .3, 4.9, 0, 3.7, 0), silindir('#d6c09a', 1.9, 2, .9, 0, 4.2, 0, 10), kubbe(TURK, 2, 0, 4.6, 0, .95, 14), kemer('#f3e6c8', 2.2, 3, .3, 1.1, 2.2, 0, 0, 2.35), kutu(AHSAP, 1, 1.9, .1, 0, .95, 2.32)]; alem(g, 0, 6.3, 0, .8); koy(p, g, x, 2.6, z, x > 0 ? -PI / 2.6 : PI / 2.6); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; agac(p, r, x + Math.cos(a) * 5.6, z + Math.sin(a) * 8.6, .9, .7); }
}
const kelebek = (p, renk, x, y, z, s, ry = 0) => { const g = []; for (const a of [-1, 1]) g.push(boya(new THREE.CircleGeometry(.62, 12).scale(1, .85, 1), renk).translate(a * .6, .3, 0).rotateY(a * -.45), boya(new THREE.CircleGeometry(.4, 10), '#ffd34d').translate(a * .48, -.42, 0).rotateY(a * -.45), boya(new THREE.CircleGeometry(.62, 12).scale(-1, .85, 1), renk).translate(a * .6, .3, 0).rotateY(a * -.45), boya(new THREE.CircleGeometry(.22, 8), '#ffffff').translate(a * .68, .36, .02).rotateY(a * -.45)); g.push(silindir('#26323a', .07, .05, 1.2, 0, 0, .05, 6)); p.push(birles(g).scale(s, s, s).rotateY(ry).translate(x, y, z)); };

// ------------------------------------------------------------------ yeni bölgelerin yol kenarı
export function yanYeni(L, r, b, y, z0, z1) {
  if (b === 8) return yanKampus(L, r, y, z0, z1);
  const { p, ince, cam, t } = L; let z = z0;
  while (z < z1 - 3) {
    const d = Math.min(b === 7 ? 9 + r() * 4 : 8 + r() * 4, z1 - z), zc = z + d / 2, q = r();
    if (b === 5) {
      if (q < .5) {                        // beyaz sıvalı bağ evi ve asma çardağı
        const w = 6 + r() * 2, dd = d - 1.6, x = y * (9.6 + w / 2), yuz = x - y * w / 2, ry = -y * PI / 2; p.push(kutu('#cfc2a4', w, 2.6, dd, x, 1.3, zc), kutu('#fbf3e2', w, 2.8, dd, x, 4, zc), cati(KIREMIT, w + 1.4, 1.9, dd + 1.4, x, 5.4, zc), kutu(AHSAP, 1.5, .14, dd * .8, yuz - y * .7, 2.7, zc), kutu(AHSAP, .08, .7, dd * .8, yuz - y * 1.4, 3.1, zc)); for (const a of [-1, 0, 1]) p.push(kutu(AHSAP, .12, 5.2, .12, yuz - y * 1.4, 2.6, zc + a * dd * .39)); for (const a of [-dd * .24, dd * .24]) cam.push(pencere(1, 1.4, yuz - y * .03, 4.1, zc + a, ry, r())); cam.push(pencere(1.1, 1.3, x - w / 4, 4.1, zc + dd / 2 + .03, 0, r()), pencere(1.1, 1.3, x + w / 4, 4.1, zc + dd / 2 + .03, 0, r()));
        for (let i = 0; i < 4; i++) ince.push(yaprak(i % 2 ? '#74bb5c' : '#4f9e58', .5, yuz - y * 1.3, 5.2, zc - dd * .35 + i * dd * .23, .6, i), yaprak('#b06fd0', .2, yuz - y * 1.4, 4.75, zc - dd * .3 + i * dd * .23, 1.3, i)); if (r() < .5) t.push(tabela(30, 2.4, .5, yuz - y * 1.45, 2.3, zc, ry));
      } else if (q < .82) for (let i = 0; i < 4; i++) { const x = y * (9.2 + i * 3); p.push(kutu('#8a5c38', 1, .2, d - .6, x, .4, zc), kutu(AHSAP, .06, .06, d - 1, x, 1.7, zc)); for (let k = 0; k * 1.7 < d - 1.2; k++) { const zz = z + 1 + k * 1.7; p.push(kutu(AHSAP, .1, 1.5, .1, x, 1, zz)); (i ? ince : p).push(yaprak(k % 2 ? '#74bb5c' : '#4f9e58', .62, x, 1.5, zz + .5, .75, k + i), yaprak('#6d3f8a', .2, x - y * .45, 1.05, zz + .4, 1.5, k)); } }
      else for (let i = 0; i < 3; i++) agac(p, r, y * (9.6 + i * 3.4), zc + (r() - .5) * 3, 1.15 + r() * .4);
    } else if (b === 6) {
      for (let i = 0; i < 3; i++) for (let k = 0; k * 1.5 < d - 1; k++) (i ? ince : p).push(yaprak(GUL[(i + (z * 3 | 0) + 90) % 5], .5, y * (8.2 + i * 1.5), .75 + i * .25, z + .8 + k * 1.5, .75, k + i), yaprak('#4f9e58', .5, y * (8.9 + i * 1.5), .5 + i * .25, z + 1.4 + k * 1.5, .6, k)); p.push(kutu('#74b35a', 14, 1.2, d, y * 20, .5, zc, 0, 0, y * .1, TUR.cim));
      if (q < .35) { const x = y * 14.5; p.push(silindir('#3f7d3a', .16, .24, 5, x, 2.9, zc, 7), kure('#ffd34d', .8, x, 5.6, zc, 1)); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; p.push(kure(GUL[z * 7 + 200 & 3], .85, x + Math.cos(a) * 1.35, 5.6 + Math.sin(a) * 1.35, zc, 1, 1, .4)); } } else if (q < .6) kelebek(p, ['#ff8a2a', '#3a8fe0', '#d1487a'][r() * 3 | 0], y * 13, 3.6, zc, 2.3, -y * .7), p.push(silindir('#35525c', .1, .14, 3, y * 13, 1.7, zc - .1, 6)); else for (let i = 0; i < 2; i++) agac(p, r, y * (13 + i * 4), zc + (r() - .5) * 3, 1.2);
    } else {                               // çağdaş apartman
      const w = 9 + r() * 3, k = 5 + (r() * 5 | 0), h = k * 2.5 + 3.4, dd = d - 1.2, x = y * (10 + w / 2), yuz = x - y * w / 2, ry = -y * PI / 2, R = ['#f3f0ea', '#dfe5e8', '#e9dcc8', '#c96f4a'][r() * 4 | 0], V = ['#1d5fa8', '#c96f4a', '#1f9d55', '#5b666c'][r() * 4 | 0]; p.push(kutu(R, w, h, dd, x, h / 2, zc), kutu('#cfd8dc', w + .5, .4, dd + .5, x, h + .1, zc), kutu(V, .3, h - 3, 1.6, yuz - y * .1, h / 2 + 1.4, zc), kutu('#5b666c', 2, 1.6, 2, x, h + 1, zc));
      cam.push(pencere(dd * .9, 2.4, yuz - y * .04, 1.7, zc, ry, r(), 1)); for (let i = 0; i < k; i++) { const yy = 4.5 + i * 2.5; for (const a of [-1, 1]) { cam.push(pencere(dd * .32, 1.5, yuz - y * .04, yy, zc + a * dd * .3, ry, r())); p.push(kutu('#eef3f5', .9, .14, dd * .36, yuz - y * .4, yy - .95, zc + a * dd * .3)); ince.push(kutu(V, .06, .7, dd * .36, yuz - y * .82, yy - .55, zc + a * dd * .3)); } cam.push(pencere(1.6, 1.4, x - w * .25, yy, zc + dd / 2 + .03, 0, r()), pencere(1.6, 1.4, x + w * .25, yy, zc + dd / 2 + .03, 0, r())); }
      if (r() < .7) t.push(tabela([32, 33, 0, 6][r() * 4 | 0], dd * .5, .7, yuz - y * .1, 3.25, zc, ry));
    }
    z += d;
  }
}
export const bosL = () => ({ p: [], ince: [], cam: [], t: [], h: [], zm: [] });
export const bitir = (b, no, L, yol) => { const son = l => l.length ? sik(birles(l)) : null, kati = karart(birles(L.p)); golgeCiz(no, kati); return { b, yol, zemin: sik(isikUv(birles(L.zm), no)), kati: sik(kati), ince: L.ince.length ? sik(karart(birles(L.ince))) : null, cam: son(L.cam), tabela: son(L.t), hale: son(L.h) }; };

/** Meram, Kelebekler Vadisi ve Selçuklu parçaları (v: 0-4). */
export function parcaYeni(b, v, kapi) {
  const L = bosL(), { p, ince, t, h, zm } = L, r = rastgele(b * 131 + v * 17 + 3), no = b * 8 + v;
  for (const y of [-1, 1]) {
    zm.push(kutu(KALDIRIM[b], 3, .5, PARCA, y * 5.45, .2, 0, 0, 0, 0, TUR.parke), kutu('#c9c6bd', .24, .52, PARCA, y * 4.06, .2, 0), kutu(YAN[b], 34, .4, PARCA, y * 24, .1, 0, 0, 0, 0, b === 7 ? TUR.parke : TUR.cim)); if (b === 7) zm.push(kutu('#3f86c9', 1.1, .02, PARCA, y * 6.1, .456, 0));
    const buyuk = v === 0 || v === 3 || (v === 4 && b !== 5) || (v === 2 && b !== 7), yer = buyuk && y === (v === 3 ? -1 : 1);
    if (!yer) yanYeni(L, r, b, y, -22, 22);
    else if (b === 5) { if (v === 2) tavusbaba(p, r, 17, 0); else { dereKopru(p, zm, y); for (let i = 0; i < 6; i++) agac(p, r, y * (18 + r() * 3), -19 + i * 7.6, 1.2); } }
    else if (b === 6) { if (v === 0 || v === 4) { kelebekBahcesi(p, 20, -1, -PI / 2.4); } else { zm.push(kutu('#46b7d8', 9, .1, 30, y * 14, .36, 0)); for (let i = 0; i < 16; i++) p.push(kure(i % 2 ? '#a98a68' : '#c4a47c', .7, y * (9.4 + (i & 1) * 9.4), .4, -15 + i * 2, 1, .6, 1.2)); for (let i = 0; i < 9; i++) ince.push(silindir('#4f9e58', .55, .55, .06, y * (11 + r() * 6), .45, -12 + i * 3, 10), yaprak('#ff8fb0', .22, y * (11 + r() * 6), .6, -12 + i * 3, .8, i)); for (let i = 0; i < 4; i++) agac(p, r, y * 21, -16 + i * 10, 1.3); } }
    else if (v === 0) { kule(p, 17, -2, -.5); for (let i = 0; i < 4; i++) agac(p, r, 9, -18 + i * 5, .8); } else if (v === 3) { stadyum(p, -24, 0); for (let i = 0; i < 6; i++) p.push(silindir('#cfd8dc', .06, .08, 5, -8.6, 2.6, -19 + i * 7.6, 6), kutu(i % 2 ? '#1f9d55' : '#ffffff', .06, 1.1, 1.7, -8.6, 4.6, -18.1 + i * 7.6)); } else japonParki(p, t, 15.5, 0);
    for (let i = 0; i < 4; i++) {
      const zz = -17 + i * 11 + r() * 2, x = y * 6.5; if (i % 2 === (y > 0 ? 0 : 1)) fener(p, h, y, x, zz); else b === 7 ? agac(p, r, y * 7.6, zz, .8, .3) : bank(ince, y * 6.1, zz, y);
      if (b === 7 && i % 2) { for (const a of [-.5, .5]) ince.push(halka('#26323a', .34, .05, y * 6.1, .8, zz + 4 + a, 0, PI / 2, 12)); ince.push(kutu('#e8324f', .06, .08, .9, y * 6.1, 1.05, zz + 4), kutu('#e8324f', .06, .6, .07, y * 6.1, 1.1, zz + 3.6), kutu('#26323a', .5, .06, .06, y * 6.1, 1.4, zz + 4.45)); }
      if (b !== 7) for (let k = 0; k < 3; k++) ince.push(yaprak(GUL[(i + k) % 5], .27, y * 7.1, .7, zz + 3 + k * 1.1, .8, k + i), yaprak('#4f9e58', .34, y * 7.2, .55, zz + 3.4 + k * 1.1, .7, k));
    }
  }
  if (v === 1) for (let i = 0; i < 15; i++) { const u = i / 14; ince.push(kutu(GUL[i % 5], .55, .6, .04, -7 + u * 14, 9.6 - Math.sin(u * PI) * 1.1, -8, 0, 0, PI / 4)); }
  if (v === 4) kapi(p, t, b); return bitir(b, no, L, yolBitir(yolSerit(-22, 22), no));
}

// ------------------------------------------------------------------ köşe meydanı: önde simge yapı, sağa ve sola sokak
export function koseParca(b) {
  const L = bosL(), { p, ince, t, h, zm } = L, r = rastgele(700 + b * 19), no = b * 8 + 5, K = KALDIRIM[b], yan = b === 3 || b === 2 || b === 8 || (b > 3 && b < 7) ? TUR.cim : TUR.parke, dolgu = (y, z0, z1, a) => { const D = bosL(); yanDoldur(D, r, b, y, z0, z1); for (const k in D) L[k].push(...cevir(D[k], a)); };
  zm.push(kutu(YAN[b], 92, .4, 40, 0, .1, -27, 0, 0, 0, yan), kutu(K, 44, .5, 3, 0, .2, -5.45, 0, 0, 0, TUR.parke), kutu('#c9c6bd', 44, .52, .24, 0, .2, -4.06), kutu(K, 8.4, .1, 8.4, 0, -.03, 0, 0, 0, 0, TUR.parke), yildiz(KTURK, 2.9, 0, 0, 0, 0, .02).rotateX(-PI / 2).translate(0, .035, 0), yildiz('#e8b93a', 1.9, 0, 0, 0, 0, .02).rotateX(-PI / 2).translate(0, .05, 0), yildiz('#f0e2c4', 1.2, 0, 0, 0, 0, .02).rotateX(-PI / 2).translate(0, .065, 0));
  for (const y of [-1, 1]) {
    zm.push(kutu(K, 3, .5, 18.05, y * 5.45, .2, 12.97, 0, 0, 0, TUR.parke), kutu(K, 15.05, .5, 3, y * 14.47, .2, 5.45, 0, 0, 0, TUR.parke), kutu('#c9c6bd', .24, .52, 18, y * 4.06, .2, 13), kutu('#c9c6bd', 18, .52, .24, y * 13, .2, 4.06), kutu(YAN[b], 34, .4, 15.05, y * 23.95, .1, 14.47, 0, 0, 0, yan));
    dolgu(y, 8.4, 22, 0); fener(p, h, y, y * 6.3, 14); fener(p, h, -y, y * 9.6, -6); for (const z of [9, 18]) b === 3 ? kavak(p, r, y * 7.4, z, 6) : agac(p, r, y * 6.4, z, .8, .3); saksi(p, r, y * 3, -5.6); bank(ince, y * 6.1, 11.5, y);
    for (let i = 0; i < 4; i++) ince.push(silindir('#1d4a55', .09, .1, .62, y * 4.6, .76, 5 + i * 1.6, 8), kure('#e8b93a', .1, y * 4.6, 1.1, 5 + i * 1.6), silindir('#1d4a55', .09, .1, .62, y * (5 + i * 1.6), .76, 4.6, 8));
    dolgu(1, y > 0 ? 13 : -22, y > 0 ? 22 : -13, PI / 2);
  }
  saksi(p, r, 0, -5.6); if (b < 2) for (let i = 0; i < 10; i++) guvercin(ince, -3 + r() * 6, -4.9 - r(), r() * 6);
  if (b === 0) { yesilKubbe(p, 0, -18, 0); semazen(p, -7.6, -10); semazen(p, 7.6, -10); } else if (b === 1) aziziye(p, 0, -19, 0); else if (b === 2) tasKilise(p, 0, -15, 0); else if (b === 3) zazadin(p, t, 0, -17, 0); else if (b === 4) { alaaddinCamii(p, 0, -15, 0); } else if (b === 5) { inceKonak(p, L.cam); } else if (b === 6) kelebekBahcesi(p, 0, -20, 0); else if (b === 8) kampusKose(L, r); else bilimMerkezi(p, t, 0, -25, 0);
  if (b === 2 || b === 4 || b === 5) for (const a of [-1, 1]) for (let i = 0; i < 3; i++) agac(p, r, a * (9.5 + i * .8), -10 - i * 4, 1.1);
  const yol = yolBitir(birles([yolSerit(4.06, 22), yolSerit(-22, -4.06, PI / 2), yolSerit(-22, -4.06, -PI / 2)]), no); return bitir(b, no, L, yol);
}
function inceKonak(p, cam) {             // Meram konağı
  const g = [kutu('#cfc2a4', 13, 3.2, 8, 0, 1.6, 0), kutu('#fbf3e2', 13, 3.4, 8, 0, 4.9, 0), kutu('#fbf3e2', 5, 3, 2.4, 0, 5, 4.6), kutu(AHSAP, 5.3, .2, 2.7, 0, 3.4, 4.6), cati(KIREMIT, 14.8, 2.6, 9.8, 0, 6.6, 0), cati(KIREMIT, 6.2, 1.6, 4.4, 0, 6.6, 4.4), kutu(AHSAP, 2, 2.6, .2, 0, 1.3, 4.05)]; for (const a of [-6.4, -2.4, 2.4, 6.4]) g.push(kutu(AHSAP, .2, 6.6, .2, a, 3.3, 4.1)); koy(p, g, 0, .1, -15);
  for (const a of [-5, -3.6, 3.6, 5]) cam.push(pencere(.95, 1.7, a, 5.2, -10.96, 0, .3)); for (const a of [-1.6, 0, 1.6]) cam.push(pencere(1.1, 1.8, a, 5.3, -9.16, 0, .4)); for (const a of [-4.4, 4.4]) cam.push(pencere(1.4, 1.5, a, 2, -10.96, 0, .8));
}

// ------------------------------------------------------------------ ip geçişi: yol biter, altında dere akar (uc 0 baş, 1 son)
export function ipParca(b, uc) {
  const L = bosL(), { p, ince, t, h, zm } = L, r = rastgele(400 + b * 7 + uc), no = b * 8 + 6 + uc, kaya = b === 2, [z0, z1] = uc ? [-22, -14] : [0, 22], kes = uc ? -14 : 0, [g0, g1] = uc ? [-14, 22] : [-22, 0], u = z1 - z0, C1 = kaya ? '#c4a47c' : '#74b35a', g = g1 - g0, gc = (g0 + g1) / 2;
  zm.push(kutu('#46b7d8', 60, .2, g, 0, -10, gc)); p.push(kutu('#a98a68', 90, 11, 1, 0, -5.55, uc ? kes - .5 : kes + .5)); for (let i = 0; i < 26; i++) p.push(kure(i % 3 ? '#a98a68' : '#c4a47c', 1.4 + r() * 1.4, -38 + i * 3 + r(), -1.5 - r() * 8, kes + (uc ? .4 : -.4), 1, 1.2, .8));
  for (const y of [-1, 1]) {
    zm.push(kutu(KALDIRIM[b], 3, .5, u, y * 5.45, .2, (z0 + z1) / 2, 0, 0, 0, TUR.parke), kutu('#c9c6bd', .24, .52, u, y * 4.06, .2, (z0 + z1) / 2), kutu(YAN[b], 34, .4, u, y * 24, .1, (z0 + z1) / 2, 0, 0, 0, TUR.cim)); yanDoldur(L, r, b === 4 ? 6 : b, y, z0 + (uc ? 0 : 3), z1 - (uc ? 1 : 0));
    for (let i = 0; i < g / 5; i++) { const z = g0 + 2.5 + i * 5; p.push(kure(i % 2 ? '#a98a68' : '#c4a47c', 5 + r() * 2.5, y * (25 + r() * 5), -7 + r() * 2, z, 1, 1.3)); agac(p, r, y * (22 + r() * 5), z, 1.1 + r() * .5, -2.2 + r()); p.push(yaprak('#4f9e58', 1.3, y * (17 + r() * 4), -9.4, z, .7, i)); p.push(kure('#c4a47c', .8 + r(), y * (3 + r() * 9), -9.9, z + r() * 3, 1, .6)); }
    p.push(kutu(AHSAP, .14, 1.1, .14, y * 4.4, .9, kes + (uc ? -1.4 : 1.4)), kutu(AHSAP, .14, 1.1, .14, y * 7, .9, kes + (uc ? -1.4 : 1.4)), kutu(AHSAP, 3, .1, .1, y * 5.7, 1.3, kes + (uc ? -1.4 : 1.4)), kutu(AHSAP, 3, .1, .1, y * 5.7, .9, kes + (uc ? -1.4 : 1.4)));
  }
  for (let i = 0; i < 10; i++) zm.push(kutu('#bfe9f5', 3 + r() * 4, .02, .16, -12 + r() * 24, -9.88, g0 + g * (i + .5) / 10)); if (!uc) for (let i = 0; i < 3; i++) p.push(kutu('#ffd34d', 7.6, .03, .28, 0, .02, .5 + i * .7), kutu('#26323a', .9, .035, .28, -3 + i * 2.6, .022, .5 + i * .7));
  return bitir(b, no, L, yolBitir(yolSerit(z0, z1), no));
}
/** Üç halat ve iki uç direği; yerel z=0 ipin başı, -boy sonu. */
export function halatGeo(boy, yuk) {
  const p = [], N = 26; for (const l of [-1, 0, 1]) for (let i = 0; i < N; i++) { const a = -2 + (boy + 4) * i / N, b = -2 + (boy + 4) * (i + 1) / N, ya = yuk(a), yb = yuk(b), e = Math.hypot(b - a, yb - ya); p.push(kutu('#26323a', .045, .045, e, l * SERIT, (ya + yb) / 2, -(a + b) / 2, 0, Math.atan2(yb - ya, b - a))); }
  for (const s of [-2, boy + 2]) { const h = yuk(s); for (const x of [-3.9, 3.9]) p.push(kutu(AHSAP, .34, h + .7, .34, x, (h + .7) / 2, -s), kutu('#8d979d', .7, .3, .7, x, .15, -s)); p.push(kutu(AHSAP, 8.4, .34, .4, 0, h + .3, -s)); for (const l of [-1, 0, 1]) p.push(silindir('#ffd34d', .2, .2, .5, l * SERIT, h, -s, 10, PI / 2), yildiz('#ffd34d', .22, l * SERIT, h + .34, -s + .24)); }
  return sik(birles(p));
}
export const tutamacGeo = () => sik(birles([silindir('#ffd34d', .15, .15, .14, 0, 0, 0, 12, 0, PI / 2), kutu('#26323a', .05, .42, .05, 0, -.2, 0), silindir('#c8283c', .05, .05, 1.1, 0, -.42, 0, 8, 0, PI / 2), ...[-1, 1].map(a => silindir('#ffd34d', .028, .028, 1.02, a * .47, -.93, 0, 6))]));
/** Dönüş okları: yon -1, 1 ya da 0 (iki yön). */
export function okGeo(yon) {
  const p = []; for (const x of yon ? [0] : [-2.3, 2.3]) { const y = yon || Math.sign(x), w = yon ? 6 : 3.8; for (const a of [-w / 2 + .3, w / 2 - .3]) p.push(kutu('#26323a', .16, 2.6, .16, x + a, 1.3, -.1)); p.push(kutu('#ffb52e', w, 1.35, .14, x, 2.3, 0), kutu('#26323a', w + .16, 1.5, .1, x, 2.3, -.04)); for (let i = 0; i < (yon ? 4 : 2); i++) { const q = x + y * (i * 1.35 - (yon ? 2.1 : .75)); for (const s of [-1, 1]) p.push(kutu('#26323a', .8, .24, .06, q, 2.3 + s * .22, .09, 0, 0, -s * y * .72)); } } return sik(birles(p));
}
/** Kapalı yan sokak: ahşap kapılı taş geçit. */
export function kapakGeo() {
  const g = [kemer('#e4d2ac', 16, 8, 1.6, 6, 6), kutu(AHSAP, 6, 6, .5, 0, 3, -.2), kutu('#c7a878', 16.6, .5, 2.2, 0, 8.1, 0)]; for (const a of [-2.2, -.75, .75, 2.2]) g.push(kutu('#5b3a29', .14, 5.4, .1, a, 2.7, .1)); for (const a of [-1, 1]) g.push(silindir(TURK, .5, .5, 7.4, a * 7, 3.7, 1, 10), kubbe(TURK, 1, a * 7, 8.3, 0, 1.1, 12), yildiz(TURK, .6, a * 5, 5.6, .84), yaprak('#4f9e58', 1, a * 5.4, .9, 1.8, .8, a + 2), yaprak('#d8405a', .5, a * 5.2, 1.5, 2.2, .8, 3)); return sik(birles(g));
}
export const kapakTabela = () => sik(tabela(34, 4, .8, 0, 7, .86));

// ------------------------------------------------------------------ koleksiyon eşyaları (yaklaşık 1 birim)
export const esyaGeo = {
  ...malGeo,
  sikke: () => birles([silindir('#b98d5a', .26, .36, .95, 0, .05, 0, 18), kubbe('#b98d5a', .26, 0, .52, 0, .5, 18), halka('#8f6a3e', .355, .035, 0, -.4, 0, PI / 2)]),
  seker: () => birles([...[[-.24, -.2, .1, .3], [.24, -.18, 0, .9], [0, -.2, -.24, .1], [.02, .16, .02, .5]].map(([x, y, z, a]) => kutu('#ffffff', .42, .3, .42, x, y, z, a)), silindir('#d8405a', .56, .46, .12, 0, -.42, 0, 20)]),
  etliekmek: () => birles([boya(new THREE.CapsuleGeometry(.26, .95, 6, 14).scale(1, 1, .32), '#dfa050').rotateZ(.5), boya(new THREE.CapsuleGeometry(.19, .9, 6, 14).scale(1, 1, .4), '#b3402a').rotateZ(.5), ...[-.36, -.12, .12, .36].map((a, i) => kure('#5d9a48', .055, -Math.sin(.5) * a + (i % 2 ? .06 : -.06), Math.cos(.5) * a, .1, 1))]),
  cini: () => birles([yildiz('#ffffff', .62, 0, 0, 0, 0, .12), yildiz(TURK, .54, 0, 0, 0, 0, .16), yildiz('#1d5fa8', .34, 0, 0, 0, 0, .2), yildiz('#ffd34d', .15, 0, 0, 0, 0, .24)]),
  testi: () => birles([boya(new THREE.SphereGeometry(.4, 16, 12).scale(1, 1.1, 1), '#b5633a').translate(0, -.12, 0), silindir('#b5633a', .13, .18, .4, 0, .42, 0, 14), silindir('#c97a4e', .21, .13, .1, 0, .64, 0, 14), halka('#b5633a', .2, .045, .3, .34, 0), halka('#fff6e6', .4, .025, 0, -.02, 0, PI / 2), halka('#fff6e6', .375, .025, 0, -.24, 0, PI / 2)]),
  basak: () => birles([-1, 0, 1].flatMap(s => [silindir('#c9a040', .022, .028, 1.1, s * .16, -.18, 0, 6, 0, -s * .22), ...[...Array(7)].map((_, i) => kure('#f0c24a', .095, s * (.29 + i * .028) + (i % 2 ? .06 : -.06), .22 + i * .085, 0, 1, 1.5, .8))]).concat(halka('#c8283c', .1, .035, 0, -.32, 0, PI / 2))),
  gul: () => birles([...[0, 1, 2, 3, 4].map(i => kure('#e2324f', .24, Math.cos(i * 1.257) * .2, .26, Math.sin(i * 1.257) * .2, 1, .95)), kure('#ff6b82', .22, 0, .38, 0, 1), silindir('#3f7d3a', .035, .035, .8, 0, -.25, 0, 6), kure('#4f9e58', .16, .18, -.18, 0, 1, .4, .7), kure('#4f9e58', .16, -.18, -.34, 0, 1, .4, .7)]),
  kasik: () => birles([1, -1].flatMap(s => [kure('#d99a4e', .22, s * .3, .38, s * .05, 1, 1.35, .45), kure('#c8283c', .13, s * .3, .38, s * .05 + .07, 1, 1.35, .4), silindir('#d99a4e', .05, .04, .9, s * .06, -.2, s * .05, 8, 0, -s * .42)])),
  kelebek: () => { const g = []; kelebek(g, '#ff8a2a', 0, 0, 0, .62); return birles(g); },
  bisiklet: () => birles([halka('#26323a', .3, .045, -.38, -.22, 0), halka('#26323a', .3, .045, .38, -.22, 0), kutu('#1f9d55', .5, .06, .06, .04, .12, 0), kutu('#1f9d55', .5, .06, .06, -.2, -.05, 0, 0, 0, 1.05), kutu('#1f9d55', .52, .06, .06, .12, -.06, 0, 0, 0, .8), kutu('#1f9d55', .4, .06, .06, .32, -.02, 0, 0, 0, -1.1), kutu('#5b3a29', .24, .07, .13, -.16, .24, 0), kutu('#26323a', .05, .05, .42, .24, .28, 0)]),
};
