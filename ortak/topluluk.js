// Innox Koşu – InnoMIS Topluluğu: Taş Bina önünde MIS CONNECT ’27, Kampüs bölgesi ve etkinlik hazırlığı eşyaları.
// Taş Bina, belediyenin yayımladığı cephe fotoğraflarından esinlenen sade bir yorumdur; ölçekli kopya değildir.
import * as THREE from 'three';
import { rastgele, PARCA } from './mantik.js';
import { kutu, silindir, koni, kure, kubbe, halka, kemer, birles, boya, tabela, pano, cati, yaprak, pencere, hale, turVer, TUR } from './yapi.js';
import { yolSerit, yolBitir } from './yol.js';
import { agac, fener, saksi, bank, kafe, yanDoldur, semazen, guvercin, KALDIRIM, YAN, KIREMIT, AHSAP } from './konya.js';
import { bosL, bitir } from './ikonlar.js';
const PI = Math.PI, SIVA = '#f6f1e8', PEMBE = '#b58d7f', PEMBEK = '#9c7568', SACAK = '#4b3027', TURUNCU = '#f49f20', KIZIL = '#dc3030', KOYU = '#18181b', BETON = '#aeb0ae', CEPHE = '#fdf8ee', CAMK = '#4a93b5';
turVer(TUR.tas, PEMBE, PEMBEK, BETON);
/** Yerel listeleri döndürüp yerine taşır. */
const yerles = (L, D, x, y, z, ry) => { for (const k in D) for (const g of D[k]) L[k].push(g.rotateY(ry).translate(x, y, z)); };

// ------------------------------------------------------------------ öğrenciler, balonlar, bayraklar
const UST = [TURUNCU, '#2e6f8e', '#ffffff', KIZIL, '#1f9d55', TURUNCU, '#6d3f8a', '#26323a'], TEN = ['#e8b48c', '#d9a07a', '#f0c4a0', '#b97f5a'], SAC = ['#3a2618', '#1d1512', '#6b4326', '#8a5a2c'];
export function ogrenci(p, x, z, ry, i, otur = 0, y = .3) {
  const g = [], u = UST[i % 8], t = TEN[i % 4], b = otur ? .42 : .82; if (otur) for (const a of [-.1, .1]) g.push(kutu('#26405c', .16, .17, .62, a, .36, .28), kutu('#26405c', .15, .36, .16, a, .18, .55)); else for (const a of [-.1, .1]) g.push(kutu('#26405c', .16, .82, .18, a, .41, 0), kutu('#ffffff', .17, .1, .3, a, .05, .05));
  g.push(silindir(u, .19, .25, .62, 0, b + .3, 0, 8), kure(t, .17, 0, b + .82, 0, 1, 1.1), kubbe(SAC[(i * 3) % 4], .19, 0, b + .82, -.02, i % 3 ? 1 : 1.2, 10)); if (i % 3 === 0) g.push(kutu(SAC[(i * 3) % 4], .3, .34, .12, 0, b + .68, -.13));
  const el = i % 4 === 1; g.push(kutu(u, .11, .5, .13, -.27, b + .36, .04, 0, -.25, -.12), el ? kutu(u, .11, .52, .13, .32, b + .78, 0, 0, 0, -.45) : kutu(u, .11, .5, .13, .27, b + .36, .06, 0, -.5, .12)); if (i % 5 === 2) g.push(kutu('#26323a', .3, .42, .16, 0, b + .36, -.27)); if (i % 2 === 0) g.push(kutu('#ffffff', .12, .15, .02, 0, b + .3, .24));
  p.push(birles(g).rotateY(ry).translate(x, y, z));
}
function balon(p, x, y, z, n = 5) { for (let i = 0; i < n; i++) { const a = i * 2.4, q = .3 + i * .1; p.push(kure([TURUNCU, KIZIL, '#ffffff', '#ff7a2a'][i % 4], .34, x + Math.cos(a) * q, y + (i % 3) * .42, z + Math.sin(a) * q, 1, 1.18), kutu('#8d979d', .02, y - .4, .02, x + Math.cos(a) * q * .5, y / 2, z + Math.sin(a) * q * .5)); } }
function bayrak(L, x, z, ry, tip = 'dik') { const D = bosL(); D.p.push(silindir('#cfd8dc', .06, .09, 5.6, 0, 2.8, 0, 7), kutu('#8d979d', .9, .12, .9, 0, .06, 0), kutu('#cfd8dc', 1.75, .06, .06, .75, 5.5, 0), kutu(tip === 'dik' ? KOYU : '#ffffff', 1.6, 3.2, .05, .86, 3.85, 0)); D.t.push(pano(tip, 1.6, 3.2, .86, 3.85, .04)); yerles(L, D, x, .3, z, ry); }

