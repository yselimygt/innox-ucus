// Innox Koşu – özel günler: o günlerde sokağa süs asılır ve ilk koşuyu bitirene küçük bir kostüm verilir. Kuralları ve parkuru değiştirmez.
import * as THREE from 'three';
import { bukuk, boya, kutu, silindir, koni, kure, hale, birles, sik, tuvalDoku } from './yapi.js';

/** gun: ay-gün listesi. faz: koşunun başladığı saat (0 gündüz, 1 akşam). mevsim: ayar "sırayla" iken kullanılır. */
export const OZEL = {
  yilbasi: { ad: 'Yılbaşı', gun: ['12-29', '12-30', '12-31', '01-01', '01-02'], sus: 'isik', kostum: 'bere', faz: 1, mevsim: 3, fisek: true, ne: 'Yılbaşında açılır' },
  arus: { ad: 'Şeb-i Arus', gun: ['12-07', '12-08', '12-09', '12-10', '12-11', '12-12', '12-13', '12-14', '12-15', '12-16', '12-17'], sus: 'kandil', kostum: 'kandil', faz: 1, ne: 'Şeb-i Arus’ta açılır' },
  cocuk: { ad: '23 Nisan', gun: ['04-22', '04-23'], sus: 'balon', kostum: 'kulah', ne: '23 Nisan’da açılır' },
  cumhuriyet: { ad: '29 Ekim', gun: ['10-28', '10-29'], sus: 'bayrak', kostum: 'fular', fisek: true, ne: '29 Ekim’de açılır' },
};
/** '2026-12-31' -> 'yilbasi' ya da null */
export const ozelGun = t => Object.keys(OZEL).find(k => OZEL[k].gun.includes(t.slice(5))) || null;

/** Türk bayrağı, resmî oranlarla: en G ise boy 1,5 G. */
function bayrakDoku() {
  const G = 256, T = tuvalDoku(G * 1.5, G), x = T.x, kirmizi = '#e30a17', daire = (a, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(a * G, G / 2, r * G, 0, 7); x.fill(); };
  x.fillStyle = kirmizi; x.fillRect(0, 0, G * 1.5, G); daire(.5, .25, '#ffffff'); daire(.5625, .2, kirmizi);
  const m = .3625 + 1 / 3 + .125; x.fillStyle = '#ffffff'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = Math.PI + i * Math.PI / 5, r = (i % 2 ? .125 * .381966 : .125) * G; x.lineTo(m * G + Math.cos(a) * r, G / 2 + Math.sin(a) * r); } x.fill();
  T.yenile(); return T.doku;
}
const EN = 4.75, UST = 9.6, SARK = 1.25, N = 14, ipte = x => UST - SARK * (1 - (x / EN) ** 2);
const RENK = ['#ff4b4b', '#ffd34d', '#36e3b4', '#4aa8ff', '#ff8ad0'];
/** Sokağın iki yanındaki direkler ve aralarına gerilen tel. */
function tel(renk = '#2f3b42') { const P = [-1, 1].flatMap(s => [silindir(renk, .06, .09, UST + .1, s * EN, UST / 2, 0, 8), kure('#e8b93a', .13, s * EN, UST + .16, 0)]); for (let i = 0; i < N; i++) { const a = -EN + 2 * EN * i / N, b = a + 2 * EN / N, y0 = ipte(a), y1 = ipte(b); P.push(kutu(renk, Math.hypot(b - a, y1 - y0) + .02, .035, .035, (a + b) / 2, (y0 + y1) / 2, 0, 0, 0, Math.atan2(y1 - y0, b - a))); } return P; }
const dizi = (n, f) => Array.from({ length: n }, (_, i) => { const x = -EN + 2 * EN * (i + 1) / (n + 1); return f(x, ipte(x), i); }).flat();
const SUS = {
  bayrak: () => ({ kati: tel(), bayrak: dizi(5, (x, y) => [new THREE.PlaneGeometry(1.44, .96).translate(x, y - .55, .02)]) }),
  balon: () => ({ kati: [...tel(), ...dizi(5, (x, y, i) => i % 2 ? [kure(RENK[i], .32, x, y - .62, 0, 2, 1.2), koni(RENK[i], .07, .1, x, y - 1.04, 0, 6)] : [])], bayrak: dizi(5, (x, y, i) => i % 2 ? [] : [new THREE.PlaneGeometry(1.26, .84).translate(x, y - .5, .02)]) }),
  kandil: () => ({ kati: [...tel('#4a3a2a'), ...dizi(5, (x, y) => [silindir('#c9962e', .014, .014, .5, x, y - .25, 0, 4), koni('#c9962e', .2, .16, x, y - .52, 0, 8), silindir('#c9962e', .17, .1, .07, x, y - 1.02, 0, 8), kure('#c9962e', .06, x, y - 1.1, 0)])], isik: dizi(5, (x, y) => [silindir('#ffcf6b', .13, .17, .38, x, y - .79, 0, 8)]), hale: dizi(5, (x, y) => [hale('#ffab3d', 1.9, 1.9, x, y - .79, .1)]) }),
  isik: () => ({ kati: tel('#20333b'), isik: dizi(13, (x, y, i) => [kure(RENK[i % 5], .15, x, y - .2, 0, 1, 1.25)]), hale: dizi(13, (x, y, i) => [hale(RENK[i % 5], 1.15, 1.15, x, y - .2, .1)]) }),
};
let bezMat, isikMat; const HAZIR = {};
/** Bir süsün parçaları: { kati, isik, bayrak, hale } */
export function susGeo(ad) {
  if (!HAZIR[ad]) { HAZIR[ad] = {}; for (const [k, P] of Object.entries(SUS[ad]())) HAZIR[ad][k] = k === 'bayrak' || k === 'hale' ? birles(P) : sik(birles(P)); }
  return HAZIR[ad];
}
export const susMat = k => k === 'bayrak' ? bezMat ||= bukuk(new THREE.MeshLambertMaterial({ map: bayrakDoku(), side: THREE.FrontSide })) : isikMat ||= bukuk(new THREE.MeshBasicMaterial({ vertexColors: true }));
