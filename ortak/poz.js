// Innox Koşu – beden pozları: her durum (koşu, zıplama, kayma, uçuş, halat, binek, düşme) kendi pozunu yazar, pozlar ağırlıkla karışır, sonuç iskelete uygulanır.
// Açılar radyan. Tilkinin eksenleri: x sol, y yukarı, z ileri. Uzuv açıları ileri doğru artı, kol 0 iken aşağı sarkar.
import * as THREE from 'three';
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), { sin, cos, max, min, PI, abs } = Math, TUR = PI * 2;
// kanallar: kalça, gövde, baş, kuyruk; sonra sol ve sağ kol/bacak
const ORTAK_K = ['ky', 'kz', 'kp', 'kt', 'kr', 'sp', 'st', 'sr', 'bp', 'bt', 'br', 'tp', 'tt', 'yer'], YAN_K = ['om', 'oa', 'oi', 'dr', 'bl', 'uy', 'ua', 'dz', 'ft'];
const AD = [...ORTAK_K, ...YAN_K.map(k => k + 'L'), ...YAN_K.map(k => k + 'R')], NO = Object.fromEntries(AD.map((k, i) => [k, i]));
const UY = .085, BL = .085, BILEK = .055, KALCA = .225;
const DURUM = ['klip', 'kos', 'zip', 'dort', 'uc', 'per', 'ip', 'bin', 'otur', 'dus', 'isin', 'gerin'];
/** Dönemsel eğri: eşit aralıklı anahtarlar arasında yumuşak geçiş (Catmull-Rom). */
function egri(K, u) { const n = K.length, f = (u - Math.floor(u)) * n, i = f | 0, t = f - i, a = K[(i + n - 1) % n], b = K[i], c = K[(i + 1) % n], d = K[(i + 2) % n]; return b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); }
const der = L => L.map(a => a * PI / 180);
// Bir adım döngüsü (sekizde birlik anahtarlar): basış, yük, itiş, kopuş, topuk çekiş, geçiş, diz, uzanış. Ayak yalnız ilk üçte birde yerdedir.
const UYLUK = der([46, 16, -22, -52, -34, 16, 66, 68]), DIZ = der([16, 40, 20, 14, 88, 124, 96, 34]), AYAK = der([18, 0, -20, -60, -82, -52, -8, 18]);
// Dört ayak: aynı döngünün ön ve arka uzuv için dünya açıları
const ARKA_U = der([50, 20, -20, -58, -62, -10, 44, 62]), ARKA_D = der([24, 44, 26, 10, 60, 112, 104, 52]), ON_U = der([58, 26, -14, -48, -52, -8, 52, 70]), ON_D = der([10, 16, 12, 24, 78, 104, 62, 18]), UCUS_F = .4375;
const yum = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

