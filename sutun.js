// Innox Uçuş – sütunlar. Her tasarımın ağzı y=0'dadır ve aşağı uzanır; üst sütun aynı parçanın ters çevrilmişidir.
import { kutu, silindir, kure, yaprak, yildiz, birles, sik, turVer, TUR } from './ortak/yapi.js';
const BOY = 26, TURK = '#12a594', TAS = '#f0dfb6', ALTIN = '#e8b93a'; turVer(TUR.parlak, ALTIN);
const agiz = (P, renk, bant) => P.push(silindir(bant, .66, .66, .03, 0, .005, 0, 24), silindir(renk, .5, .5, .03, 0, .02, 0, 24), silindir(renk, .97, .97, .5, 0, -.25, 0, 20), silindir(bant, .9, .9, .16, 0, -.58, 0, 20), silindir(renk, .84, .74, .4, 0, -.86, 0, 20));
const TASARIM = {
  cini() {      // Yeşil Kubbe'nin dilimli gövdesi
    const P = [silindir('#0b7f79', .66, .66, BOY, 0, -BOY / 2 - .3, 0, 16)]; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; P.push(silindir(i % 2 ? '#1cc0ac' : TURK, .17, .17, BOY - 1, Math.sin(a) * .66, -BOY / 2 - .5, Math.cos(a) * .66, 6)); }
    for (let y = 4; y < BOY; y += 4) P.push(silindir(ALTIN, .87, .87, .16, 0, -y, 0, 20), silindir(TAS, .86, .86, .3, 0, -y - .22, 0, 20)); agiz(P, TAS, ALTIN); P.push(yildiz(TURK, .2, 0, -.25, .97, 0, .05)); return P;
  },
  tugla() {     // İnce Minare'nin tuğla ve çini kuşakları
    const P = []; for (let i = 0; i < BOY; i++) P.push(silindir(i % 3 === 2 ? TURK : i % 2 ? '#b8683f' : '#a85a35', .78, .78, 1.01, 0, -i - .8, 0, 18)); for (let y = 2.5; y < BOY; y += 6) P.push(yildiz(ALTIN, .26, 0, -y, .8, 0, .06)); agiz(P, TAS, TURK); return P;
  },
  silo() {      // ova siloları
    const P = [silindir('#eef2ee', .8, .8, BOY, 0, -BOY / 2 - .3, 0, 18)]; for (let y = 1.6; y < BOY; y += 1.2) P.push(silindir('#b4c4c4', .84, .84, .1, 0, -y, 0, 18)); for (const a of [-.16, .16]) P.push(kutu('#5b6b72', .05, BOY, .05, a, -BOY / 2, .85)); for (let y = 1.4; y < BOY; y += .6) P.push(kutu('#5b6b72', .34, .05, .05, 0, -y, .86)); agiz(P, '#d8443a', '#ffffff'); return P;
  },
  dal() {       // sarmaşıklı ağaç gövdesi
    const P = [silindir('#8a5a36', .6, .6, BOY, 0, -BOY / 2, 0, 10)], G = ['#ff8fb0', '#ffd34d', '#ffffff', '#c78bff']; for (let i = 0; i < 46; i++) { const a = i * .85, y = -1.3 - i * .54; P.push(yaprak(i % 2 ? '#4f9e58' : '#6fbf5a', .3, Math.sin(a) * .62, y, Math.cos(a) * .62, .8, i)); if (i % 3 === 0) P.push(kure(G[i / 3 % 4], .15, Math.sin(a + .5) * .78, y + .1, Math.cos(a + .5) * .78)); }
    P.push(silindir('#a9713f', .95, .9, .5, 0, -.25, 0, 14), silindir('#e6bd84', .8, .8, .06, 0, .01, 0, 14), silindir('#c98f58', .5, .5, .08, 0, .015, 0, 14)); for (let i = 0; i < 9; i++) { const a = i * .7; P.push(yaprak('#4f9e58', .32, Math.sin(a) * .74, -.72, Math.cos(a) * .74, .8, i)); } return P;
  },
  tente() {     // Zafer: dükkân tenteleri gibi çizgili
    const P = [silindir('#0f3d4c', .7, .7, BOY, 0, -BOY / 2 - .3, 0, 12)]; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; P.push(kutu(i % 2 ? '#c8283c' : '#fff6e6', .37, BOY - 1, .1, Math.sin(a) * .76, -BOY / 2 - .5, Math.cos(a) * .76, a)); } for (let y = 5; y < BOY; y += 5) P.push(silindir('#0f3d4c', .9, .9, .34, 0, -y, 0, 20), silindir(ALTIN, .93, .93, .08, 0, -y, 0, 20)); agiz(P, '#0f3d4c', ALTIN); return P;
  },
  gul() {       // Alaaddin Parkı: kesme taş ve sarmaşık güller
    const P = [], T = ['#f0dfb6', '#e2cfa4', '#ead7ae']; for (let i = 0; i * .8 < BOY; i++) P.push(kutu(T[i % 3], 1.42, .76, 1.42, 0, -.7 - i * .8, 0, i % 2 ? .04 : -.03)); for (let i = 0; i < 44; i++) { const a = i * 1.1, y = -1.5 - i * .55, r = .84; P.push(yaprak('#4f9e58', .25, Math.sin(a) * r, y, Math.cos(a) * r, .8, i)); if (i % 2) P.push(kure(['#e2375f', '#ff8fb0', '#fff6e6'][i % 3], .15, Math.sin(a + .3) * (r + .12), y + .15, Math.cos(a + .3) * (r + .12))); }
    P.push(kutu('#d2b98c', 1.8, .5, 1.8, 0, -.25, 0), kutu('#fff6e6', 1.6, .05, 1.6, 0, .01, 0)); return P;
  },
  kasik() {     // Meram: boyalı tahta kaşık sapları
    const P = [silindir('#dca45e', .62, .62, BOY, 0, -BOY / 2 - .3, 0, 16)], R = ['#c8283c', '#2f8f4e', '#0f3d4c']; for (let y = 2.4, i = 0; y < BOY; y += 2.2, i++) { P.push(silindir(R[i % 3], .68, .68, .5, 0, -y, 0, 18), silindir(ALTIN, .7, .7, .07, 0, -y + .3, 0, 18), silindir(ALTIN, .7, .7, .07, 0, -y - .3, 0, 18)); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; P.push(kure('#fff6e6', .09, Math.sin(a) * .68, -y, Math.cos(a) * .68)); } }
    P.push(silindir('#c98a44', .97, .8, .55, 0, -.28, 0, 20), silindir('#e9bd7d', .84, .84, .04, 0, .0, 0, 20), silindir('#b87a38', .6, .6, .03, 0, .02, 0, 20), silindir('#c98a44', .72, .62, .5, 0, -.75, 0, 18)); return P;
  },
  kule() {      // Selçuklu: Kule Site gibi camlı kule
    const P = [silindir('#2f7fb8', .76, .76, BOY, 0, -BOY / 2 - .3, 0, 20)]; for (let y = 1.3; y < BOY; y += .75) P.push(silindir('#e8f0f4', .8, .8, .13, 0, -y, 0, 20)); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + .3; P.push(kutu('#174f7c', .1, BOY, .08, Math.sin(a) * .78, -BOY / 2 - .3, Math.cos(a) * .78, a)); } agiz(P, '#dfe8ee', '#174f7c'); return P;
  },
  kitap() {     // kampüs: üst üste ders kitapları
    const P = [], K = ['#f49f20', '#18181b', '#e8602a', '#2e6f8e', '#ffd34d', '#b3263a', '#12a594']; let y = 0, i = 0; while (y < BOY) { const h = [.62, .8, .5, .7][i % 4], r = [0, .12, -.09, .06, -.14][i % 5], w = i ? 1.62 : 1.9, d = 1.35, k = K[i % 7]; P.push(kutu(k, w, .1, d, 0, -y - .05, 0, r), kutu(k, w, .1, d, 0, -y - h + .05, 0, r), kutu('#fff6e6', w - .12, h - .2, d - .1, 0, -y - h / 2, 0, r), ...[-1].map(s => kutu(k, .1, h, d, Math.cos(r) * s * (w / 2 - .05), -y - h / 2, -Math.sin(r) * s * (w / 2 - .05), r)));
      if (i % 2 === 0) P.push(kutu(k === '#ffd34d' ? '#b3263a' : '#ffd34d', .14, h + .02, .02, Math.cos(r) * .45 + Math.sin(r) * .69, -y - h / 2, Math.cos(r) * .69 - Math.sin(r) * .45, r)); y += h; i++; } return P;
  },
};
const hazir = {};
export function sutunGeo(tur) { return hazir[tur] ||= (() => { const g = sik(birles(TASARIM[tur]())); return [g, g.clone().rotateX(Math.PI)]; })(); }
export const SUTUN_RENK = { cini: TURK, tugla: '#b8683f', silo: '#eef2ee', dal: '#8a5a36', kitap: '#f49f20' };
