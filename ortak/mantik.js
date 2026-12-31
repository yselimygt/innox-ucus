// Innox Koşu – oyun kuralları. Çizimden bağımsızdır; node ile de çalışır (test/bot.mjs).
export const SERIT = 2.4, TRAM_H = 2.9, RAMPA = 7, VAGON = 11, KIRIS_ALT = 1.25;
/** Yol parça parçadır: k. parçanın ortası. Köşeler ve ip geçişleri parça ortasına oturur. */
export const PARCA = 44, orta = k => k * PARCA + 48;
// Bölgeler: 0 Mevlana, 1 Zafer, 2 Sille, 3 Ova, 4 Alaaddin Parkı, 5 Meram, 6 Kelebekler Vadisi, 7 Selçuklu, 8 Kampüs
const IPLI = new Set([2, 4, 5, 6]);
export const ESYA = {                    // koleksiyon: ad, çıktığı bölgeler, kısa not
  sikke: { ad: 'Sikke', b: [0], not: 'Semazenlerin giydiği uzun keçe külah.' }, seker: { ad: 'Mevlana şekeri', b: [0, 1, 8], not: 'Beyaz, ağızda dağılan Konya şekeri.' }, etliekmek: { ad: 'Etliekmek', b: [1, 7, 8], not: 'Upuzun, incecik, taş fırından.' },
  cini: { ad: 'Çini yıldız', b: [1, 4], not: 'Selçuklu saraylarını süsleyen sekiz köşeli çini.' }, testi: { ad: 'Sille testisi', b: [2], not: 'Sille’nin çömlekçi ustalarından.' }, basak: { ad: 'Buğday başağı', b: [3], not: 'Konya Ovası’nın altını.' },
  gul: { ad: 'Park gülü', b: [4, 5], not: 'Alaaddin’in gül bahçesinden.' }, kasik: { ad: 'Tahta kaşık', b: [5, 2], not: 'Kaşık oyununun vazgeçilmezi.' }, kelebek: { ad: 'Kelebek', b: [6], not: 'Tropikal Kelebek Bahçesi’nden bir misafir.' }, bisiklet: { ad: 'Bisiklet', b: [7, 3, 8], not: 'Konya, bisiklet yollarıyla bilinir.' },
};
/** Etkinlik hazırlığı: dördü tamamlanınca sıradaki meydanda etkinlik başlar. */
export const MALZEME = { afis: 'Afiş', kart: 'Yaka kartları', laptop: 'Sunum', ikram: 'Etliekmek ikramı' };
/** İpte ayakların yüksekliği. */
export const ipY = (I, d) => { const u = Math.min(1, Math.max(0, (d - I.s0) / (I.s1 - I.s0))); return 3.1 - 1.9 * u - 2.6 * u * (1 - u); };
/** Robot dostun yanında kaldığı süre. */
export const DOST_SURE = 12;
const YERCEKIMI = 34, ZIPLA_V = 12.6, KAY_SURE = .95, UCUS_Y = 7.2, HELI_Y = 4.3, IP_ATLA = .36, IP_YAY = .95;   // kay: dört ayak üstünde koşu
/** Kuyruk pervanesini dolduran alev sayısı. */
export const KUYRUK_ALEV = 30;
export const GUC = {
  miknatis: { ad: 'Mıknatıs', acik: 'Çevredeki alevleri çeker', sure: 8 },
  kalkan: { ad: 'Kalkan', acik: 'Bir çarpmayı affeder', sure: 14 },
  ikikat: { ad: 'Çift puan', acik: 'Puanı ikiye katlar', sure: 10 },
  roket: { ad: 'Alev roketi', acik: 'Yolun üstünden uçurur', sure: 5 },
  heli: { ad: 'Kuyruk pervanesi', acik: 'Havadayken bir daha zıpla, kuyruğunla uç', sure: 2.6 },
};

export function rastgele(tohum) {
  let a = tohum >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
/** Sayıları tek bir tohumda karıştırır. */
export const karma = (...L) => { let h = 0x9E3779B9; for (const v of L) { h = Math.imul(h ^ (v | 0), 0x85EBCA6B); h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35); h ^= h >>> 16; } return h >>> 0; };
/** Günün tohumu: '2027-01-05' gibi bir tarihten, her cihazda aynı. */
export const gunTohum = g => karma(...[...g].map(c => c.charCodeAt(0)), 27);
export const hizAt = d => 15 + 14 * (1 - Math.exp(-Math.max(0, d) / 2600));

export const ZORLUK = { kolay: { ad: 'Kolay', hiz: .8, yogun: .55, puan: .8 }, normal: { ad: 'Normal', hiz: 1, yogun: 1, puan: 1 }, zor: { ad: 'Zor', hiz: 1.15, yogun: 1.25, puan: 1.3 } };

