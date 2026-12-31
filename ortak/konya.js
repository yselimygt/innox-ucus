// Innox Koşu – Konya. Dört bölge, her biri 16 parça; yapılar gerçek yerlerden esinlenen sade yorumlardır, ölçekli kopya değildir.
import * as THREE from 'three';
import { rastgele, SERIT, PARCA } from './mantik.js';
import { kutu, silindir, koni, kure, kubbe, kemer, yildiz, birles, tabela, cati, yaprak, pencere, hale, sik, turVer, TUR } from './yapi.js';
import { parcaYeni, koseParca, ipParca, yanYeni, aziziye } from './ikonlar.js';
import { tasBinaParca, kampusParca } from './topluluk.js';
import { golgeCiz, isikUv, yolGeo } from './yol.js';
export { PARCA }; export const BOLGE_BOY = PARCA * 16, BOLGE = ['Mevlana Meydanı', 'Zafer Caddesi', 'Sille', 'Konya Ovası', 'Alaaddin Parkı', 'Meram Bağları', 'Kelebekler Vadisi', 'Selçuklu', 'Kampüs'];
export const TAS = ['#e8d5ae', '#dcc294', '#f0e2c4', '#d8b98a', '#e9cdb0'], TURK = '#12a594', KTURK = '#0b7f79', KURSUN = '#93a2ad', KIREMIT = '#c45a3a', AHSAP = '#7a4a2c', YESIL = ['#4f9e58', '#74bb5c', '#3a8a62'];
const SIRA = [0, 1, 3, 2, 1, 0, 3, 1, 2], PARK_SIRA = [[4, 0, 0, 3, 1, 0, 3, 0], [2, 3, 1, 0, 0, 1, 3, 0]];
/** k. parçanın [bölge, çeşit] ikilisi. Çeşit: 0-3 dolgu ve simge, 4 bölge kapısı, 5 köşe, 6-7 ip geçişi. */
export function parcaSec(o, k) { const B = o.bacak.find(q => k <= q.k1); if (!B) return null; if (k < 0) return [B.b, 2, B.no]; if (k === B.k1) return [B.b, 5, B.no]; if (B.ip && (k === B.ip.k || k === B.ip.k + 1)) return [B.b, 6 + k - B.ip.k, B.no]; const i = k - B.k0; if (!B.b && !B.ikinci && i === 2) return [0, 6, B.no]; return [B.b, B.b === 4 ? PARK_SIRA[+B.ikinci][i] : !i && !B.ikinci ? 4 : SIRA[(i + (B.ikinci ? 1 : 0)) % 9], B.no]; }
const PI = Math.PI;
turVer(TUR.tas, ...TAS, '#ecdcb8', '#dcc08a', '#efdcb0', '#dfc696', '#b9a48a', '#cdb58f', '#e4cf9f', '#cbb58c', '#efe3c8', '#d9a86c', '#f3e6c8', '#e2cfa4', '#d8c398', '#dcc79c', '#e4d2ac', '#d6c09a');
turVer(TUR.kiremit, KIREMIT); turVer(TUR.ahsap, AHSAP, KURSUN, '#17b09e'); turVer(TUR.kaya, '#c7a37a', '#b58f68', '#d4b48c', '#c9ad82', '#c98f5c', '#b97d4c', '#d6a06c', '#6fb158', '#83c266', '#e2b541', '#5d9a48', '#a9764a'); turVer(TUR.parlak, '#0a5f66', '#e8b93a');