export class Poz {
  constructor(kok) {
    kok.updateMatrixWorld(true); const q = new THREE.Quaternion(); this.k = {};
    kok.traverse(b => { if (b.isBone && !this.k[b.name]) this.k[b.name] = { b, A: b.parent.getWorldQuaternion(new THREE.Quaternion()), At: null, q0: b.quaternion.clone(), p0: b.position.clone() }; });
    for (const e of Object.values(this.k)) e.At = e.A.clone().invert();
    this.w = Object.fromEntries(DURUM.map(d => [d, +(d === 'klip')])); this.p = Object.fromEntries(DURUM.map(d => [d, new Float32Array(AD.length)])); this.son = new Float32Array(AD.length);
    this.faz = 0; this.tur = 0; this.R = q; this.Q = new THREE.Quaternion(); this.H = new THREE.Quaternion(); this.v = new THREE.Vector3(); this.cok = 0; this.havaT = 0; this.bakis = 0; this.t = 0;
  }
  yaz(d, o) { const p = this.p[d]; p.fill(0); for (const k in o) { if (NO[k] !== undefined) p[NO[k]] = o[k]; else { p[NO[k + 'L']] = p[NO[k + 'R']] = o[k]; } } }
  // ---------------------------------------------------------------- durumlar
  kos(g, ad = 'kos', guc = 1) {   // kollar bacaklara çapraz çalışır; gövde yalnız iki ayak da havadayken yükselir
    const h = g.hiz, f = this.faz, A = (.94 + .16 * h) * guc, C = cos((f - .84) * TUR), D = cos((f - .14) * TUR), hv = max(0, cos((f * 2 - UCUS_F * 2) * TUR)) ** 1.4, yk = max(0, cos((f * 2 - .3) * TUR)), o = { yer: 1, tp: .15 + .45 * h + .22 * hv };
    for (const [y, u, c] of [['L', f, C], ['R', f + .5, -C]]) {   // c: bu taraftaki bacak öndeyken 1, kolu o an geridedir
      o['uy' + y] = egri(UYLUK, u) * A + .08; o['dz' + y] = max(.04, egri(DIZ, u) * (.55 + .45 * guc)); o['ft' + y] = egri(AYAK, u) * guc; o['ua' + y] = .07 + .05 * max(0, -c);
      const on = max(0, -c), ar = max(0, c); o['om' + y] = (.12 + on * 1.3 - ar * (1.15 + .2 * h)) * guc; o['oa' + y] = .62 + (.62 * ar + .1 * on) * guc; o['oi' + y] = .5 * on; o['dr' + y] = 1.35 + .35 * on - .15 * ar; o['bl' + y] = .12 - .3 * on; }
    o.kp = (.1 + .1 * h + .05 * yk) * guc; o.sp = (.12 + .16 * h + .08 * yk - .05 * hv) * guc; o.kt = -.3 * C * guc; o.st = .68 * C * guc; o.kr = .13 * D * guc; o.sr = -.2 * D * guc; o.bp = -(o.kp + o.sp) * .85 + .05 * yk * guc; o.bt = -.36 * C * guc; o.br = .07 * D * guc; o.ky = (.085 + .03 * h) * guc * hv; o.tt = -.45 * C * guc; this.yaz(ad, o);
  }
  dort(g) {   // dört ayak üstünde dörtnala: arka ayaklar iter, gövde uzar, ön ayaklar yakalar, gövde toplanır
    const h = g.hiz, f = this.faz, A = .86 + .14 * h, e = cos((f - .42) * TUR), S = sin((f - .42) * TUR), tur = this.kayYon * .06, o = { yer: 1, kz: -.09 };
    o.kp = 1.17 + .13 * S; o.sp = .26 - .3 * e; const q = o.kp + o.sp;   // e: uzanış 1, toplanış -1
    for (const y of 'LR') { const s = (y === 'L' ? 1 : -1) * tur, a = f + s, b = f + .52 - s; o['uy' + y] = o.kp + egri(ARKA_U, a) * A; o['dz' + y] = egri(ARKA_D, a); o['ft' + y] = egri(AYAK, a) * .8; o['ua' + y] = .1; o['om' + y] = q + egri(ON_U, b) * A; o['oa' + y] = .12; o['dr' + y] = egri(ON_D, b); o['bl' + y] = -.2; }
    o.bp = -q * .72; o.br = .05 * S * this.kayYon; o.kr = .05 * S; o.ky = .035 + .05 * max(0, cos((f - .9) * TUR)) ** 1.5 + .025 * max(0, e); o.tp = -.55 + .4 * S; o.tt = .2 * sin(f * TUR + 1); this.yaz('dort', o);
  }
  per(g) {   // kuyruk pervanesi: gövde öne yatar, kollar kanat gibi açılır, ayaklar arkada çırpar
    const t = this.t, w = sin(t * 11), y = g.yanN; this.yaz('per', { ky: .03 * sin(t * 5), kp: .72 + .05 * sin(t * 5 + 1), kr: -y * .4 + .05 * sin(t * 3), sp: .08, bp: -.62, br: y * .2, uyL: .22 + w * .3, uyR: .22 - w * .3, dzL: .75 - w * .35, dzR: .75 + w * .35, ft: -.9, ua: .14, omL: .35, omR: .35, oaL: 1.35 + sin(t * 9) * .12 - y * .35, oaR: 1.35 - sin(t * 9) * .12 + y * .35, dr: .25, tp: -.8 });
  }
  zip(g) {   // tırmanış, tepe, iniş; üç ayrı biçim sırayla gelir
    const v = min(1, max(-1, g.dik / 11)), k = yum(.05, .75, v), i = yum(-.15, -.9, v), a = 1 - k - i, y = this.tur % 2 ? ['R', 'L'] : ['L', 'R'], o = { ky: .02, sp: .05 * k + .28 * a + .05 * i, bp: -.22 * k + .1 * a + .22 * i, tp: -.5 * k + .4 * a + .9 * i, st: .18 * k * (this.tur % 2 ? 1 : -1) }, b = this.tur % 3, tk = g.takla;
    const on = y[0], ar = y[1];
    if (tk) { Object.assign(o, { sp: .75, bp: .45, uy: 1.95, dz: 2.1, ft: -.3, om: 1.25, oa: .35, oi: .5, dr: 1.1, tp: -.9 }); this.yaz('zip', o); return; }
    o['uy' + on] = 1.25 * k + (b === 1 ? 1.5 : 1.2) * a + .7 * i; o['dz' + on] = 1.5 * k + (b === 1 ? 1.9 : .5) * a + .55 * i; o['ft' + on] = -.35 * k - .2 * a + .25 * i; o['uy' + ar] = -.62 * k + (b === 1 ? 1.35 : -.95) * a + .3 * i; o['dz' + ar] = .35 * k + (b === 1 ? 1.8 : .7) * a + .35 * i; o['ft' + ar] = -.95 * k - .8 * a + .15 * i; o.uaL = o.uaR = b === 2 ? .3 * a + .12 : .08 + .12 * i;
    o['om' + ar] = 2.5 * k + 1.1 * a + .3 * i; o['om' + on] = -.7 * k + (b === 1 ? .9 : -.5) * a + .3 * i; o['oa' + ar] = .35 * k + 1.0 * a + 1.75 * i; o['oa' + on] = .7 * k + 1.25 * a + 1.75 * i; o['dr' + ar] = .5 * k + .6 * a + .35 * i; o['dr' + on] = 1.2 * k + .5 * a + .35 * i; o.oiL = o.oiR = .15 * k; const w = sin(this.t * 24) * .16 * i; o.oaL += w; o.oaR += w; this.yaz('zip', o);
  }
  uc() {   // kahraman uçuşu: bir yumruk önde
    const t = this.t, w = sin(t * 9) * .1; this.yaz('uc', { ky: .1 + sin(t * 3.1) * .02, kp: 1.12 + sin(t * 2.3) * .05, sp: -.12, bp: -.75, bt: sin(t * 1.7) * .12, uyL: -.12 + w, uyR: -.2 - w, dzL: .16 + w, dzR: .5 - w, ftL: -1.4, ftR: -1.6, ua: .08, omR: 2.75, oaR: .12, oiR: .12, drR: .08, omL: -.35, oaL: .5 + w * .5, drL: .25, tp: -.55, tt: sin(t * 4) * .2, kr: sin(t * 2.1) * .1 });
  }
  ip(g) {
    const t = this.t, s = sin(t * 5), y = g.yanN, H = g.ipH; if (H > 0) {   // halattan halata: toplanır, açılır, yeni tutamağa uzanır
      const n = g.ipYon, k = yum(0, .3, H) * (1 - yum(.42, .7, H)), a = sin(H * PI), u = yum(.5, .9, H), L = n > 0 ? 1 : 0;
      this.yaz('ip', { ky: .02, kp: .16 - .25 * k + .3 * a, kr: n * .5 * a, kt: n * .35 * a, sp: -.05 + .3 * k, sr: n * .18 * a, bp: -.2 * a, bt: n * .3 * a, br: -n * .2 * a, uyL: .4 + 1.3 * k + (L ? .5 : -.7) * a * (1 - k), uyR: .4 + 1.3 * k + (L ? -.7 : .5) * a * (1 - k), dz: .9 + .9 * k - .3 * u, ft: -.5, ua: .1 + .3 * a * (1 - k), om: 1.2 + 1.5 * u, oaL: .4 + (L ? .8 : .25) * a, oaR: .4 + (L ? .25 : .8) * a, dr: .7 - .5 * u, tp: -.4, tt: -n * .5 * a }); return;
    }
    this.yaz('ip', { ky: .02, kp: .16 + s * .07, kr: -y * .45, sp: -.12, bp: -.12, br: y * .18, uyL: .55 + s * .22, uyR: .2 - s * .22 + .2, dzL: .85 + s * .2, dzR: 1.15 - s * .2, ft: -.45, ua: .1 + abs(y) * .1, tp: -.55 });
  }
  bin(g) { const t = this.t, s = sin(t * 12) * .05, y = g.yanN; this.yaz('bin', { yer: 1, kp: .16, kt: .55, kr: -y * .3, sp: .2, st: -.25, bp: -.2, bt: -.3, uyL: .95 + s, uyR: .8 - s, dzL: 1.35 + s, dzR: 1.25 - s, ua: .34, ft: 0, omL: .3, omR: .1, oaL: 1.15 + s * 2 - y * .6, oaR: 1.25 - s * 2 + y * .6, dr: .45, tp: .2 }); }
  otur() {   // çarpınca: savrulur, oturur kalır, başı döner
    const u = this.oturT, h = 1 - yum(.18, .5, u), d = min(1, max(0, u - .5) * 2), t = this.t, z = sin(min(1, max(0, (u - .42) / .3)) * PI) * .03; this.yaz('otur', { ky: -.125 * (1 - h) + z, kp: -.55 * h - .22 * (1 - h), sp: .5 * h + .12 * (1 - h), bp: .3 * h + .1 * (1 - h) + d * .12 * sin(t * 4), br: d * .24 * cos(t * 4), bt: d * .14 * sin(t * 2), uyL: 1.3 * h + 1.32 * (1 - h), uyR: 1.0 * h + 1.32 * (1 - h), dz: .3 * h + .12 * (1 - h), ua: .2 * h + .42 * (1 - h), ft: .5, om: 1.5 * h - .45 * (1 - h), oa: .6 * h + .62 * (1 - h), dr: .2, tp: .4 });
  }
  dus() { const t = this.t; this.yaz('dus', { sp: .1, bp: -.45, uyL: .6 + sin(t * 17) * .8, uyR: .6 - sin(t * 17) * .8, dzL: .9 + cos(t * 17) * .5, dzR: .9 - cos(t * 17) * .5, ft: -.4, omL: sin(t * 19) * .7, omR: cos(t * 19) * .7, oa: 2.2 + sin(t * 23) * .35, dr: .3, tp: 1.2 }); }
  gerin() { const u = this.oyunT / this.oyunS, k = yum(0, .3, u) * (1 - yum(.78, 1, u)), y = sin(yum(.3, .75, u) * TUR) * .28 * k; this.yaz('gerin', { yer: 1, sp: -.16 * k, sr: y, kr: -y * .4, bp: -.25 * k, br: y * .5, om: .25 * k, oa: .3 + 2.35 * k, dr: .55 * k, ftL: -.35 * k, ftR: -.35 * k, tp: .4 * k, ua: .07 }); }
  /** Menüde kısa gösteri: isin (yerinde koşu) ya da gerin. */
  gosteri(ad, sure) { this.oyun = ad; this.oyunS = sure; this.oyunT = 0; }
  // ---------------------------------------------------------------- karışım
  hedef(g) { if (g.menu) return this.oyun || 'klip'; if (g.bitti) return g.bitti === 'ucurum' ? 'dus' : g.sevinc ? 'klip' : 'otur'; if (!g.kos) return this.sonHedef || 'kos'; if (g.uc) return 'uc'; if (g.ip) return 'ip'; if (g.per) return 'per'; if (g.kay) return 'dort'; if (!g.yer) return 'zip'; return g.bin ? 'bin' : 'kos'; }
  guncelle(dt, g) {
    this.t += dt; const h = this.hedef(g), yeni = h !== this.sonHedef; if (yeni) { if (h === 'zip') this.tur++; if (h === 'dort') { this.faz = Math.floor(this.faz) + .3; this.kayYon = this.tur++ % 2 ? 1 : -1; } if (h === 'otur') this.oturT = 0; if (this.sonHedef === 'zip' && (h === 'kos' || h === 'bin')) { this.cok = 1; this.faz = Math.round(this.faz * 2) / 2 + .1; } } this.sonHedef = h;
    if (this.oyun) { this.oyunT += dt; if (this.oyunT > this.oyunS || !g.menu) this.oyun = null; } this.oturT = (this.oturT || 0) + dt; this.kayYon ||= 1;
    this.faz += dt * (h === 'isin' ? 2.5 : 2.2 + 1.05 * g.hiz); if (this.faz > 1e4) this.faz %= 1; this.cok = max(0, this.cok - dt / .24);
    const hz = { dort: 17, per: 13, ip: 16, zip: 17, kos: 15, klip: 9, isin: 8, gerin: 7, uc: 8, otur: 22 }[h] || 11, k = g.atla ? 1 : 1 - Math.exp(-dt * hz); let top = 0; for (const d of DURUM) { const w = this.w[d]; let y = w + ((d === h ? 1 : 0) - w) * k; if (y < .003) y = 0; this.w[d] = y; top += y; }
    const S = this.son; S.fill(0); let W = 0; for (const d of DURUM) { const w = this.w[d] /= top; if (!w || d === 'klip') continue; W += w; d === 'isin' ? this.kos({ hiz: 0 }, 'isin', .62) : this[d](g); const p = this.p[d]; for (let i = 0; i < p.length; i++) S[i] += p[i] * w; }
    if (!W) return 0; for (let i = 0; i < S.length; i++) S[i] /= W;
    // iniş çökmesi, yana hamle, kovalanırken arkaya bakış
    const e = sin(this.cok ** .6 * PI) * (g.yer && !g.kay ? 1 : 0), y = g.yanN * (g.yer && !g.kay && g.kos ? 1 : 0), a = abs(y), s = (k, v) => { S[NO[k]] += v; };
    if (e) { s('uyL', .55 * e); s('uyR', .5 * e); s('dzL', 1.0 * e); s('dzR', .95 * e); s('sp', .22 * e); s('bp', -.12 * e); s('oaL', .5 * e); s('oaR', .5 * e); }
    if (a > .01) { s('kr', -y * .26); s('sr', -y * .16); s('br', y * .22); s('bt', y * .3); s('kt', y * .3); s('uaL', y > 0 ? .5 * a : -.12 * a); s('uaR', y < 0 ? .5 * a : -.12 * a); s('oaL', a * (y > 0 ? .5 : 1.0)); s('oaR', a * (y < 0 ? .5 : 1.0)); s('ky', .045 * a); }
    const bk = g.kovala && g.kos && !g.kay && !g.uc && !g.ip ? max(0, sin(this.t * 2.6)) ** 1.5 : 0; this.bakis += (bk - this.bakis) * (1 - Math.exp(-dt * 12)); if (this.bakis > .01) { const q = this.bakis, yn = g.bakYon || 1; s('st', yn * .5 * q); s('bt', yn * 1.0 * q); s('bp', .1 * q); s('oaL', .25 * q); s('oaR', .25 * q); }
    this.uygula(W); return W;
  }
  dn(ad, W, ax, ay, az, sira) {   // sira 1: önce z sonra x sonra y; 0: önce x sonra z sonra y
    const e = this.k[ad]; if (!e) return; const R = this.R, Q = this.Q; if (sira) R.setFromAxisAngle(Z, az).premultiply(Q.setFromAxisAngle(X, ax)); else R.setFromAxisAngle(X, ax).premultiply(Q.setFromAxisAngle(Z, az)); if (ay) R.premultiply(Q.setFromAxisAngle(Y, ay));
    R.multiply(e.A).premultiply(e.At).multiply(e.q0); if (W > .999) { e.b.quaternion.copy(R); e.b.position.copy(e.p0); } else { e.b.quaternion.slerp(R, W); e.b.position.lerp(e.p0, W); } if (ad !== 'kalca') { if (W > .999) e.b.scale.set(1, 1, 1); }
  }
  uygula(W) {
    const S = this.son, o = k => S[NO[k]];
    // kalça yüksekliği: alçaktaki ayak yere bassın
    let der = 0; for (const y of 'LR') { const u = o('uy' + y) - o('kp'), b = u - o('dz' + y), f = o('ft' + y); der = max(der, (UY * cos(u) + BL * cos(b)) * cos(o('ua' + y)) + BILEK * max(.2, cos(f)) + .07 * max(0, -sin(f)) + .03 * max(0, sin(f))); }
    const ky = o('ky') + (der - KALCA) * o('yer'); this.dn('kok', W, 0, 0, 0); this.dn('kalca', W, o('kp'), o('kt'), o('kr')); const K = this.k.kalca; this.v.set(0, ky * W, o('kz') * W).applyQuaternion(K.At); K.b.position.add(this.v);
    this.dn('govde', W, o('sp') * .4, o('st') * .4, o('sr') * .4); this.dn('gogus', W, o('sp') * .6, o('st') * .6, o('sr') * .6); this.dn('bas', W, o('bp'), o('bt'), o('br'));
    for (const y of 'LR') { const s = y === 'L' ? 1 : -1, uy = o('uy' + y), dz = o('dz' + y); this.dn('ust_kol_' + y, W, -o('om' + y), -s * o('oi' + y), -s * (1.1 - o('oa' + y)), 1); this.dn('on_kol_' + y, W, 0, -s * o('dr' + y), 0); this.dn('el_' + y, W, 0, -s * o('bl' + y), 0); this.dn('uyluk_' + y, W, -uy, 0, s * o('ua' + y)); this.dn('baldir_' + y, W, dz, 0, 0); this.dn('ayak_' + y, W, min(1.1, max(-1.1, -(o('ft' + y) - uy + dz + o('kp')))), 0, 0); }
    for (let i = 1; i < 7; i++) this.dn('kuyruk_' + i, W, o('tp') * .2, o('tt') * .16, 0); this.dn('kulak_L', W, 0, 0, 0); this.dn('kulak_R', W, 0, 0, 0);
  }
}