export class Oyun {
  constructor(tohum = Date.now(), seviye = {}, zorluk = 'normal', { kapisma = false } = {}) {
    this.zor = ZORLUK[zorluk] || ZORLUK.normal;
    // Parkur yalnız tohuma ve kavşakta seçilen yöne bağlıdır: her bacak ve her sıra kendi dizisini kullanır. this.r, oyuncunun yaptıklarına bağlı olan işler içindir.
    this.tohum = tohum | 0; this.siraNo = 0; this.r = rastgele(karma(tohum, 99)); this.seviye = seviye;
    this.p = { d: 0, x: 0, serit: 0, onceki: 0, y: 0, vy: 0, yerde: true, kay: 0, tampon: 0, kayTampon: 0, sek: 0, koruma: 0, roket: 0, kol: 0, donus: 0, sonYon: 1, ip: 0, ipZ: 0, ipS: 0, heli: 0, kuy: 1 };
    this.engel = []; this.alev = []; this.guc = []; this.esya = []; this.bacak = []; this.kolSon = 0; this.esyaUz = 130; this.eksik = Object.keys(MALZEME); this.malUz = 60;
    this.sure = { miknatis: 0, kalkan: 0, ikikat: 0, roket: 0, heli: 0, dost: 0 }; this.dostGeldi = false;
    this.kovala = 0; this.puan = 0; this.toplanan = 0; this.carpan = 1; this.bitti = null;
    this.olay = []; this.say = { zipla: 0, kay: 0, alev: 0, guc: 0, cati: 0, mesafe: 0, kose: 0, ip: 0, esya: 0, etkinlik: 0, heli: 0, dron: 0 };
    this.no = 0; this.uz = 34; this.oncekiUz = 0; this.dolu = [0, 0, 0]; this.fiz = [0, 0, 0]; this.gucUz = 170; this.ucusUz = 0;
    this.arena = null; this.kapisUz = kapisma ? 650 : Infinity;   // dron kapışması günün koşusunda yoktur, orada herkes aynı parkurda koşar
    this.bacakEkle(0); this.uret();
  }