// ------------------------------------------------------------------ yapılar
export const alem = (p, x, y, z, s = 1) => p.push(silindir('#e8b93a', .05 * s, .05 * s, .9 * s, x, y + .4 * s, z, 6), kure('#e8b93a', .16 * s, x, y + .25 * s, z));
export function minare(p, x, z, h, renk = '#efe3c8', kulah = KURSUN, halkalar) {
  p.push(silindir(renk, .85, 1, 2.4, x, 1.2, z, 8), silindir(renk, .52, .62, h, x, h / 2 + 2, z, 12), silindir('#d9c49a', .95, .6, .7, x, h * .78 + 2, z, 12), silindir(renk, .95, .95, .5, x, h * .78 + 2.55, z, 12), koni(kulah, .68, 3, x, h + 3.5, z, 12)); alem(p, x, h + 4.9, z);
  if (halkalar) for (let i = 0; i < 6; i++) p.push(silindir(TURK, .6, .62, .22, x, 4 + i * h * .12, z, 12));
}
export function agac(p, r, x, z, s = 1, y = .4) { const c = YESIL[r() * 3 | 0], t = r() * 9; p.push(silindir(AHSAP, .11 * s, .2 * s, 2 * s, x, y + .8 * s, z, 6), yaprak(c, 1.15 * s, x, y + 2.5 * s, z, .9, t), yaprak(c, .82 * s, x + .62 * s, y + 3.1 * s, z + .35 * s, .9, t + 2), yaprak(c, .75 * s, x - .6 * s, y + 3 * s, z - .2 * s, .95, t + 4)); }
export const kavak = (p, r, x, z, h = 7) => { const c = YESIL[r() * 3 | 0]; p.push(silindir(AHSAP, .12, .18, 1.5, x, 1, z, 6), yaprak(c, .95, x, 1 + h * .33, z, h / 3.4, r() * 9), yaprak(c, .7, x + .1, 1.2 + h * .66, z, h / 3, r() * 9)); };
export function semazen(p, x, z) {         // meydandaki heykel
  p.push(silindir('#cbb58c', 1.7, 1.9, .9, x, .8, z, 8), silindir('#b89f74', 1.3, 1.5, .4, x, 1.45, z, 8), koni('#fbf7ee', 1.35, 2.1, x, 2.7, z, 14), silindir('#fbf7ee', .26, .3, 1, x, 3.7, z, 8), kure('#d9a982', .24, x, 4.4, z), silindir('#b98d5a', .17, .21, .62, x, 4.85, z, 8), kutu('#fbf7ee', 1.1, .17, .2, x - .65, 4.2, z, 0, 0, -.55), kutu('#fbf7ee', 1.1, .17, .2, x + .65, 4.2, z, 0, 0, .55));
}
export function yesilKubbe(p, x, z, ry) {
  const g = []; g.push(kutu('#e8d5ae', 13, 5, 11, 0, 2.5, 0), kutu('#d2ba8a', 13.4, .5, 11.4, 0, 5.1, 0));
  for (const a of [-4.6, 0, 4.6]) for (const b of [-3.4, 3.6]) if (a || b > 0) g.push(silindir('#d8c398', 1.75, 1.75, .7, a, 5.6, b, 12), kubbe(KURSUN, 1.8, a, 5.9, b, .85, 12));
  g.push(silindir('#dcc79c', 3.1, 3.3, 2, 0, 6.2, -2.6, 16), silindir(TURK, 2.55, 2.55, 6.4, 0, 10.2, -2.6, 16)); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; g.push(silindir(i % 2 ? '#19b8a5' : KTURK, .47, .47, 6.4, Math.sin(a) * 2.55, 10.2, -2.6 + Math.cos(a) * 2.55, 6)); }
  g.push(silindir('#0a5f66', 3.02, 3.02, .55, 0, 13.4, -2.6, 16), silindir('#e8b93a', 3.06, 3.06, .14, 0, 13.05, -2.6, 16), koni('#17b09e', 3.05, 5, 0, 16.1, -2.6, 16)); alem(g, 0, 18.5, -2.6, 1.5);
  g.push(kemer('#f3e6c8', 4, 6.2, .8, 2.1, 4.5, 0, 0, 5.8), kutu(AHSAP, 2, 4, .2, 0, 2, 5.6), yildiz(TURK, .5, -1.45, 5.2, 6.24), yildiz(TURK, .5, 1.45, 5.2, 6.24)); for (const a of [-4.4, 4.4]) g.push(kemer('#efe0bd', 2.6, 4, .3, 1.3, 3, a, 0, 5.6), kutu('#31707a', 1.2, 2.8, .1, a, 1.4, 5.55));
  p.push(birles(g).rotateY(ry).translate(x, .1, z));
}
function selimiye(p, x, z, ry) {
  const g = [kutu('#ecdcb8', 11, 7, 10, 0, 3.5, 0), kutu('#d3bd90', 11.4, .5, 10.4, 0, 7.1, 0), silindir('#e2cfa4', 4, 4.2, 1.6, 0, 8, 0, 16), kubbe(KURSUN, 4.1, 0, 8.7, 0, .85, 20), kutu('#ecdcb8', 11, 3.4, 3, 0, 1.7, 6.2)];
  alem(g, 0, 12.1, 0, 1.3); for (const a of [-4.4, -2.2, 0, 2.2, 4.4]) g.push(kubbe(KURSUN, 1.05, a, 3.4, 6.2, .8, 10), kemer('#f6ead0', 2.1, 3.5, .3, 1.3, 2.7, a, 0, 7.8), kutu('#3b6f78', 1.2, 2.4, .1, a, 1.2, 7.72)); for (const a of [-1, 1]) minare(g, a * 6.2, 4.4, 14);
  p.push(birles(g).rotateY(ry).translate(x, .1, z));
}
export function inceMinare(p, x, z, ry) {
  const g = [kutu('#dcc08a', 9, 6, 9, 0, 3, -1), kubbe('#b9824f', 3.2, 0, 6, -1.4, .8, 14), kemer('#efdcb0', 5.4, 9, 1.4, 1.9, 5.4, 0, 0, 4), kutu('#4a3324', 1.8, 4.6, .2, 0, 2.3, 3.7)];
  for (const a of [-1, 1]) g.push(kutu('#d3b679', .5, 9.2, .3, a * 1.6, 4.6, 4.8), silindir('#c9a869', .24, .24, 8.6, a * 2.45, 4.3, 4.75, 8), yildiz(TURK, .42, a * .75, 7.3, 4.75)); g.push(kutu('#c9a869', 5.8, .5, 1.7, 0, 9.1, 4));
  g.push(kutu('#e4cf9f', 2.6, 4, 2.6, 5.9, 2, 3)); for (let i = 0; i < 9; i++) g.push(silindir(i % 2 ? TURK : '#b06a42', .86 - i * .012, .87 - i * .012, 1, 5.9, 4.5 + i, 3, 12)); g.push(silindir('#d9b27a', 1.2, .8, .7, 5.9, 13.3, 3, 12), silindir(TURK, 1.2, 1.2, .3, 5.9, 13.75, 3, 12), silindir('#b06a42', .55, .6, .8, 5.9, 14.2, 3, 12));
  p.push(birles(g).rotateY(ry).translate(x, .1, z));
}
function karatay(p, x, z, ry) {
  const g = [kutu('#dfc696', 10, 5, 9, 0, 2.5, 0), silindir(KTURK, 2.7, 2.9, 1.4, 0, 5.6, -1, 16), kubbe(TURK, 2.75, 0, 6.2, -1, .8, 18), kemer('#f4f1e8', 5, 7.4, 1, 2, 4.6, 0, 0, 4.8), kemer('#5f8fb0', 3.5, 5.9, 1.1, 2, 4.6, 0, 0, 4.86), kutu(AHSAP, 1.9, 3.9, .2, 0, 1.95, 4.6)];
  for (const a of [-1.9, 0, 1.9]) g.push(yildiz(KTURK, .36, a, 6.7, 5.35)); alem(g, 0, 8.4, -1); p.push(birles(g).rotateY(ry).translate(x, .1, z));
}
function sehir(p, ince, cam, t, r, y, z, d, b) {       // taş cepheli apartman ve altında dükkân
  const w = 7 + r() * 4, h = b ? 5.5 + r() * r() * 8 : 4.6 + r() * 1.9, x = y * (8.6 + w / 2 + r()), zc = z + d / 2, dd = d - .5, renk = TAS[r() * 5 | 0], yuz = x - y * w / 2, ry = -y * PI / 2, on = zc + dd / 2, A = '#f6ead0', K = '#c7a878';
  p.push(kutu(renk, w, h, dd, x, h / 2, zc), kutu(K, w + .5, .28, dd + .5, x, h + .06, zc), kutu(A, w + .28, .16, dd + .28, x, h - .22, zc), kutu(A, w + .16, .2, dd + .16, x, 3.62, zc), kutu('#a8957a', w + .1, .5, dd + .1, x, .5, zc));
  for (const q of [-1, 1]) p.push(kutu(A, .3, h - .3, .34, yuz + y * .06, h / 2, zc + q * (dd / 2 - .12)));
  if (r() < .55) { p.push(cati(KIREMIT, w + .7, 1.7, dd + .7, x, h + .2, zc)); if (r() < .6) p.push(kutu(K, .6, 1.3, .6, x + w * .18, h + 1.4, zc - dd * .15), kutu('#8a6a4c', .74, .14, .74, x + w * .18, h + 2.1, zc - dd * .15)); }
  else { p.push(kutu(K, w + .1, .55, .2, x, h + .4, on - .1), kutu(K, .2, .55, dd, yuz + y * .1, h + .4, zc)); ince.push(silindir('#eef2f0', .42, .42, 1.2, x, h + 1.15, zc, 8, 0, PI / 2), kutu('#33505c', 1.7, .08, 1.1, x + 1.2, h + .75, zc, 0, .5)); }
  const te = [TURK, '#b3263a', '#e8b93a', '#2e6f8e'][r() * 4 | 0], nt = Math.max(3, dd * .82 / .55 | 0); for (let i = 0; i < nt; i++) p.push(kutu(i % 2 ? '#fff6e6' : te, 1.35, .07, dd * .82 / nt, yuz - y * .58, 2.62, zc + (i - (nt - 1) / 2) * dd * .82 / nt, 0, 0, y * .3)); p.push(kutu(te, .06, .26, dd * .82, yuz - y * 1.2, 2.3, zc));
  const ti = [0, 1, 2, 3, 4, 5, 6, 7, 21][r() * 9 | 0], tw = Math.min(dd * .8, 4.6); t.push(tabela(ti, tw, tw * .17, yuz - y * .1, 3.16, zc, ry)); if (w > 6) t.push(tabela(ti, 3.6, .62, x - y * (w / 2 - 2.2), 3.16, on + .09));
  const n = Math.max(1, dd / 2 | 0), m = Math.max(1, w / 2 | 0);
  for (let yy = 4.75; yy < h - .8; yy += 2.2) {
    for (let i = 0; i < n; i++) { const q = zc + (i - (n - 1) / 2) * 2; cam.push(pencere(1.1, 1.45, yuz - y * .03, yy, q, ry, r())); ince.push(kutu(A, .22, .1, 1.3, yuz - y * .08, yy - .78, q)); if (r() < .28) ince.push(kutu(K, .8, .1, 1.7, yuz - y * .4, yy - .8, q), kutu('#1d4a55', .05, .62, 1.7, yuz - y * .78, yy - .45, q), kutu('#1d4a55', .8, .05, .05, yuz - y * .4, yy - .16, q + .83), yaprak('#d8405a', .22, yuz - y * .7, yy - .1, q - .4, .7, i), yaprak('#74bb5c', .25, yuz - y * .7, yy - .14, q + .3, .7, i + 2)); }
    for (let i = 0; i < m; i++) if (r() < .85) cam.push(pencere(1.1, 1.45, x + (i - (m - 1) / 2) * 2, yy, on + .03, 0, r()));
  }
  cam.push(pencere(dd * .74, 2, yuz - y * .06, 1.52, zc, ry, r(), 1), pencere(Math.min(3.4, w * .5), 2, x - y * (w / 2 - 2.2), 1.52, on + .06, 0, r(), 1));
  if (b) { const bh = h + 2 + r() * 4, bx = x + y * (w / 2 + 5); p.push(kutu(TAS[r() * 5 | 0], 8, bh, dd - 1, bx, bh / 2, zc), cati(KIREMIT, 8.6, 1.6, dd - .4, bx, bh, zc)); }
}
function silleEvi(p, ince, cam, r, y, z, d) {       // taş zemin kat, ahşap cumbalı üst kat, kiremit çatı
  const w = 6 + r() * 2.5, x = y * (8.4 + w / 2 + r() * 1.5), zc = z + d / 2, dd = d - 1, h = 3 + r() * .8, yuz = x - y * w / 2, ust = ['#fbf3e2', '#f3dfb9', '#e7c7a0'][r() * 3 | 0], ry = -y * PI / 2;
  p.push(kutu('#b9a48a', w, h, dd, x, h / 2, zc), kutu(ust, w, 2.7, dd, x, h + 1.35, zc), kutu(AHSAP, w + .12, .22, dd + .12, x, h, zc), kutu(ust, 1.2, 2.1, dd * .45, yuz - y * .55, h + 1.35, zc), kutu(AHSAP, 1.35, .16, dd * .5, yuz - y * .55, h + .28, zc), kutu(AHSAP, 1.35, .16, dd * .5, yuz - y * .55, h + 2.45, zc), cati(KIREMIT, w + 1.2, 1.8, dd + 1.2, x, h + 2.7, zc), kutu(AHSAP, .12, 2.1, 1.15, yuz - y * .05, 1.1, zc + dd * .25), kutu('#d9c49a', .16, 2.5, 1.6, yuz + y * .02, 1.25, zc + dd * .25));
  for (const q of [-1, 1]) { ince.push(kutu(AHSAP, .12, 2.7, .12, yuz - y * .02, h + 1.35, zc + q * dd / 2), kutu(AHSAP, .9, .1, .1, yuz - y * .45, h - .25, zc + q * dd * .2, 0, 0, y * .7)); }
  if (r() < .7) p.push(kutu('#b9a48a', .55, 1.5, .55, x + 1, h + 4, zc));
  for (const a of [-.55, .55]) cam.push(pencere(.78, 1.35, yuz - y * 1.18, h + 1.4, zc + a, ry, r())); for (const a of [-w / 4, w / 4]) cam.push(pencere(.85, 1.3, x + a, h + 1.4, zc + dd / 2 + .03, 0, r())); cam.push(pencere(.85, 1.05, yuz - y * .03, 1.7, zc - dd * .25, ry, r()));
  ince.push(yaprak('#4f9e58', .5, yuz - y * .2, h - .1, zc + dd * .42, 1.4, r() * 9), yaprak('#d8405a', .22, yuz - y * .35, h + .2, zc + dd * .4, 1, 3));
}
function kaya(p, r, x, z) {
  for (let i = 0; i < 6; i++) p.push(kure(['#c7a37a', '#b58f68', '#d4b48c'][i % 3], 5 + r() * 3, x + (r() - .5) * 9, 1 + r() * 2.5, z + (i - 2.5) * 5, 1, 1.25)); const y = Math.sign(x);
  for (let i = 0; i < 7; i++) p.push(kutu('#4a3324', .7, 1.3, 1, x - y * (7.2 + r()), 2 + r() * 5, z - 13 + i * 4.2, r()));
}
export function tasKilise(p, x, z, ry) {
  const g = [kutu('#cdb58f', 9, 6, 8, 0, 3, 0), kutu('#b39a74', 9.3, .4, 8.3, 0, 6.1, 0), silindir('#d6c09a', 2.4, 2.5, 2.6, 0, 7.2, 0, 10), koni(KIREMIT, 2.8, 1.7, 0, 9.3, 0, 10), kemer('#e4d2ac', 4, 5, 1, 2, 3.6, 0, 0, 4.3), kutu(AHSAP, 1.9, 3, .2, 0, 1.5, 4)]; for (let i = 0; i < 5; i++) { const a = (i - 2) * .6; g.push(kutu('#3b6f78', .45, 1.4, .1, Math.sin(a) * 2.45, 7.2, Math.cos(a) * 2.45, a)); } p.push(birles(g).rotateY(ry).translate(x, .1, z));
}
function tarla(p, r, y, z, d) {
  const tur = r() * 3 | 0; if (tur === 0) { p.push(kutu('#e2b541', 24, .9, d - .8, y * 20, .5, z + d / 2)); for (let i = 0; i < 6; i++) p.push(kutu('#f0c95a', 24, .14, .4, y * 20, 1, z + 1 + i * (d - 2) / 5)); }
  else if (tur === 1) { p.push(kutu('#5d9a48', 24, .3, d - .8, y * 20, .3, z + d / 2)); for (let i = 0; i < 9; i++) for (let k = 0; k < 2; k++) { const x = y * (8.8 + k * 2.1 + r()), q = z + .8 + i * (d - 1.6) / 8, h = 1.6 + r() * .5; p.push(silindir('#3f7d3a', .05, .06, h, x, h / 2 + .3, q, 5), silindir('#ffc928', .48, .48, .08, x - y * .1, h + .4, q, 10, PI / 2 - .3), silindir('#5b3a1e', .22, .22, .12, x - y * .1, h + .41, q + .02, 8, PI / 2 - .3)); } }
  else { p.push(kutu('#a9764a', 24, .3, d - .8, y * 20, .3, z + d / 2)); for (let i = 0; i < 5; i++) p.push(kutu('#8a5c38', 24, .25, .5, y * 20, .5, z + 1 + i * (d - 2) / 4)); }
}
function kerpic(p, x, z, r) {        // Çatalhöyük: bitişik kerpiç evler, girişler damdan
  for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) { const h = 2 + ((i * 2 + k * 3) % 4) * .7 + i * .7, a = x + Math.sign(x) * (i * 4.2 - 5), b = z + (k - 2) * 4.3; p.push(kutu(['#c98f5c', '#b97d4c', '#d6a06c'][(i + k) % 3], 4.1, h, 4.2, a, h / 2, b), kutu('#e2b98a', 3.6, .1, 3.7, a, h + .05, b), kutu('#4a2c1a', .9, .08, .9, a + .6, h + .12, b)); if ((i + k) % 2) p.push(kutu(AHSAP, .1, 1.8, .1, a + .3, h + .5, b, 0, .3), kutu(AHSAP, .1, 1.8, .1, a + .9, h + .5, b, 0, .3), kutu(AHSAP, .6, .08, .08, a + .6, h + .8, b + .1)); }
}
function depo(p, t, x, z) {
  for (let i = 0; i < 4; i++) p.push(silindir(i % 2 ? '#e6ebe8' : '#d5dedb', 2.3, 2.3, 10, x, 5, z - 7.5 + i * 4.8, 14), koni('#b9c6c4', 2.5, 1.7, x, 10.8, z - 7.5 + i * 4.8, 14)); p.push(kutu('#c45a3a', 5, 4.5, 6, x, 2.25, z + 14)); t.push(tabela(20, 4.4, .8, x, 3.4, z + 17.05));
  const y = Math.sign(x), a = x - y * 6; p.push(kutu('#d03a2e', 1.1, 1, 2.2, a, 1.3, z), kutu('#d03a2e', 1.1, 1.3, 1, a, 2.1, z + 1), kutu('#bfe6ee', 1, .7, .8, a, 2.2, z + 1.15)); for (const s of [-1, 1]) p.push(silindir('#26323a', .85, .85, .4, a + s * .75, .95, z + 1.1, 12, 0, PI / 2), silindir('#26323a', .45, .45, .3, a + s * .6, .55, z - .8, 10, 0, PI / 2));
}
function kapi(p, t, b) {             // bölge girişindeki taçkapı
  const z = 4, renk = ['#ecdcb8', '#e4cf9f', '#cdb58f', '#d9a86c', '', '#cfc2a4', '#f0d9d2', '#d5dde1', '#e9e2d6'][b]; p.push(kemer(renk, 18, 13, 2, 14.4, 10.6, 0, 0, z), kutu('#c7a878', 18.6, .6, 2.6, 0, 13.2, z)); for (const y of [-1, 1]) { p.push(silindir(TURK, .5, .5, 11, y * 8.4, 5.5, z + 1.1, 10), kubbe(TURK, 1.3, y * 8, 13.5, z, 1.1, 12), yildiz(TURK, .8, y * 6.6, 10.8, z + 1.05), yildiz('#e8b93a', .4, y * 6.6, 10.8, z + 1.1)); } t.push(tabela(b === 8 ? 35 : b > 4 ? 19 + b : 16 + b, 9, 1.5, 0, 11.75, z + 1.06));
}