// ------------------------------------------------------------------ Taş Bina
function tasBina(L, x, z, ry) {
  const D = bosL(), { p, cam, t } = D, W = 24, G = 11, on = G / 2;
  p.push(kutu(SIVA, W, 9.2, G, 0, 5.4, 0), kutu(PEMBEK, W + .5, 1, G + .5, 0, .5, 0), kutu(PEMBE, W + .3, .55, G + .3, 0, 5.35, 0), kutu(PEMBE, W + .3, .6, G + .3, 0, 9.75, 0), kutu(SACAK, W + 3, .34, G + 3, 0, 10.2, 0), kutu('#6b473a', W + 2.4, .2, G + 2.4, 0, 9.98, 0), cati(KIREMIT, W + 3, 2, G + 3, 0, 10.36, 0));
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (let i = 0; i < 9; i++) p.push(kutu(i % 2 ? PEMBE : PEMBEK, i % 2 ? 1.5 : 1.05, .94, i % 2 ? 1.05 : 1.5, a * (W / 2 - .42), 1.5 + i * .96, b * (on - .42)));
  for (const y0 of [1.35, 5.8]) {
    for (const a of [-10, -7.6, -5.2, 5.2, 7.6, 10]) { p.push(kemer(PEMBE, 1.56, 3.24, .3, 1.25, 3.05, a, y0, on + .05), kutu(PEMBEK, 2.1, .2, .5, a, y0, on + .15)); cam.push(pencere(1.4, 2.9, a, y0 + 1.5, on + .06, 0, (Math.abs(a) * 7 + y0) % 1)); }
    for (const s of [-1, 1]) for (const b of [-3, 0, 3]) { p.push(kemer(PEMBE, 1.56, 3.24, .3, 1.25, 3.05, s * (W / 2 + .05), y0, b, s * PI / 2)); cam.push(pencere(1.4, 2.9, s * (W / 2 + .06), y0 + 1.5, b, s * PI / 2, .3)); }
  }
  // Üç kemerli çıkma giriş ve üstünde balkon
  const f = on + 2.5; p.push(kutu(PEMBE, 7.4, .5, 2.9, 0, 5.4, on + 1.2), kutu(PEMBE, 7.4, .9, 2.9, 0, 10.3, on + 1.2), kutu(SACAK, 9.6, .34, 5.4, 0, 10.9, on + .6), cati(KIREMIT, 9.6, 1.5, 5.4, 0, 11.06, on + .6), kutu(PEMBEK, 7.8, .95, 3, 0, .48, on + 1.3));
  for (const s of [-1, 1]) p.push(kutu(SIVA, .5, 9.4, 2.5, s * 3.45, 5.4, on + 1.2)); for (const y0 of [.95, 5.65]) for (const a of [-2.3, 0, 2.3]) p.push(kemer(SIVA, 2.35, 4.4, .5, 1.6, 3.8, a, y0, f), kemer(PEMBE, 1.96, 4.02, .6, 1.6, 3.8, a, y0, f)); for (const a of [-1.15, 1.15]) for (const y0 of [.95, 5.65]) p.push(silindir('#e9d8cc', .2, .24, 2.3, a, y0 + 1.15, f + .22, 8));
  p.push(kutu(AHSAP, 2.2, 3.4, .15, 0, 2.6, on + .1), kutu('#33241e', 6.8, 3.8, .1, 0, 7.7, on + .06), kutu(PEMBEK, 6.6, .8, .2, 0, 6, f + .1)); for (let i = 0; i < 5; i++) p.push(kutu('#c9c6c0', 8.4 + i * .9, .2, 1 + i * .5, 0, .86 - i * .2, f + .5 + i * .28));
  t.push(pano('genis', 7.2, 2.4, 0, 6.45, f + .36)); for (const a of [-1, 1]) t.push(pano('dik', 1.35, 2.7, a * 3.95, 7.7, on + .4)); t.push(pano('tas', 3.4, .95, 0, 10.3, f + .22));
  yerles(L, D, x, .3, z, ry);
}
/** Mevlana Meydanı’nın yanındaki Taş Bina ve önündeki MIS CONNECT ’27 alanı. */
export function tasBinaParca() {
  const L = bosL(), { p, ince, t, h, zm } = L, r = rastgele(2027), b = 0, no = 6, R = -.98;
  for (const y of [-1, 1]) {
    zm.push(kutu(KALDIRIM[0], 3, .5, PARCA, y * 5.45, .2, 0, 0, 0, 0, TUR.parke), kutu('#c9c6bd', .24, .52, PARCA, y * 4.06, .2, 0), kutu(y > 0 ? '#c2c3c0' : YAN[0], 34, .4, PARCA, y * 24, .1, 0, 0, 0, 0, TUR.parke), kutu('#f0bf3a', .34, .02, PARCA, y * 4.5, .455, 0));
    for (let i = 0; i < 4; i++) { const z = -18 + i * 11; i % 2 ? (y < 0 || i < 3) && fener(p, h, y, y * 6.45, z) : y < 0 ? agac(p, r, y * 6.45, z, .85, .3) : 0; }
  }
  yanDoldur(L, r, 0, -1, -22, 22); tasBina(L, 21.5, -4, R);
  // Etkinlik kapısı: siyah iskele, geniş ekran, turuncu halı
  const D = bosL(); for (const a of [-4.3, 4.3]) { for (const [u, v] of [[-.25, -.25], [.25, -.25], [-.25, .25], [.25, .25]]) D.p.push(kutu(KOYU, .09, 6.4, .09, a + u, 3.2, v)); for (let i = 0; i < 7; i++) D.p.push(kutu(KOYU, .5, .07, .07, a, .5 + i * .95, .25, 0, 0, i % 2 ? .7 : -.7)); D.p.push(kutu(TURUNCU, .85, .16, .85, a, .08, 0), kure('#ffe2a8', .2, a, 6.7, 0)); D.h.push(hale('#ffb050', 5, 5, a, 6.6, .4)); }
  D.p.push(kutu(KOYU, 9.2, 2.9, .5, 0, 5.2, 0), kutu(TURUNCU, 9.4, .14, .6, 0, 6.7, 0), kutu(KIZIL, 9.4, .14, .6, 0, 3.7, 0), kutu(TURUNCU, 3, .03, 8.4, 0, .04, -3.6), kutu(KIZIL, 3.3, .02, 8.4, 0, .03, -3.6)); D.t.push(pano('genis', 8.4, 2.8, 0, 5.2, .27)); for (const a of [-1.9, 1.9]) for (let i = 0; i < 4; i++) { D.p.push(silindir('#e8b93a', .05, .07, .95, a, .48, -.8 - i * 1.9, 7), kure('#e8b93a', .09, a, .98, -.8 - i * 1.9)); if (i < 3) D.p.push(kutu(KIZIL, .05, .07, 1.9, a, .8, -1.75 - i * 1.9)); } yerles(L, D, 12.8, .3, 4.6, R);
  // Kayıt masası ve arkasında topluluk panosu
  const K = bosL(); K.p.push(kutu('#ffffff', 3.4, 1, .9, 0, .5, 0), kutu(TURUNCU, 3.5, .1, 1, 0, 1.04, 0), kutu('#cfd8dc', 4.2, 2.9, .12, 0, 1.5, -1.9), kutu('#26323a', .5, .32, .04, -.9, 1.27, .1, 0, -.25), kutu('#ffffff', .4, .05, .3, .3, 1.12, .1), kutu('#ffffff', .4, .05, .3, .9, 1.12, .05)); K.t.push(pano('kayit', 3.1, .86, 0, .52, .47), pano('logo', 3.9, 1.09, 0, 2.3, -1.83)); for (const a of [-.9, .8]) ogrenci(K.ince, a, -.95, 0, a > 0 ? 0 : 5, 0, 0); yerles(L, K, 9.4, .3, 13.6, -.35);
  for (const [x, z, a, i] of [[9.2, 16.1, PI - .3, 1], [10.3, 16.9, PI + .2, 2], [8.5, 17.5, PI, 6], [10.4, 7.8, 2.4, 3], [11.6, 8.3, -2.2, 8], [14.6, 9.2, 2, 4], [15.4, 8.3, -1.2, 7], [8.7, 2.4, -1, 9], [8.6, .9, -.5, 0], [13.5, 2.6, 2.1, 10], [15.6, .9, 2.2, 13], [9, -8.6, -.6, 11], [9.6, -9.8, .3, 12], [8.9, -15, -.8, 14]]) ogrenci(ince, x, z, a, i);
  bayrak(L, 7.6, -2.6, 0, 'dik2'); bayrak(L, 7.6, -9.4, 0); bayrak(L, 7.6, -15.6, 0, 'dik2'); balon(p, 8.4, 3.2, 3.9); balon(p, 16.4, 3.2, 9.6); balon(p, 11.9, 3, 14.8, 4);
  p.push(kutu(BETON, 5.4, 1.7, .5, 12.6, 1.1, 19.2, -.25)); t.push(pano('kul', 4.6, 1.28, 12.52, 1.15, 19.47, -.25)); for (let i = 0; i < 4; i++) saksi(ince, r, 18 + i * 2.4, 14 - i * .6);
  for (let i = 0; i < 5; i++) agac(p, r, 19 + i * 3.2, 19.5 - (i & 1), 1.1); for (const [x, z] of [[33, 6], [31, -17], [11, -19], [15, -20]]) agac(p, r, x, z, 1.1);
  // Yolun üstünde karşılama afişi
  for (const y of [-1, 1]) p.push(silindir('#26323a', .13, .18, 12, y * 6.9, 6.2, -19, 8), kure(TURUNCU, .26, y * 6.9, 12.3, -19)); p.push(kutu(KOYU, 8.7, 2.9, .12, 0, 10.7, -19)); for (const a of [12.1, 9.3]) p.push(kutu('#26323a', 13.8, .06, .06, 0, a, -19)); t.push(pano('genis', 8.4, 2.8, 0, 10.7, -18.92));
  return bitir(b, no, L, yolBitir(yolSerit(-22, 22), no));
}