  // ---------------------------------------------------------------- parkur
  // Tramlar yan şeritte kaçış bırakacak biçimde dizilir, bu yüzden parkur hep geçilebilir (test/bot.mjs sınar).
  hiz(d) { return hizAt(d) * this.zor.hiz; }
  /** Yeni bacak: bir bölgede düz ilerleyen yol; sonunda sola ya da sağa köşe (yon ±1) veya iki yönlü kavşak (yon 0) vardır. */
  bacakEkle(b, odul) {
    const e = this.bacak.at(-1), iz = karma(e ? e.iz : this.tohum, e ? e.yon || e.secilen : 0), r = rastgele(iz), k0 = e ? e.k1 + 1 : 0, ikinci = !!e && e.b === b && !e.ikinci, ip = IPLI.has(b) && (b !== 4 || ikinci) && r() < (odul === 'ip' ? 1 : .55), n0 = !e ? 4 : (ip ? 7 : 5) + (r() * 2 | 0), n = e && !ip && orta(k0) > this.kapisUz ? 8 : n0;   // kapışmaya yer açan uzun bacak
    const k1 = k0 + n, B = { no: this.bacak.length, iz, b, k0, k1, z0: e ? e.K : -1e4, K: orta(k1), ikinci, odul, ip: null, secilen: 0 };
    if (ip) { const k = k0 + 2 + (r() * 2 | 0); B.ip = { k, s0: orta(k), s1: orta(k + 1) + 14 }; }
    // Bir bölge iki bacak sürer; bölge biterken yol ayrımı gelir.
    if (!e) { B.yon = r() < .5 ? -1 : 1; B.sonraki = 1; } else if (!ikinci && e.no > 0) { B.yon = r() < .5 ? -1 : 1; B.sonraki = b; }
    else { B.yon = 0; const son = this.bacak.slice(-4).map(q => q.b), A = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(q => q !== b && !son.includes(q)), al = () => A.splice(r() * A.length | 0, 1)[0], o = r() < .5 ? ['alev', 'esya'] : ['esya', 'alev']; B.sec = [al(), al()]; if (e.no === 0) B.sec[r() * 2 | 0] = 8; B.odul2 = o; }
    this.bacak.push(B); if (B.ip) this.ipDiz(B.ip, r); if (odul === 'esya') this.esyaUz = Math.min(this.esyaUz, orta(k0) + 10); return B;
  }
  /** Halat üstündeki alevler: beşi halatta, sonra komşu halata atlayışın yayı boyunca dördü havada. */
  ipDiz(I, r) {
    const L = this.hiz(I.s0) * IP_ATLA; let l = (r() * 3 | 0) - 1;
    for (let z = I.s0 + 5; z < I.s1 - 3;) {
      for (let i = 0; i < 5 && z < I.s1 - 3; i++, z += 1.8) this.alevKoy(l, z, ipY(I, z) + .8);
      if (z + L > I.s1 - 4) break; const y = l ? 0 : r() < .5 ? -1 : 1; for (let q = 1; q < 5; q++) { const u = q / 5, a = z + u * L; this.alevKoy(l + (y - l) * u, a, ipY(I, a) + .8 + 4 * u * (1 - u) * IP_YAY); } l = y; z += L + .6;
    }
  }
  bacakBul(z) { let i = this.bacak.length - 1; while (i > 0 && z <= this.bacak[i].z0) i--; return this.bacak[i]; }
  /** Dönüş tuşunun algılandığı mesafe; bu aralıkta engel bulunmaz. */
  donusPay(d) { return this.hiz(d) * .85; }
  /** z'den sonraki ilk engelsiz bölge [baş, son]: köşeler ve ip geçişleri. */
  yasak(z) { for (const B of this.bacak) { const v = this.hiz(B.K), i1 = B.ip && B.ip.s1 + 5 + v * .75; if (B.ip && i1 > z) return [B.ip.s0 - v * .9 - 4, i1]; const s = B.yon || B.secilen ? B.K + 6 + v * .7 : Infinity; if (s > z) return [B.K - this.donusPay(B.K) - 8, s]; } return [Infinity, Infinity]; }
  uret() {
    for (let e = this.bacak.at(-1); e.K < this.p.d + 300 && (e.yon || e.secilen); e = this.bacak.at(-1)) this.bacakEkle(e.yon ? e.sonraki : e.sec[e.secilen < 0 ? 0 : 1], e.yon ? undefined : e.odul2[e.secilen < 0 ? 0 : 1]);
    while (this.uz < this.p.d + 190) { const Y = this.yasak(this.uz); if (this.uz > Y[0] - 5) { if (Y[1] === Infinity) return; this.oncekiUz = this.uz = Y[1]; if (this.uz > this.kapisUz) this.arenaKur(); continue; } this.sira(Y[0]); }
  }
  /** Dron kapışması: köşesiz ve engelsiz bir yol parçası. Dron şeritleri ışınla kapatır, açık şeritte alevler dizilidir; yeterince alev toplanınca düşer. */
  arenaKur() {
    const z = this.uz, v = this.hiz(z), T = Math.min(9, (this.yasak(z)[0] - 6 - z) / v); if (T < 7.4) return;
    const r = rastgele(karma(this.bacakBul(z).iz, 777)), zor = Math.min(1, z / 3000) * this.zor.yogun, A = this.arena = { s0: z, s1: z + T * v, durum: 0, can: 0, top: 0 }, boy = v * .5; let ac = (r() * 3 | 0) - 1, n = 0;
    for (let q = z + v * 1.4; q + boy < A.s1 - v * .2; q += v * 1.2) {
      const eski = ac; if (r() < .85) ac = [-1, 0, 1].filter(l => l !== eski)[r() * 2 | 0]; const kapa = [-1, 0, 1].filter(l => l !== ac), L = r() < .3 + .4 * zor ? kapa : [kapa.includes(eski) ? eski : kapa[r() * 2 | 0]];   // bir şerit hep açıktır ve bir önceki açık şeritten yetişilir
      for (const l of L) this.engel.push({ id: this.no++, b: 0, tip: 'isin', serit: l, z: q, boy }); for (let a = q - v * .12; a < q + boy + v * .1; a += 1.7) { this.alevKoy(ac, a, .8); n++; }
    }
    A.can = A.top = Math.round(n * .7); this.oncekiUz = A.s1; this.uz = A.s1 + v * .5; this.kapisUz = A.s1 + 1300;
  }
  sira(Y) {
    const z = this.uz, B = this.bacakBul(z), r = rastgele(karma(B.iz, ++this.siraNo)), hiz = this.hiz(z), zor = Math.min(1, z / 1800) * this.zor.yogun, L = [-1, 0, 1], bol = B.odul === 'alev';
    // fiz: şeritteki son tramın gerçek bitişi. Bir şerit, sıradan önce yeterince uzun boşsa kaçış yolu sayılır.
    const serbest = l => this.fiz[l + 1] <= z - hiz * .75;
    const acik = L.filter(l => this.dolu[l + 1] <= z), kalan = new Set(L.filter(serbest)), tur = {}, tramli = new Set();
    let uzun = 0;
    // Bu sıradaki her tramın yanında açık bir komşu şerit kalmalı; yoksa oraya tram konmaz (rampalı tram çıkmaz sayılmaz).
    const kacisVar = l => { const k = new Set(kalan); k.delete(l); return [...tramli, l].every(m => k.has(m - 1) || k.has(m + 1)); };
    for (let i = acik.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [acik[i], acik[j]] = [acik[j], acik[i]]; }
    for (const l of acik) {
      const q = r();
      if (q < .30 + .16 * zor && kacisVar(l)) {
        let n = 1 + Math.floor(r() * (1.6 + zor * 1.6)); const s = r(); while (n && z + n * VAGON + RAMPA > Y) n--; if (!n) continue; const boy = n * VAGON;
        if (s < .34 && z > 90) this.engel.push({ id: this.no++, b: B.b, tip: 'tram', serit: l, z: z + RAMPA, boy, rampa: true, renk: Math.floor(r() * 3) });
        else if (s < .34 + .34 * zor && z > 260 && z + 33 + boy < Y) { this.engel.push({ id: this.no++, b: B.b, tip: 'tram', serit: l, z, boy, hareket: true, renk: 3 }); }
        else this.engel.push({ id: this.no++, b: B.b, tip: 'tram', serit: l, z, boy, renk: Math.floor(r() * 3) });
        const e = this.engel.at(-1);
        this.dolu[l + 1] = e.hareket ? z + 32 + boy : e.z + boy + hiz * .6;
        this.fiz[l + 1] = e.hareket ? z + boy * .7 : e.z + boy; kalan.delete(l); uzun = 1; tramli.add(l);
        if (e.rampa) {
          for (let k = 1; k < 5; k++) this.alevKoy(l, z + k * RAMPA / 5, TRAM_H * k / 5 + .8);
          for (let q2 = e.z + 2; q2 < e.z + boy - 1; q2 += 1.7) this.alevKoy(l, q2, TRAM_H + .8);
        }
      } else if (q < .66 + .22 * zor) {
        tur[l] = r() < .55 ? 'alcak' : 'kiris';
        this.engel.push({ id: this.no++, b: B.b, tip: tur[l], serit: l, z, boy: .4 });
      }
    }
    // alev dizisi: ulaşılabilir bir şeritte
    const yol = [...kalan], l = yol[Math.floor(r() * yol.length)], bas = Math.max(this.oncekiUz + 4, z - 11, this.fiz[l + 1] + 2);
    if (bol || r() < .8) {
      if (tur[l] === 'alcak') { for (let k = -3; k <= 3; k++) this.alevKoy(l, z + k * hiz * .085, .8 + 2.1 * (1 - (k / 3.6) ** 2)); }
      else for (let q = bas; q < z + (tur[l] ? 3 : 5); q += 1.7) this.alevKoy(l, q, tur[l] ? .6 : .8);
    }
    if (bol && yol.length > 1) { const m = yol.find(q => q !== l); if (!tur[m]) for (let q = Math.max(bas, this.fiz[m + 1] + 2); q < z + 5; q += 1.7) this.alevKoy(m, q, .8); }
    if (z > this.esyaUz) { const A = Object.keys(ESYA).filter(k => ESYA[k].b.includes(B.b)), y2 = yol[Math.floor(r() * yol.length)]; if (A.length) this.esya.push({ id: this.no++, tip: A[Math.floor(r() * A.length)], serit: y2, z: Math.max(this.oncekiUz + 6, z - 8), y: 1.1 }); this.esyaUz = z + 300 + r() * 200; }
    else if (z > this.malUz && this.eksik.length) { const A = this.eksik.filter(k => !this.esya.some(e => e.tip === k && !e.al)); if (A.length) { this.esya.push({ id: this.no++, tip: A[Math.floor(this.r() * A.length)], serit: yol[Math.floor(this.r() * yol.length)], z: Math.max(this.oncekiUz + 6, z - 7), y: 1.1, mal: true }); this.malUz = z + 55 + this.r() * 35; } }
    if (z > this.gucUz) {
      const g = ['miknatis', 'kalkan', 'ikikat', 'roket'], y2 = yol[Math.floor(r() * yol.length)];
      this.guc.push({ id: this.no++, tip: g[Math.floor(r() * 4)], serit: y2, z: (this.oncekiUz + z) / 2, y: 1.1 });
      this.gucUz = z + 210 + r() * 190;
    }
    this.oncekiUz = z;
    this.uz = z + hiz * (1.12 - .22 * zor + r() * .35) + (uzun ? 2 : 0);
  }
  alevKoy(serit, z, y) { const B = this.bacakBul(z); if (Math.abs(z - B.K) < 6 || (z - B.z0 < 6) || (z > B.K && !B.secilen)) return; this.alev.push({ id: this.no++, serit, z, y }); }