// ------------------------------------------------------------------ 44 metrelik parça
export const KALDIRIM = ['#ead9b6', '#e2d6bf', '#d3bd99', '#cdb184', '#e6d2aa', '#d9c9a6', '#ead7c4', '#d5dade', '#dcd8cf'], YAN = ['#e2cfa6', '#7db863', '#84b066', '#b9a04e', '#74b35a', '#7fbd62', '#7fbd62', '#c3cbc8', '#7fbd62'];
/** Bir yanın z0..z1 arasını bölgenin yapılarıyla doldurur. */
export function yanDoldur(L, r, b, y, z0, z1) {
  const { p, ince, cam, t } = L; if (b === 4) { for (let z = z0 + 2; z < z1 - 1; z += 4.5) agac(p, r, y * (9 + r() * 6), z, 1 + r() * .4); return; } if (b > 4) return yanYeni(L, r, b, y, z0, z1);
  for (let z = z0; z < z1 - 4;) { let d = Math.min((b === 3 ? 10 : 7) + r() * 5, z1 - z); if (z1 - z - d < 4) d = z1 - z;
    if (b < 2) sehir(p, ince, cam, t, r, y, z, d, b); else if (b === 2) r() < .8 ? silleEvi(p, ince, cam, r, y, z, d) : (agac(p, r, y * 10, z + d / 2, 1.3), agac(p, r, y * 13, z + d / 2 - 2, 1.5)); else { tarla(p, r, y, z, d); if (r() < .5) kavak(p, r, y * (9 + r() * 3), z, 6 + r() * 3); }
    z += d; }
}
export function fener(p, h, y, x, z) { const a = x - y * 1.2; p.push(silindir('#1d4a55', .06, .1, 4.4, x, 2.6, z, 7), silindir('#1d4a55', .17, .22, .5, x, .65, z, 8), kutu('#1d4a55', 1.3, .09, .09, x - y * .6, 4.75, z), koni('#1d4a55', .36, .34, a, 4.78, z, 8), kure('#fff3c0', .2, a, 4.5, z)); h.push(hale('#ffb861', 4.2, 4.2, a, 4.5, z + .1), hale('#ff9f45', 7, 7, a - y * .4, .52, z, -PI / 2)); }
export function kafe(p, r, x, z) { const c = ['#b3263a', TURK, '#e8b93a'][r() * 3 | 0]; p.push(silindir('#fff6e6', .42, .42, .06, x, 1.15, z, 12), silindir('#1d4a55', .04, .04, 2.4, x, 1.6, z, 6), silindir('#1d4a55', .25, .28, .06, x, .5, z, 8)); for (let i = 0; i < 2; i++) p.push(koni(i ? c : '#fff6e6', 1.05 - i * .02, .5, x, 2.72 + i * .015, z, 8, i * PI / 8)); for (const a of [-1, 1]) p.push(kutu(AHSAP, .4, .06, .4, x, .85, z + a * .75), kutu(AHSAP, .4, .5, .05, x, 1.1, z + a * .94), kutu('#1d4a55', .06, .4, .06, x, .64, z + a * .75)); }
export function saksi(p, r, x, z) { p.push(kutu('#d9c9a6', .8, .55, 1.7, x, .7, z)); for (let i = 0; i < 4; i++) p.push(yaprak(i % 2 ? '#d8405a' : ['#ffd34d', '#ff8fb0', '#ffffff'][r() * 3 | 0], .26, x + (r() - .5) * .3, 1.08, z - .6 + i * .4, .8, i)); p.push(yaprak('#4f9e58', .5, x, .95, z, .5, 3)); }
export function bank(p, x, z, y) { p.push(kutu(AHSAP, .5, .08, 1.8, x, .92, z), kutu(AHSAP, .08, .42, 1.8, x + y * .26, 1.22, z), kutu('#1d4a55', .42, .45, .1, x, .68, z - .7), kutu('#1d4a55', .42, .45, .1, x, .68, z + .7)); }
export const guvercin = (p, x, z, a) => p.push(kure('#aab6c0', .13, x, .56, z, 0, .8, 1.4), kure('#7f8d9a', .075, x + Math.sin(a) * .1, .7, z + Math.cos(a) * .14, 0));
export function karart(g) { const P = g.attributes.position, c = g.attributes.color; for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y < 1.7) { const k = .84 + .16 * Math.max(0, y) / 1.7; for (let j = 0; j < 3; j++) c.array[i * 4 + j] *= k; } } return g; }