// ------------------------------------------------------------------ Kampüs
function fakulte(L, x, z, ry, w, kat, ad, pan) {
  const D = bosL(), { p, cam, t } = D, H = kat * 3 + 1.2, G = 9, on = G / 2; p.push(kutu(CEPHE, w, H, G, 0, H / 2, 0), kutu('#cfc6b6', w + .5, .4, G + .5, 0, H + .1, 0), kutu('#8d979d', w + .2, .7, G + .2, 0, .35, 0), kutu('#5b666c', 3, 1.4, 3, w * .25, H + .9, -1));
  for (let i = 0; i < kat; i++) { for (let a = -w / 2 + 1.6; a < w / 2 - 1; a += 2.3) if (i || Math.abs(a) > 2.9) cam.push(pencere(1.7, 1.9, a, 2.2 + i * 3, on + .03, 0, Math.abs(a * 3.7 + i * .31) % 1)); for (const s of [-1, 1]) for (const b of [-2.4, 0, 2.4]) cam.push(pencere(1.6, 1.9, s * (w / 2 + .03), 2.2 + i * 3, b, s * PI / 2, .4)); if (i) p.push(kutu('#d8cfbf', w + .16, .22, G + .16, 0, .7 + i * 3, 0)); }
  for (let a = -w / 2 + .45; a < w / 2; a += 2.3) p.push(kutu('#cfc6b6', .3, H - .4, .4, a, H / 2, on + .1)); p.push(kutu('#26405c', 6.4, .3, 2.6, 0, 3.5, on + 1.3), kutu('#ffffff', 6.5, .12, 2.7, 0, 3.7, on + 1.3)); for (const a of [-2.8, 2.8]) p.push(silindir('#eef3f5', .14, .14, 3.4, a, 1.7, on + 2.2, 8)); cam.push(pencere(4.6, 2.7, 0, 1.75, on + .06, 0, .9, 1)); for (let i = 0; i < 3; i++) p.push(kutu('#c9c6c0', 6 + i * .8, .16, 1 + i * .5, 0, .4 - i * .15, on + .5 + i * .25));
  t.push(tabela(ad, 5.4, .9, 0, 4.35, on + .34)); if (pan) t.push(pano('dik', 2, 4, -w / 2 + 3.9, H - 2.7, on + .36), pano('amblem', 2.1, 2.1, w / 2 - 3.9, H - 1.8, on + .36)); yerles(L, D, x, .3, z, ry);
}
function stant(L, x, z, ry) {            // topluluk tanıtım standı
  const D = bosL(); for (const a of [-1.9, 1.9]) for (const b of [-1.3, 1.3]) D.p.push(kutu('#eef3f5', .09, 2.7, .09, a, 1.35, b)); D.p.push(cati(TURUNCU, 4.5, 1.1, 3.3, 0, 2.7, 0), kutu('#ffffff', 4.4, .34, .08, 0, 2.62, 1.6), kutu('#ffffff', 3.2, 1, .8, 0, .5, .9), kutu(TURUNCU, 3.3, .08, .9, 0, 1.03, .9), kutu('#ffffff', 3.9, 2.2, .06, 0, 1.4, -1.3)); D.t.push(pano('logo', 3, .84, 0, .53, 1.32), pano('amblem', 1.7, 1.7, 0, 1.75, -1.25)); D.ince.push(kutu('#26323a', .5, .32, .04, -.8, 1.24, .9, 0, -.25)); for (const a of [-.9, .7]) ogrenci(D.ince, a, -.1, 0, a > 0 ? 0 : 5, 0, 0); ogrenci(D.ince, .3, 2.4, PI, 1, 0, 0); ogrenci(D.ince, -1, 2.7, PI - .4, 6, 0, 0); yerles(L, D, x, .3, z, ry);
}
export function yanKampus(L, r, y, z0, z1) {
  const { p, ince } = L; for (let z = z0; z < z1 - 3;) { const d = Math.min(9 + r() * 4, z1 - z), c = z + d / 2, q = r(), i = (r() * 40 | 0);
    if (q < .4 && d > 7) { const k = 2 + (r() * 2 | 0), D = bosL(), w = d - 1.4; D.p.push(kutu(r() < .5 ? CEPHE : '#f7e3cc', w, k * 3 + 1, 7, 0, k * 1.5 + .5, 0), kutu('#cfc6b6', w + .4, .35, 7.4, 0, k * 3 + 1.1, 0)); for (let u = 0; u < k; u++) for (let a = -w / 2 + 1.3; a < w / 2 - .6; a += 2) D.cam.push(pencere(1.5, 1.8, a, 2.1 + u * 3, 3.53, 0, r())); for (let u = 0; u < k; u++) for (const a of [-1.8, 1.8]) for (const s of [-1, 1]) D.cam.push(pencere(1.5, 1.8, s * (w / 2 + .03), 2.1 + u * 3, a, s * PI / 2, r())); yerles(L, D, y * 16.5, .3, c, -y * PI / 2); agac(p, r, y * 9.4, c, 1); }
    else { for (let k = 0; k < 3; k++) agac(p, r, y * (12.5 + k * 3.4), c + (r() - .5) * d * .7, 1 + r() * .4); p.push(yaprak('#4f9e58', .6, y * 8.6, .6, c + 3, .7, i)); for (let k = 0; k < 3; k++) { const a = k * 2.1 + i, o = y * 9.6; ogrenci(ince, o + Math.sin(a) * 1, c + Math.cos(a) * 1, a + PI, i + k, 1, .02); } ince.push(kutu('#ffffff', .5, .04, .36, y * 9.6, .34, c, i), kutu(['#d8405a', '#2e6f8e', TURUNCU][i % 3], 2.2, .03, 2, y * 9.6, .32, c, .3)); }
    z += d; }
}
function bisikletlik(p, x, z) { for (let i = 0; i < 4; i++) { const q = z + i * .8; for (const a of [-.45, .45]) p.push(halka('#26323a', .33, .045, x + a, .68, q, 0, 0, 12)); p.push(kutu(['#e8324f', '#1f9d55', '#2e6f8e', TURUNCU][i], .8, .06, .06, x, 1, q, 0, 0, .1), kutu('#26323a', .06, .06, .44, x + .42, 1.28, q), kutu('#26323a', .24, .06, .13, x - .3, 1.2, q)); } p.push(kutu('#8d979d', .08, .5, 3.4, x, .55, z + 1.2)); }
/** Kampüs parçaları (v: 0-4). */
export function kampusParca(v, kapi) {
  const L = bosL(), { p, ince, t, h, zm } = L, b = 8, r = rastgele(8080 + v * 17), no = b * 8 + v;
  for (const y of [-1, 1]) {
    zm.push(kutu(KALDIRIM[b], 3, .5, PARCA, y * 5.45, .2, 0, 0, 0, 0, TUR.parke), kutu('#c9c6bd', .24, .52, PARCA, y * 4.06, .2, 0), kutu(YAN[b], 34, .4, PARCA, y * 24, .1, 0, 0, 0, 0, TUR.cim), kutu(TURUNCU, .3, .02, PARCA, y * 4.5, .455, 0));
    const yer = (v === 0 || v === 2 || v === 4) && y === 1 || v === 3 && y === -1; if (!yer) yanKampus(L, r, y, -22, 22);
    else if (v === 0 || v === 4) { fakulte(L, 18.5, -5, -.8, 20, 3, 38, 1); for (let i = 0; i < 4; i++) ogrenci(ince, 9.5 + i, 5 + (i % 2) * 1.6, i * 1.7, i + 3); for (let i = 0; i < 3; i++) agac(p, r, 11 + i * 4, 15 + (i & 1), 1.1); bisikletlik(ince, 9.2, -16); }
    else if (v === 2) { stant(L, 10.8, 5, -.75); bayrak(L, 7.7, 10.5, 0, 'dik2'); bayrak(L, 7.7, -2.5, 0); balon(p, 14, 3.2, 8.5); for (let i = 0; i < 6; i++) agac(p, r, 13 + (i % 3) * 4, -18 + i * 5.4, 1.2); for (let i = 0; i < 5; i++) ogrenci(ince, 9 + (i % 3) * 1.3, -6 - i * 1.7, i * 1.3, i + 4, i % 2, i % 2 ? .02 : .3); }
    else { fakulte(L, -19, 4, .85, 17, 2, 36); const D = bosL(); D.p.push(kutu('#ffffff', 6, 3, 5, 0, 1.5, 0), cati(TURUNCU, 7, 1, 6, 0, 3, 0)); D.cam.push(pencere(4.8, 1.9, 0, 1.5, 2.53, 0, .9, 1)); D.t.push(tabela(37, 4, .7, 0, 2.75, 2.6)); yerles(L, D, -14.5, .3, -14, .9); for (let i = 0; i < 4; i++) kafe(p, r, -8.9 - (i % 2) * 2, -17 + i * 3.4); for (let i = 0; i < 4; i++) ogrenci(ince, -8 - (i % 2) * 2.4, -15 + i * 3.4, i * 2, i + 6); agac(p, r, -10, 14, 1.1); agac(p, r, -9.4, 19, .9); }
    for (let i = 0; i < 4; i++) { const z = -17 + i * 11, x = y * 6.4; if (i % 2 === (y > 0 ? 0 : 1)) fener(p, h, y, x, z); else i > 1 ? agac(p, r, x, z, .8, .3) : bank(ince, y * 6.1, z, y); if (i % 2) ogrenci(ince, y * 5.9, z + 3.4, y > 0 ? PI : 0, i * 3 + v + (y > 0 ? 0 : 5), 0, .45); }
  }
  if (v === 1) for (let i = 0; i < 15; i++) { const u = i / 14; ince.push(kutu([TURUNCU, '#ffffff', KIZIL][i % 3], .55, .6, .04, -7 + u * 14, 9.6 - Math.sin(u * PI) * 1.1, -8, 0, 0, PI / 4)); }
  if (v === 4) kapi(p, t, b); return bitir(b, no, L, yolBitir(yolSerit(-22, 22), no));
}
/** Kampüs köşesi: fakülte önünde açık hava amfisi. */
export function kampusKose(L, r) {
  const { p, ince } = L; fakulte(L, 0, -24, 0, 26, 3, 38, 1); for (let i = 0; i < 4; i++) p.push(kutu('#d9d3c7', 13 - i * .6, .45, 1.2, 0, .55 + i * .42, -10.6 - i * 1.2)); for (let i = 0; i < 9; i++) ogrenci(ince, -5 + i * 1.25, -10.7 - (i * 5 % 4) * 1.2, (r() - .5) * .8, i + 2, 1, .5 + (i * 5 % 4) * .42); for (const a of [-1, 1]) { bayrak(L, a * 9 - (a > 0 ? 0 : 1.6), -8.6, 0, a > 0 ? 'dik' : 'dik2'); for (let i = 0; i < 3; i++) agac(p, r, a * (11.5 + i * 2), -11 - i * 3.4, 1.1); }
}