  // ---------------------------------------------------------------- çarpışma
  kutu(e, d) {
    const z0 = e.hareket ? e.z + Math.min(60, e.z - d) * .5 : e.z;
    return [z0, z0 + e.boy];
  }
  /** Tramın oyuncunun altındaki yüksekliği (rampa eğimi dahil), yoksa -1. */
  ust(e, d) {
    const [a, b] = this.kutu(e, d);
    if (e.rampa && d > a - RAMPA && d < a) return (d - a + RAMPA) / RAMPA * TRAM_H;
    return d > a - .3 && d < b + .3 ? TRAM_H : -1;
  }
  rampada(e, d) { if (!e.rampa) return false; const a = this.kutu(e, d)[0]; return d > a - RAMPA && d < a; }
  fizik(p, dt, olay) {
    const hiz = this.hiz(p.d); p.d += hiz * dt;
    const hx = p.serit * SERIT, vx = SERIT / (p.ip ? IP_ATLA : .19 - .05 * Math.min(1, p.d / 4000)) * dt;
    p.x = Math.abs(hx - p.x) <= vx ? hx : p.x + Math.sign(hx - p.x) * vx;
    for (const k of ['kay', 'tampon', 'kayTampon', 'sek', 'koruma']) p[k] = Math.max(0, p[k] - dt);
    if (p.roket > 0) {
      const B = this.bacak[p.kol]; if (B) { if (!p.donus && p.d > B.K + 2.3) p.donus = B.yon || p.sonYon; if (p.donus && (p.d >= B.K - p.donus * SERIT * p.serit || p.d > B.K + 2.2)) this.don(p, B.K, olay); if (B.ip && p.d > B.ip.s0 - 8 && p.d < B.ip.s1 + 2) p.roket = Math.max(p.roket, .3); }
      p.roket -= dt; p.y += (UCUS_Y - p.y) * Math.min(1, dt * 5); p.vy = 0; p.yerde = false;
      if (p.roket <= 0) { p.koruma = 1.6; olay?.('roketbitti'); } return null;
    }
    const B = this.bacak[p.kol], I = B?.ip;
    if (B) {                              // köşe: tuşa basıldıysa şeridin döndüğü noktada döner, basılmadıysa duvara çarpar
      if (p.donus) { if (p.d >= B.K - p.donus * SERIT * p.serit || p.d > B.K + 2.2) this.don(p, B.K, olay); }
      else if (p.d > B.K + 3.3) { if (p.koruma > 0) p.donus = B.yon || p.sonYon; else return { tur: 'carpma', e: { tip: 'duvar' } }; }
    }
    if (p.ip) {                           // halat: yana basınca tutamağı bırakıp komşu halata atlar
      const kal = Math.abs(hx - p.x) / SERIT; if (p.ipZ && !kal) { p.ipZ = 0; olay?.('ipkon'); if (p.ipS) { const g = p.ipS; p.ipS = 0; this.komut(p, g, olay); } }
      const h = p.ipZ ? 1 - kal : 0; p.y += (ipY(I, p.d) + 4 * h * (1 - h) * IP_YAY - p.y) * Math.min(1, dt * 24); p.vy = 0; p.yerde = false; if (p.d >= I.s1) { p.ip = p.ipZ = p.ipS = 0; p.koruma = Math.max(p.koruma, .25); olay?.('ipbitti'); } return null; }
    if (I && p.d > I.s0 && p.d < I.s1) { if (p.y > .05 || p.tampon > 0 || p.koruma > 0) { p.ip = 1; p.kay = p.tampon = p.heli = p.ipS = 0; p.ipZ = Math.abs(hx - p.x) > .4 ? 1 : 0; olay?.('ip'); return null; } if (p.d > I.s0 + 1.3) return { tur: 'carpma', e: { tip: 'ucurum' } }; }
    // zemin
    let zemin = 0;
    for (const e of this.engel) if (e.tip === 'tram' && !e.yok && Math.abs(p.x - e.serit * SERIT) < 1.15) { const u = this.ust(e, p.d); if (u <= p.y + (this.rampada(e, p.d) ? 1.1 : .6) && u > zemin) zemin = u; }
    if (p.heli > 0) { p.heli -= dt; p.vy = 0; p.yerde = false; p.y += (HELI_Y - p.y) * Math.min(1, dt * 5); if (p.heli <= 0) { p.heli = 0; p.koruma = Math.max(p.koruma, 1); olay?.('helibitti'); } }
    else if (p.yerde && zemin >= p.y - .35 && p.vy <= 0) p.y = zemin;
    else { p.vy -= YERCEKIMI * dt; p.y += p.vy * dt; p.yerde = false; if (p.y <= zemin && p.vy <= 0) { p.y = zemin; p.vy = 0; p.yerde = true; olay?.('indi'); } }
    if (p.y < zemin) p.y = zemin;      // hızlıyken rampa zıplamadan dik yükselir: yüzeyin altında kalınmaz
    if (p.yerde && p.tampon > 0) this.ziplat(p, olay);
    if (p.yerde && p.kayTampon > 0) { p.kayTampon = 0; p.kay = KAY_SURE; olay?.('kay'); }
    // engeller
    const boy = p.kay > 0 ? 1.1 : 1.5;
    for (const e of this.engel) {
      if (e.yok || e.z > p.d + 40) continue;
      const dx = Math.abs(p.x - e.serit * SERIT); if (dx > 1.28) continue;
      let [a, b] = this.kutu(e, p.d); if (e.rampa) a -= RAMPA;
      if (p.d + .3 < a || p.d - .3 > b) continue;
      let y0 = 0, y1 = TRAM_H;
      if (e.tip === 'alcak') y1 = 1; else if (e.tip === 'kiris') { y0 = KIRIS_ALT; y1 = 3.4; } else if (e.tip === 'isin') y1 = 2.5; else { y1 = Math.max(0, this.ust(e, p.d)) - .55; }
      const rmp = this.rampada(e, p.d); if (rmp && this.ust(e, p.d) <= p.y + 1.1) continue;      // rampaya yandan alçakken girilebilir
      if (p.y >= y1 || p.y + boy <= y0) continue;
      if (e.tip === 'isin') { if (dx > .95 || p.koruma > 0 || p.sek > 0 || p.isin === e.id) continue; p.isin = e.id; p.sek = .3; return { tur: 'tokez', e }; }   // ışın sendeletir
      if (p.koruma > 0) { if (e.tip !== 'tram') { e.yok = true; olay?.('kir', e); } else if (p.sek <= 0 && p.x !== hx) this.geri(p); else if (p.x === hx) { e.yok = true; olay?.('kir', e); } continue; }
      if (p.sek > 0) continue;
      const yan = p.x !== hx && Math.abs(hx - e.serit * SERIT) < .1;     // engelin şeridine giriyor
      const derin = p.d + .3 - a > hiz * dt * 1.6 + .1;
      if (rmp && p.serit === e.serit) { if (p.onceki === p.serit) p.onceki = p.serit ? 0 : p.x > 0 ? 1 : -1; this.geri(p); return { tur: 'tokez', e }; }      // rampanın yanına çarpan geri seker
      if (yan && derin) { this.geri(p); return { tur: 'tokez', e }; }
      if (dx > .95) { p.sek = .3; return { tur: 'tokez', e }; }           // köşeyi sıyırdı
      return { tur: 'carpma', e };
    }
    return null;
  }
  /** Köşeyi döner. Oyuncunun dünyadaki yeri değişmez: yeni yolda ileri = eski yan, yeni yan = eski ileri. */
  don(p, K, olay) { const y = p.donus, x = y * (K - p.d); p.d = K + y * p.x; p.serit = p.onceki = Math.max(-1, Math.min(1, Math.round(x / SERIT))); p.x = Math.max(-3.2, Math.min(3.2, x)); p.kol++; p.donus = 0; p.sonYon = y; p.sek = 0; olay?.('dondu', y); }
  geri(p) { const t = p.serit; p.serit = p.onceki; p.onceki = t; p.sek = .32; }
  ziplat(p, olay) { p.tampon = 0; p.kay = 0; p.vy = ZIPLA_V; p.yerde = false; olay?.('zipla'); }
  komut(p, k, olay) {
    if (k === 'sol' || k === 'sag') {
      const g = k === 'sol' ? -1 : 1, B = this.bacak[p.kol];
      if (B && !p.ip && p.d > B.K - this.donusPay(p.d) && (!B.yon || B.yon === g)) { p.donus = g; olay?.('don', g); return; }
      if (p.ip && p.ipZ) { p.ipS = k; return; }
      const y = p.serit + g; if (Math.abs(y) > 1) return; p.onceki = p.serit; p.serit = y; if (p.ip) p.ipZ = 1; olay?.(p.ip ? 'ipatla' : 'serit', k); }
    if (p.roket > 0 || p.ip) return;
    if (k === 'yukari') { if (p.yerde) this.ziplat(p, olay); else if (p.heli > 0) return; else if (p.kuy >= 1 && p.vy > -8) { p.kuy = 0; p.heli = GUC.heli.sure * (1 + .2 * (this.seviye.heli || 0)); p.koruma = Math.max(p.koruma, .5); p.kay = 0; olay?.('heli'); } else p.tampon = .16; }
    if (k === 'asagi') { p.kayTampon = .5; p.heli = 0; if (!p.yerde) p.vy = Math.min(p.vy, -20); }
  }