/** Bir parçanın bütün katmanları; ince ve hale yalnız yakındaki parçalarda çizilir. */
export function parca(b, v) {
  if (!b && v === 6) return tasBinaParca(); if (v === 5) return koseParca(b); if (b === 8) return kampusParca(v, kapi); if (v > 5) return ipParca(b, v - 6); if (b === 4) return park(v); if (b > 4) return parcaYeni(b, v, kapi);
  const r = rastgele(b * 97 + v * 13 + 5), no = b * 8 + v, p = [], ince = [], cam = [], t = [], h = [], zm = [];
  for (const y of [-1, 1]) {
    zm.push(kutu(KALDIRIM[b], 3, .5, PARCA, y * 5.45, .2, 0, 0, 0, 0, TUR.parke), kutu('#c9c6bd', .24, .52, PARCA, y * 4.06, .2, 0), kutu(YAN[b], 34, .4, PARCA, y * 24, .1, 0, 0, 0, 0, b ? TUR.cim : TUR.parke)); if (b !== 3) zm.push(kutu('#f0bf3a', .34, .02, PARCA, y * 4.5, .455, 0));
    if (b < 2) for (let i = 0; i < 11; i++) zm.push(yildiz(i % 2 ? '#3fa59b' : '#d0b06f', .42, 0, 0, 0, 0, .02).rotateX(-PI / 2).translate(y * 5.7, .452, -20 + i * 4));
    const buyuk = ((v === 0 || v === 4) && y === 1) || (v === 3 && y === -1), X = y * 15.5, ry = -y * .85;
    if (buyuk) {
      if (b === 0) { v !== 3 ? yesilKubbe(p, X, 0, ry) : selimiye(p, X + y, 0, ry); semazen(p, y * 9.2, 15); for (let i = 0; i < 6; i++) ince.push(yaprak('#4f9e58', .62, y * (8.4 + i * .8), .6, -13 - i * .9, .8, i), yaprak(i % 2 ? '#d8405a' : '#ff7d95', .3, y * (8.3 + i * .8), 1.05, -12.8 - i * .9, 1, i)); for (let i = 0; i < 14; i++) guvercin(ince, y * (7.4 + r() * 3.4), 4 + r() * 8, r() * 6); }
      else if (b === 1) v !== 3 ? aziziye(p, X + y, 0, ry) : (inceMinare(p, X, 9, ry), karatay(p, X, -11, ry));
      else if (b === 2) v !== 3 ? tasKilise(p, y * 15, 4, ry) : kaya(p, r, y * 19, 0);
      else v !== 3 ? depo(p, t, y * 16, 0) : (kerpic(p, y * 16, 0, r), p.push(silindir(AHSAP, .09, .09, 2.6, y * 8.2, 1.5, 13, 6)), t.push(tabela(11, 3, .6, y * 8.2, 2.7, 13.1)));
      for (let i = 0; i < 5; i++) b === 3 ? kavak(p, r, y * (27 + r() * 6), -18 + i * 9, 8) : agac(p, r, y * (b === 1 ? 8.3 : 8.6), -20 + i * 10 + r() * 2, .85);
    } else yanDoldur({ p, ince, cam, t }, r, b, y, -PARCA / 2, PARCA / 2);
    if (b === 2 && !buyuk) for (let i = 0; i < 3; i++) p.push(kure('#c9ad82', 8, y * 30, 0, -15 + i * 15, 1, 1.1));
    if (b === 3) for (let i = 0; i < 26; i++) ince.push(yaprak(['#e2b541', '#c9b84f', '#8fae4a'][i % 3], .2 + r() * .2, y * (7.1 + r() * .8), .35, -21 + i * 1.65, 1.3, i));
    for (let i = 0; i < 4; i++) {
      const zz = -PARCA / 2 + 5 + i * 11 + r() * 2, x = y * 6.45;
      if (b < 3 && i % 2 === 0) fener(p, h, y, x, zz); else if (b < 3 && r() < .75) { agac(p, r, x, zz, .85, .3); if (b < 2) zm.push(kutu('#8a6a4c', 1, .02, 1, x, .455, zz)); }
      else if (b === 3 && i % 2) p.push(kutu(AHSAP, .12, 1.2, .12, x, 1, zz), kutu(AHSAP, .1, .1, 10, x, 1.3, zz + 4), kutu(AHSAP, .1, .1, 10, x, .95, zz + 4));
      if (b < 2) { const s = r(); s < .3 ? kafe(ince, r, y * 6.5, zz + 5) : s < .6 ? saksi(ince, r, x, zz + 4.5) : bank(ince, x, zz + 4.5, y); for (let k = 0; k < 3; k++) ince.push(silindir('#1d4a55', .09, .1, .62, y * 4.95, .76, zz + k * 1.6, 8), kure('#e8b93a', .1, y * 4.95, 1.1, zz + k * 1.6)); }
      if (b === 2) ince.push(silindir('#b5633a', .3, .2, .7, x - y * .5, .8, zz + 3, 9), yaprak('#4f9e58', .34, x - y * .5, 1.25, zz + 3, .8, i), yaprak('#d8405a', .22, x - y * .4, 1.45, zz + 3.1, .8, i + 1));
    }
    if (v === 2 && b < 3) { const x = y * 6, z0 = -4; p.push(kutu('#1d4a55', 1.9, .14, 6, x, 3.2, z0), kutu(TURK, 2, .1, 6.2, x, 3.32, z0), kutu('#bfe6ee', .08, 1.9, 5.6, x + y * .8, 1.9, z0, 0, 0, 0, TUR.parlak), kutu(AHSAP, .6, .14, 4, x + y * .3, .95, z0)); for (const q of [-2.8, 2.8]) p.push(kutu('#1d4a55', .1, 2.8, .1, x + y * .8, 1.8, z0 + q)); t.push(tabela(8 + b, 1.9, .5, x, 3.65, z0 + 3.05)); h.push(hale('#bfe9ff', 4, 7, x, .5, z0, -PI / 2)); }
    // Tarihi bölgede direk ve tel yoktur; havai hat yalnız Sille ve ova yönünde görünür.
    if (b > 1) for (const z0 of [-11, 11]) p.push(silindir('#5b666c', .1, .15, 12.4, y * 7.3, 6.2, z0, 8), kutu('#5b666c', 3.4, .08, .08, y * 5.7, 12, z0));
  }
  if (b > 1) for (const l of [-1, 0, 1]) p.push(kutu('#3b464c', .035, .035, PARCA, l * SERIT, 11.9, 0)); if (b > 1) for (const z0 of [-11, 11]) p.push(kutu('#3b464c', 8.4, .035, .035, 0, 12.05, z0));
  if (v === 1 && b < 3) for (let i = 0; i < 15; i++) { const u = i / 14, y = 10 - Math.sin(u * PI) * 1.1; ince.push(kutu(['#12a594', '#ffffff', '#e8b93a', '#b3263a'][i % 4], .6, .7, .04, -7.2 + u * 14.4, y, -8, 0, 0, PI / 4), kutu('#1d4a55', 1.1, .05, .05, -7.2 + u * 14.4, y + .4, -8, 0, 0, -Math.cos(u * PI) * .22)); }
  if (v === 4) kapi(p, t, b);
  const kati = karart(birles(p)); golgeCiz(no, kati); const son = L => L.length ? sik(birles(L)) : null;
  return { b, yol: yolGeo(no), zemin: sik(isikUv(birles(zm), no)), kati: sik(kati), ince: ince.length ? sik(karart(birles(ince))) : null, cam: son(cam), tabela: son(t), hale: son(h) };
}