// ------------------------------------------------------------------ etkinlik hazırlığı eşyaları
export const malGeo = {
  afis: () => birles([kutu('#ffffff', .82, 1.12, .05, 0, 0, 0), kutu(KOYU, .74, 1.04, .06, 0, 0, 0), halka(TURUNCU, .2, .045, 0, .2, .04), halka('#ea5a2a', .1, .035, 0, .2, .04), kutu('#ffffff', .52, .09, .08, 0, -.17, 0), kutu(TURUNCU, .36, .09, .08, 0, -.32, 0), silindir('#cfd8dc', .04, .04, .92, 0, .57, 0, 8, 0, PI / 2), silindir('#cfd8dc', .04, .04, .92, 0, -.57, 0, 8, 0, PI / 2)]),
  kart: () => birles([kutu(TURUNCU, .07, .62, .03, -.16, .47, 0, 0, 0, -.42), kutu(TURUNCU, .07, .62, .03, .16, .47, 0, 0, 0, .42), kutu('#8d979d', .12, .12, .06, 0, .2, 0), kutu('#ffffff', .62, .78, .06, 0, -.24, 0), kutu(TURUNCU, .62, .2, .07, 0, .05, 0), kure('#e8b48c', .11, 0, -.18, .03, 1, 1, .5), kutu('#2e6f8e', .28, .13, .08, 0, -.35, 0), kutu(KOYU, .42, .06, .08, 0, -.51, 0)]),
  laptop: () => birles([kutu('#aeb6bb', 1.05, .07, .7, 0, -.3, .1), kutu('#26323a', .86, .02, .36, 0, -.255, .02), kutu('#aeb6bb', 1.05, .72, .06, 0, .06, -.32, 0, -.22), kutu('#0f2733', .95, .62, .07, 0, .065, -.31, 0, -.22), halka(TURUNCU, .17, .04, 0, .08, -.27, -.22), kutu(KIZIL, .2, .04, .04, 0, .08, -.27, 0, -.22, .75)]),
  ikram: () => birles([kutu('#8a5c38', 1.1, .07, .56, 0, -.2, 0), silindir('#8a5c38', .06, .06, .28, .66, -.2, 0, 8, 0, PI / 2), boya(new THREE.CapsuleGeometry(.17, .72, 5, 12).rotateZ(PI / 2).scale(1, .4, 1), '#dfa050').translate(-.08, -.12, .04), boya(new THREE.CapsuleGeometry(.12, .7, 5, 12).rotateZ(PI / 2).scale(1, .5, 1), '#b3402a').translate(-.08, -.08, .04), ...[-.32, -.08, .16].map((a, i) => kure('#5d9a48', .045, a, -.02, .02 + (i % 2) * .06, 1)), silindir('#c98a4a', .13, .1, .3, .28, .02, -.14, 12), silindir('#ffffff', .125, .125, .05, .28, .17, -.14, 12)]),
};