  // ---------------------------------------------------------------- oyun adımı
  bildir = (ad, v) => { if (ad in this.say) this.say[ad]++; this.olay.push([ad, v]); };
  bas(k) { if (!this.bitti) this.komut(this.p, k, this.bildir); }
  adim(dt) {
    if (this.bitti) return;
    const p = this.p, d0 = p.d, s = this.sure, o = this.bildir;
    if (s.dost > 0) { p.koruma = Math.max(p.koruma, s.dost < dt * 2 ? 1.6 : .2); this.kovala = 0; }   // robot dostun üstündeyken engeller kırılır
    const c = this.fizik(p, dt, o);
    if (p.kol !== this.kolSon) { this.bacak[this.kolSon].secilen = p.sonYon; this.kolSon = p.kol; this.say.kose++; if (!this.eksik.length) { this.eksik = Object.keys(MALZEME); this.malUz = Math.max(this.uz, p.d + 40); this.puan += 300 * this.carpan * this.zor.puan; o('etkinlik'); } }
    this.uret();
    const A = this.arena; if (A && !A.durum && p.d > A.s0 - 2) { A.durum = 1; o('kapisma'); } else if (A?.durum === 1 && p.d > A.s1) { A.durum = 3; o('dronkacti'); }
    for (const k in s) if (s[k] > 0 && (s[k] -= dt) <= 0) { s[k] = 0; o('gucbitti', k); }
    s.roket = Math.max(0, p.roket); s.heli = p.heli;
    this.kovala = Math.max(0, this.kovala - dt);
    if (c) {
      if (c.tur === 'tokez' && this.kovala <= 0) { this.kovala = 6; o('tokez'); }
      else if (s.kalkan > 0) { s.kalkan = 0; p.koruma = 1.5; if (c.tur === 'carpma') c.e.yok = true; o('kalkankir', c.e); }
      else { this.bitti = c.tur === 'tokez' ? 'dron' : c.e.tip === 'ucurum' ? 'ucurum' : c.e.tip === 'duvar' ? 'duvar' : 'carpma'; o('bitti', c.e); }
    }
    this.puan += Math.max(0, p.d - d0) * this.carpan * this.zor.puan * (s.ikikat > 0 ? 2 : 1); this.say.mesafe = p.d;
    if (p.yerde && p.y > 2.5) this.say.cati += p.d - d0;
    const mik = s.miknatis > 0 || p.roket > 0;
    for (const a of this.alev) {
      const dz = a.z - p.d; if (dz > 9) continue;
      if (a.al || dz < -1) continue;
      const dx = Math.abs(a.serit * SERIT - p.x), dy = Math.abs(a.y - p.y - .8);
      if ((dz < .7 && dx < .95 && dy < 1.15) || (mik && dz < 6 && dy < 3.5)) { a.al = true; this.toplanan++; if (p.kuy < 1 && !p.heli && !(p.roket > 0)) { p.kuy = Math.min(1, p.kuy + 1 / KUYRUK_ALEV + 1e-9); if (p.kuy === 1) o('kuyruk'); } this.say.alev++; this.puan += 5 * this.carpan * this.zor.puan; this.olay.push(['alev', a]);
        if (A?.durum === 1 && --A.can <= 0) { A.durum = 2; for (const e of this.engel) if (e.tip === 'isin') e.yok = true; this.puan += 500 * this.carpan * this.zor.puan; this.toplanan += 25; this.say.dron++; this.olay.push(['dronvur']); } }
    }
    for (const g of this.guc) if (!g.al && Math.abs(g.z - p.d) < .9 && Math.abs(g.serit * SERIT - p.x) < 1 && Math.abs(g.y - p.y - .8) < 1.5) { g.al = true; this.gucVer(g.tip); }
    for (const g of this.esya) if (!g.al && Math.abs(g.z - p.d) < 1 && Math.abs(g.serit * SERIT - p.x) < 1.1 && Math.abs(g.y - p.y - .8) < 1.6) { g.al = true; this.puan += (g.mal ? 25 : 50) * this.carpan * this.zor.puan; if (!g.mal) o('esya', g.tip); else if (this.eksik.includes(g.tip)) { this.eksik.splice(this.eksik.indexOf(g.tip), 1); o('mal', g.tip); } }
    if ((this.temiz = (this.temiz | 0) + 1) % 60 === 0) {
      this.engel = this.engel.filter(e => !e.yok && this.kutu(e, p.d)[1] > p.d - 14); this.alev = this.alev.filter(a => !a.al && a.z > p.d - 8); this.guc = this.guc.filter(g => !g.al && g.z > p.d - 8); this.esya = this.esya.filter(g => !g.al && g.z > p.d - 8);
    }
  }
  /** Gizli kombo: robot köpek taraf değiştirir. Koşu başına bir kez. */
  dostCagir() { if (this.bitti || this.dostGeldi) return false; this.dostGeldi = true; this.sure.dost = DOST_SURE; this.sure.ikikat = Math.max(this.sure.ikikat, DOST_SURE); this.kovala = 0; this.olay.push(['dost']); return true; }
  gucVer(tip) {
    const t = GUC[tip].sure * (1 + .2 * (this.seviye[tip] || 0)); this.sure[tip] = t; this.say.guc++; this.olay.push(['guc', tip]);
    if (tip === 'roket') {
      const p = this.p; p.roket = t; p.kay = p.heli = 0;
      let l = p.serit, z = p.d + 16, son = p.d + this.hiz(p.d) * (t - .4);
      while (z < son) { const m = Math.max(-1, Math.min(1, l + Math.floor(this.r() * 3) - 1)); l = m; for (let k = 0; k < 6; k++, z += 1.8) this.alevKoy(l, z, UCUS_Y + .8); z += 3; }
    }
  }
  /** Çarpmadan sonra devam: yakındaki engeller kalkar. */
  devam() { const p = this.p; this.bitti = null; this.kovala = 0; for (const e of this.engel) if (this.kutu(e, p.d)[0] < p.d + 26) e.yok = true; Object.assign(p, { y: 0, vy: 0, yerde: true, heli: 0, kay: 0, sek: 0, koruma: 2, x: p.serit * SERIT }); this.olay.push(['devam']); }
}