// ------------------------------------------------------------------ Alaaddin Tepesi parkı: 0 yamaç, 1 çay bahçesi, 2 zirve (cami ve köşk), 3 havuz ve güller, 4 giriş kapısı
turVer(TUR.cim, '#74b35a', '#69a852', '#7fbd62'); turVer(TUR.tas, '#d2b98c', '#c4a97b');
export function alaaddinCamii(p, x, z, ry) {
  const g = [kutu('#dcc79c', 17, 5.2, 9, 0, 2.6, 0), kutu('#b89f74', 17.4, .4, 9.4, 0, 5.3, 0), kemer('#f3e6c8', 4.4, 7, .8, 2.1, 4.8, -1, 0, 4.9), kutu(AHSAP, 2, 4.2, .2, -1, 2.1, 4.7), silindir('#e4cf9f', 2.1, 2.2, 3.4, 4.8, 6.8, -1, 10), koni('#8f9aa3', 2.5, 3.6, 4.8, 10.2, -1, 10), silindir('#d8c398', 1.6, 1.7, 2.4, -5.6, 6.4, -1, 8), koni('#8f9aa3', 1.95, 2.6, -5.6, 8.9, -1, 8)];
  for (const a of [-7, -5, 2.6, 4.6, 6.6]) g.push(kemer('#efe0bd', 1.5, 3.4, .25, .8, 2.4, a, .6, 4.55), kutu('#31707a', .75, 2, .1, a, 1.7, 4.52)); for (const a of [-2.5, .5]) g.push(yildiz(TURK, .4, a, 6.2, 5.34)); alem(g, 4.8, 12, -1, 1.2); minare(g, 9.8, 1.5, 12, '#d9a878'); p.push(birles(g).rotateY(ry).translate(x, .1, z));
}
function kosk(p, x, z) {            // II. Kılıçarslan Köşkü kalıntısı ve koruyucu örtüsü
  p.push(kutu('#c4a97b', 3.4, 5, 3.2, x, 2.5, z), kutu('#d2b98c', 1.5, 2.2, 3, x + .6, 6, z)); for (const a of [-1, 1]) for (let i = 0; i < 7; i++) { const u = (i + .5) / 7 * PI / 2; p.push(kutu('#e9edef', 2.1, .28, 5.4, x + a * Math.cos(u) * 4.6, .4 + Math.sin(u) * 8.6, z, 0, 0, Math.atan2(8.6 * Math.cos(u), -4.6 * Math.sin(u) * a))); } p.push(yildiz(TURK, .6, x, 4.2, z + 1.64));
}
function park(v) {
  const r = rastgele(911 + v * 37), p = [], ince = [], cam = [], t = [], h = [], zm = [], GUL = ['#d8405a', '#ff8fb0', '#ffd34d', '#ffffff'];
  for (const y of [-1, 1]) {
    const yamac = v === 0 || v === 4, yuksek = yamac && y === 1, dar = y === -1 && (yamac || v === 1), G = dar ? 6.4 : 12, k0 = 6.6 + G;                       // yokuşta bir yan set set yükselir, öbür yan şehre bakar
    zm.push(kutu('#e6d2aa', 2.7, .5, PARCA, y * 5.3, .2, 0, 0, 0, 0, TUR.parke), kutu('#c47c55', .24, .54, PARCA, y * 4.06, .2, 0), kutu('#74b35a', G, .5, PARCA, y * (6.6 + G / 2), .16, 0));
    if (yuksek) for (let i = 0; i < 3; i++) { const x = 9.6 + i * 4.2, u = 1.5 + i * 1.7; p.push(kutu('#d2b98c', .6, u + .3, PARCA, x, u / 2, 0), kutu('#f0e2c4', .8, .18, PARCA, x, u + .2, 0)); zm.push(kutu(i % 2 ? '#7fbd62' : '#74b35a', 4.4, .3, PARCA, x + 2.3, u, 0)); for (let k = 0; k < 7; k++) k % 2 ? agac(p, r, x + 2 + r(), -20 + k * 6.4 + r() * 2, .85 + r() * .4, u) : ince.push(yaprak(GUL[(k + i) % 4], .42, x + 1, u + .35, -20 + k * 6.4, .8, k), yaprak('#4f9e58', .6, x + 1.2, u + .2, -19 + k * 6.4, .7, k)); }
    else {                                                                             // aşağıda kalan şehir: çim yamaç, çatılar
      zm.push(kutu('#69a852', 21, .4, PARCA, y * (k0 + 8.7), -5.3, 0, 0, 0, -y * .58), kutu('#cdb58f', 60, .4, PARCA, y * (k0 + 46), -11, 0));
      for (let i = 0; i < 9; i++) { const x = y * (k0 + 21 + (i % 3) * 10 + r() * 3), z = -17 + (i / 3 | 0) * 15 + r() * 5, H = 3.5 + r() * 4.5; p.push(kutu(TAS[r() * 5 | 0], 7, H, 9, x, -10.8 + H / 2, z), cati(KIREMIT, 7.8, 1.7, 9.8, x, -10.8 + H, z)); }
      for (let i = 0; i < 5; i++) agac(p, r, y * (k0 + 4 + r() * 6), -19 + i * 9, .9 + r() * .4, -4.6);
    }
    const X = y * 15;
    if (v === 2) y === 1 ? alaaddinCamii(p, 19.5, 0, -.95) : (kosk(p, -13.5, -5), semazen(p, -10.5, 11));
    else if (v === 1) {
      if (y === 1) { p.push(kutu('#f0e2c4', 6, 3.2, 7, X, 1.8, -8), cati(KIREMIT, 7.6, 1.6, 8.6, X, 3.4, -8), kutu(AHSAP, .12, 1.1, 5.6, X - 3.1, 1, -8)); cam.push(pencere(5, 1.7, X - 3.06, 2.3, -8, -PI / 2, .9, 1)); t.push(tabela(22, 4.6, .9, X - 3.95, 3.6, -8, -PI / 2), tabela(22, 4, .8, X, 3.6, -3.65)); for (let i = 0; i < 6; i++) kafe(p, r, 9 + (i % 2) * 3.4, 1 + (i / 2 | 0) * 6.5); p.push(silindir('#c98a4a', .3, .36, .9, X - 3.2, 1.9, -10.6), kure('#e8b93a', .22, X - 3.2, 2.45, -10.6)); }
      else { for (let i = 0; i < 4; i++) kafe(p, r, -8.8 - (i % 2) * 2.2, -14 + i * 7); for (let i = 0; i < 9; i++) p.push(silindir(AHSAP, .07, .07, 1.1, -12.8, .9, -20 + i * 5, 6)); p.push(kutu(AHSAP, .1, .1, PARCA, -12.8, 1.4, 0)); }
    } else if (v === 3) {
      if (y === -1) { p.push(silindir('#e4cf9f', 4.3, 4.5, .8, -12.6, .7, 0, 24), silindir('#46c3d8', 3.85, 3.85, .1, -12.6, 1.1, 0, 24), silindir('#e4cf9f', .5, .8, 1.6, -12.6, 1.6, 0, 10), silindir('#f0e2c4', 1.5, .5, .35, -12.6, 2.5, 0, 12)); for (let i = 0; i < 8; i++) { const a = i * PI / 4; ince.push(silindir('#d8f6ff', .05, .1, 1.9, -12.6 + Math.sin(a) * 1.9, 1.9, Math.cos(a) * 1.9, 5, Math.cos(a) * .6, -Math.sin(a) * .6)); } p.push(koni('#d8f6ff', .3, 1.9, -12.6, 3.5, 0, 8)); for (let i = 0; i < 10; i++) guvercin(ince, -8.6 - r() * 1.4, -7 + r() * 14, r() * 6); }
      else for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) { const x = 9 + k * 2.6, z = -18 + i * 9; p.push(kutu('#5d4630', 1.9, .25, 5.4, x, .5, z, 0, 0, 0)); for (let q = 0; q < 3; q++) (k ? ince : p).push(yaprak('#4f9e58', .62, x, .8, z - 1.7 + q * 1.7, .7, q + i), yaprak(GUL[(i + k) % 4], .44, x, 1.2, z - 1.7 + q * 1.7, .75, q)); }
      for (let i = 0; i < 5; i++) agac(p, r, y * (17 + r()), -19 + i * 9.4, 1.05);
    } else for (let i = 0; i < 5; i++) if (!yuksek) agac(p, r, y * (8.6 + (i % 2) * 2.4 + r()), -18 + i * 9, .9 + r() * .3);
    for (let i = 0; i < 4; i++) { const z = -17 + i * 11; if (i % 2 === (y > 0 ? 0 : 1)) fener(p, h, y, y * 6.3, z); else bank(ince, y * 6.1, z, y); for (let k = 0; k < 3; k++) ince.push(yaprak(GUL[(i + k) % 4], .26, y * 7, .7, z + 3 + k * 1.1, .8, k + i), yaprak('#4f9e58', .34, y * 7.1, .55, z + 3.4 + k * 1.1, .7, k)); }
  }
  if (v === 4) { for (const y of [-1, 1]) { p.push(kutu('#d2b98c', 1.5, 7.4, 1.5, y * 5.6, 3.7, 6), kutu('#f0e2c4', 1.9, .4, 1.9, y * 5.6, 7.5, 6), kubbe(TURK, .9, y * 5.6, 7.7, 6, 1.1, 12), yildiz(TURK, .5, y * 5.6, 5.4, 6.8)); for (let i = 0; i < 6; i++) p.push(yaprak(i % 2 ? '#d8405a' : '#4f9e58', .55, y * (5.1 - i * .8), 7 + Math.sin(i / 6 * PI / 2) * 1.6, 6, .8, i)); }
    for (let i = 0; i < 12; i++) { const a = i / 11 * PI; p.push(kutu('#1d4a55', 1.6, .2, .3, Math.cos(a) * 5, 6.9 + Math.sin(a) * 2, 6, 0, 0, PI / 2 + Math.atan2(2 * Math.sin(a), 5 * Math.cos(a)))); } t.push(tabela(23, 6, 1.1, 0, 7.6, 6.3)); p.push(kutu('#3f7d3a', 6.2, 1.3, .2, 0, 7.6, 6.15)); }
  if (v === 2) for (let i = 0; i < 15; i++) { const u = i / 14, y = 9 - Math.sin(u * PI) * 1.1; ince.push(kutu(['#12a594', '#ffffff', '#e8b93a', '#b3263a'][i % 4], .55, .6, .04, -6.3 + u * 12.6, y, -14, 0, 0, PI / 4)); }
  const no = 32 + v, kati = karart(birles(p)); golgeCiz(no, kati); const son = L => L.length ? sik(birles(L)) : null;
  return { b: 4, yol: yolGeo(no), zemin: sik(isikUv(birles(zm), no)), kati: sik(kati), ince: sik(karart(birles(ince))), cam: son(cam), tabela: son(t), hale: son(h) };
}