/** Alıştırma koşusu: hareketleri sırayla yaptıran kısa ve sabit bir parkur. Burada ölünmez, takılınan ders baştan denenir. */
export class Alistirma extends Oyun {
  constructor() { super(1, {}, 'kolay'); }
  bacakEkle() {
    const e = this.bacak.at(-1), no = this.bacak.length, k0 = e ? e.k1 + 1 : 0, k1 = no ? k0 + 7 : 5, B = { no, iz: no, b: no === 1 ? 5 : 0, k0, k1, z0: e ? e.K : -1e4, K: orta(k1), ikinci: false, ip: null, secilen: 0, yon: 1, sonraki: 0 };
    if (no === 1) B.ip = { k: k0 + 1, s0: orta(k0 + 1), s1: orta(k0 + 2) + 14 }; this.bacak.push(B); return B;
  }
  uret() {
    while (this.bacak.at(-1).K < this.p.d + 300) this.bacakEkle(); if (this.dersler) return;
    const K = this.bacak[0].K, I = this.bacak[1].ip, koy = (tip, z, L, ek) => { for (const l of L) this.engel.push({ id: this.no++, b: 0, tip, serit: l, z, boy: .4, renk: l + 1, ...ek }); }, U = [-1, 0, 1];
    this.dersler = [['yana', 0, 66], ['zipla', 66, 104], ['egil', 104, 146], ['uc', 146, 207], ['don', 207, K + 4], ['halat', I.s0 - 42, I.s0 + 3], ['atla', I.s0 + 3, I.s1 + 1]].map(([ad, bas, son]) => ({ ad, bas, son })); this.ders = 0; this.deneme = 0; this.bekle = false;
    koy('tram', 50, [0], { boy: VAGON }); koy('alcak', 100, U); koy('kiris', 140, U); koy('tram', 190, U, { boy: VAGON });
    for (const l of [-1, 1]) for (let z = 42; z < 62; z += 1.7) this.alevKoy(l, z, .8); for (const l of U) { for (let k = -3; k <= 3; k++) this.alevKoy(l, 100 + k, .8 + 2.1 * (1 - (k / 3.6) ** 2)); for (let z = 135; z < 146; z += 1.7) this.alevKoy(l, z, .6); for (let z = 187; z < 206; z += 1.7) this.alevKoy(l, z, HELI_Y + .8); }
    this.ipDiz(I, rastgele(5));
  }
  adim(dt) {
    if (this.bekle || this.tamam) return; this.temiz = 0; const p = this.p; if (!p.heli) p.kuy = 1; super.adim(dt); this.kovala = 0; const L = this.dersler[this.ders];
    if (this.bitti) { this.bitti = null; this.bekle = true; this.deneme++; this.olay = this.olay.filter(q => q[0] !== 'bitti'); this.olay.push(['derstekrar']); return; }
    if (L && p.d > L.son) { this.ders++; this.deneme = 0; this.olay.push(['ders']); } else if (!L && p.d > this.dersler.at(-1).son + 12) { this.tamam = true; this.olay.push(['dersbitti']); }
  }
  /** Takılınan dersin başına döner. */
  geriAl() { const p = this.p, d = this.dersler[this.ders].bas; Object.assign(p, { d, x: p.serit * SERIT, onceki: p.serit, y: 0, vy: 0, yerde: true, kay: 0, tampon: 0, kayTampon: 0, sek: 0, koruma: 0, donus: 0, ip: 0, ipZ: 0, ipS: 0, heli: 0, kuy: 1 }); for (const a of this.alev) if (a.z > d) a.al = false; for (const e of this.engel) e.yok = false; this.olay.length = 0; this.bekle = false; }
}
