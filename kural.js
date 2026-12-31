// Innox Uçuş – oyun kuralları. Çizimden bağımsızdır; node ile de çalışır (Innox_Ucus_test/bot.mjs).
export const ARALIK = 7, ILK = 14, BOLGE_N = 10, TAVAN = 13.2, YARI = .95, KALKAN_ALEV = 12;   // sütun aralığı (m), ilk sütunun yeri, bölge başına sütun, sütun yarı genişliği
const YERCEKIMI = 27, CIRP = 9.2, R = .42, DUS_SINIR = -13;
export const BOLGE = ['Mevlana', 'Zafer Caddesi', 'Kampüs', 'Alaaddin Parkı', 'Sille', 'Meram Bağları', 'Selçuklu', 'Kelebekler Vadisi', 'Konya Ovası'];
/** Güçler: süreleri saniye */
export const GUC = { miknatis: { ad: 'Mıknatıs', sure: 9 }, yavas: { ad: 'Yavaş çekim', sure: 6 }, ikikat: { ad: 'Çift puan', sure: 10 } };
const YAVAS = .68;
export const MADALYA = [[50, 'Çini madalya', 'cini'], [30, 'Altın madalya', 'altin'], [15, 'Gümüş madalya', 'gumus'], [5, 'Bronz madalya', 'bronz']];
export const madalya = p => MADALYA.find(m => p >= m[0]) || null;

export function rastgele(tohum) { let a = tohum >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const karma = (...L) => { let h = 0x9E3779B9; for (const v of L) { h = Math.imul(h ^ (v | 0), 0x85EBCA6B); h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35); h ^= h >>> 16; } return h >>> 0; };
/** Günün tohumu: aynı gün herkese aynı gökyüzü. */
export const gunTohum = g => karma(...[...g].map(c => c.charCodeAt(0)), 53);

// Dron kapışması: 8. sütundan sonra, ardından her 24 sütunda bir. O arada 6 sütunluk boş bir gökyüzü açılır; sütunların sırası değişmez.
const DRON_ILK = 8, DRON_ARA = 24, DRON_BOY = 6, TOP_V = 3.6, TOP_R = .4; export const DRON_UZ = 5.6;
const arenaVar = (n, ilk, ara) => n >= ilk && (n - ilk) % ara === 0, arenaSay = (n, ilk, ara) => n < ilk ? 0 : Math.floor((n - ilk) / ara) + 1;
export const sutunX = (n, ilk = DRON_ILK, ara = DRON_ARA) => ILK + (n + DRON_BOY * arenaSay(n, ilk, ara)) * ARALIK;
/** Bölgeye göre hava: Sille'de yağış düşüşü hızlandırır, Meram'da rüzgâr yer yer yukarı iter, ovada sis uzağı örter. */
export const HAVA = { 4: 'yagis', 5: 'ruzgar', 8: 'sis' };
const UCU = .34;   // bu paydan (m) az boşlukla geçmek 'ucu ucuna' sayılır
/** x konumundaki sütun sırası (kesirli); kapışma boşluğunda bir sonraki sütun sayılır. */
export const sutunNo = x => { const u = (x - ILK) / ARALIK; for (let i = 0; ; i++) if (u < DRON_ILK + DRON_ARA * i + DRON_BOY * i + 2.5) return Math.max(u - DRON_BOY * i, i ? DRON_ILK + DRON_ARA * (i - 1) - .4 : u); };

/** Zorluk 0-1: ilk 10 sütun hiç değişmez, sonra 90. sütuna kadar yavaş yavaş artar. */
export const zorluk = n => { const u = Math.min(1, Math.max(0, (n - 10) / 80)); return u * u * (3 - 2 * u); };
const HAREKET = 30;   // bu sütundan sonra bazıları iner çıkar

export class Ucus {
  /** bolum: bolum.js'teki bir bölüm; verilmezse uçuş sonsuzdur. */
  constructor(tohum = Date.now(), { bolum = null } = {}) {
    this.bolum = bolum; this.dronIlk = bolum ? bolum.dron || Infinity : DRON_ILK; this.dronAra = bolum ? Infinity : DRON_ARA; this.alevTop = this.alevAl = this.ucu = this.ucuEn = this.sonT = 0; this.hasar = false;
    this.tohum = tohum;     this.r = rastgele(karma(tohum, 7)); this.rg = rastgele(karma(tohum, 21)); this.ilkB = karma(tohum, 3) % BOLGE.length; this.guc = []; this.gucNo = 5 + (this.rg() * 3 | 0); this.sure = { miknatis: 0, yavas: 0, ikikat: 0 }; this.gecilen = 0; this.arenalar = []; this.toplar = []; this.p = { x: 0, y: 7, vy: 0, koruma: 0 }; this.sutun = []; this.alev = []; this.olay = [];
    this.puan = 0; this.toplanan = 0; this.dolu = 0; this.kalkan = false; this.bitti = null; this.yerde = false; this.t = 0; this.son = 7; if (bolum) { this.kalkan = true; this.bitis = this.sx(bolum.n - 1) + 8; } this.uret();
  }
  /** n. sütunun bölgesi. Her uçuş tohumuna göre başka bir bölgeden başlar. */
  bolge(n) { return this.bolum ? this.bolum.b : (this.ilkB + Math.max(0, Math.floor(n / BOLGE_N))) % BOLGE.length; }
  sx(n) { return sutunX(n, this.dronIlk, this.dronAra); }
  zor(n) { return this.bolum ? this.bolum.z : zorluk(n); }
  get dustu() { return !!this.bitti && this.bitti !== 'son'; }
  get hava() { return HAVA[this.bolge(this.gecilen)] || null; }
  get havaGuc() { return this.bolum ? 1 : Math.min(1, .5 + this.gecilen / 40); }
  /** Rüzgârın o noktadaki kaldırması (0-1) */
  esinti(x) { return this.hava === 'ruzgar' ? Math.max(0, Math.sin(x * .22)) * this.havaGuc : 0; }
  ivme(x) { return -YERCEKIMI * (this.hava === 'yagis' ? 1 + .12 * this.havaGuc : 1) + 7 * this.esinti(x); }
  hiz(n = this.gecilen) { return 4.3 + this.zor(n); }
  uret() {
    while (!this.sutun.length || this.sutun.at(-1).x < this.p.x + 95) {
      if (this.bolum && (this.no ?? -1) >= this.bolum.n - 1) break; const n = this.no = (this.no ?? -1) + 1, r = this.r, z = this.zor(n), bos = 4.6 - .8 * z, a = r(), b = r(), c = r(), d = r(), fark = 2.4 + .6 * z, alt = 1.5 + bos / 2, ust = TAVAN - 1.1 - bos / 2;
      let y = this.son + (a * 2 - 1) * fark; if (Math.abs(y - this.son) < .7) y = this.son + (a < .5 ? -1 : 1) * (.7 + a); if (y < alt) y = alt + (alt - y) * .6; if (y > ust) y = ust - (y - ust) * .6;
      const S = { n, x: this.sx(n), y, bos, oyna: (this.bolum ? this.bolum.no > 5 && n > 2 : n >= HAREKET) && b < .15 + .25 * z ? .3 + .4 * z : 0, faz: c * 6.28, gecti: false, kirik: false }, yy = this.son; this.sutun.push(S); this.son = y;
      if (arenaVar(n, this.dronIlk, this.dronAra) && (this.dronAra < Infinity || n === this.dronIlk)) this.arenaKur(n);
      if (n === this.gucNo) { const T = Object.keys(GUC); this.guc.push({ x: S.x - ARALIK / 2, y: (yy + y) / 2 + .3, tip: T[this.rg() * T.length | 0], al: false }); this.gucNo = n + 8 + (this.rg() * 5 | 0); }   // güçlerin yeri ayrı diziden gelir, sütunlar eskisiyle aynı kalır
      else if (n) this.alev.push({ x: S.x - ARALIK / 2, y: (yy + y) / 2 + .5, al: false }); this.alev.push({ x: S.x, y: y + (d * 2 - 1) * .7, al: false, s: S }); this.alevTop = this.alev.length + (this.alevGec || 0);
    }
  }
  arenaKur(n) {
    const s0 = this.sx(n - 1) + 5, s1 = this.sx(n) - 9, r = rastgele(karma(this.tohum, 31, n)), A = { n, s0, s1, durum: 0, can: 0, top: 0, y: 7, bekle: 1.2, sarj: 0, ara: .85 - .25 * this.zor(n), vurus: 0 }, a = 2.6 + r() * 1.2, f = r() * 6.28, w = .2 + r() * .06; let k = 0;
    for (let x = s0 + 4; x < s1 - 1; x += 1.9) { this.alev.push({ x, y: 6.9 + Math.sin(x * w + f) * a, al: false, ar: A }); k++; } A.can = A.top = Math.round(k * .62); this.arenalar.push(A);
  }
  get arena() { return this.arenalar[0]?.durum === 1 ? this.arenalar[0] : null; }
  /** Dron önde uçar ve yüksekliğini oyuncuya uydurur; ateşten önce durup kızarır, sonra bulunduğu yükseklikten dümdüz atar. */
  arenaAdim(dt) {
    const A = this.arenalar[0], p = this.p; if (A) {
      if (!A.durum && p.x > A.s0) { A.durum = 1; A.y = p.y; this.olay.push(['kapisma']); } if (p.x > A.s1 + 14) this.arenalar.shift();
      if (A.durum === 1) { if (p.x > A.s1) { A.durum = 3; this.olay.push(['dronkacti']); } else if (A.sarj > 0) { if ((A.sarj -= dt) <= 0) { this.toplar.push({ x: p.x + DRON_UZ - .7, y: A.y }); A.bekle = A.ara; this.olay.push(['ates']); } } else { A.y += Math.max(-6.5 * dt, Math.min(6.5 * dt, Math.max(1, Math.min(12.4, p.y)) - A.y)); if ((A.bekle -= dt) <= 0 && p.x < A.s1 - 7) A.sarj = .42; } }
    }
    for (const t of this.toplar) { t.x -= TOP_V * dt; if (t.yok || p.koruma > 0 || (t.x - p.x) ** 2 + (t.y - p.y) ** 2 > (R + TOP_R) ** 2) continue; t.yok = true; if (this.kalkan) { this.kalkan = false; this.hasar = true; p.koruma = 1.2; this.olay.push(['kir', null]); } else if (A && !A.vurus) { A.vurus = 1; this.hasar = true; p.koruma = 1; p.vy = 5; this.olay.push(['vuruldu']); } else { this.bitti = 'dron'; p.vy = Math.min(p.vy, 4); this.olay.push(['bitti']); return; } }
    this.toplar = this.toplar.filter(t => !t.yok && t.x > p.x - 14);
  }
  /** Sütunun o anki boşluk ortası; ileri sütunların bir kısmı iner çıkar. */
  orta(S, t = this.t) { return S.y + (S.oyna ? Math.sin(t * 1.5 + S.faz) * S.oyna : 0); }
  bas() { if (this.bitti) return; this.p.vy = CIRP; this.olay.push(['cirp']); }
  /** Daire ile iki sütunun çakışması. */
  carpar(x, y, t) { for (const S of this.sutun) { if (S.kirik) continue; const dx = Math.max(0, Math.abs(x - S.x) - YARI); if (dx >= R) continue; const o = this.orta(S, t), dy = Math.max(0, S.bos / 2 - Math.abs(y - o)); if (dx * dx + dy * dy < R * R) return S; } return null; }
  adim(dt) {
    const p = this.p; if (this.yerde) return; const G = this.sure; if (!this.bitti) { const dg = dt; if (G.yavas > 0) dt *= YAVAS + (1 - YAVAS) * Math.max(0, 1 - G.yavas / .8); for (const k in G) G[k] = Math.max(0, G[k] - dg); } this.t += dt;   // yavaş çekim biterken hız yumuşakça geri gelir
    if (this.bitti === 'son') { this.sonT += dt; p.x += this.hiz() * dt * Math.max(0, 1 - this.sonT / 1.6); p.vy = 0; p.y += (7 - p.y) * dt * 2.2; return; }
    p.vy = Math.max(DUS_SINIR, p.vy + this.ivme(p.x) * dt); p.y += p.vy * dt;
    if (this.bitti) { p.x += this.hiz() * .25 * dt; if (p.y <= 0) { p.y = 0; p.vy = 0; this.yerde = true; this.olay.push(['yer']); } return; }
    p.x += this.hiz() * dt; p.koruma = Math.max(0, p.koruma - dt); if (p.y > TAVAN) { p.y = TAVAN; p.vy = Math.min(p.vy, 0); }
    if (this.bitis && p.x > this.bitis) { this.bitti = 'son'; this.olay.push(['son']); return; }
    this.uret(); this.arenaAdim(dt); if (this.bitti) return;
    for (const S of this.sutun) if (!S.gecti && p.x > S.x) { const e = this.puan; S.gecti = true; this.gecilen++; this.puan += G.ikikat > 0 ? 2 : 1; this.olay.push(['gecti', e]); if (this.gecilen % BOLGE_N === 0) this.olay.push(['bolge', this.bolge(this.gecilen)]); }
    for (const S of this.sutun) { const dx = p.x - S.x; if (S.bak || dx < -YARI - .1) continue; if (dx < YARI + .1) { if (p.koruma > 0) S.temiz = true; S.pay = Math.min(S.pay ?? 9, S.bos / 2 - Math.abs(p.y - this.orta(S)) - R); } else if (dx > YARI + .35) { S.bak = true; if (!S.kirik && !S.temiz && S.pay < UCU) { this.ucu++; this.ucuEn = Math.max(this.ucuEn, this.ucu); this.toplanan += Math.min(5, this.ucu); this.olay.push(['ucu', this.ucu]); } else this.ucu = 0; } }
    for (const a of this.alev) if (!a.al) { const y = a.s ? a.y + this.orta(a.s) - a.s.y : a.y; if (G.miknatis > 0 ? Math.abs(a.x - p.x) < 3.2 && Math.abs(y - p.y) < 6 : Math.abs(a.x - p.x) < .85 && Math.abs(y - p.y) < 1) { a.al = true; this.toplanan++; this.alevAl++; this.olay.push(['alev', a]); const A = a.ar; if (A?.durum === 1 && --A.can <= 0) { const e = this.puan; A.durum = 2; this.toplar = []; this.puan += 5 * (G.ikikat > 0 ? 2 : 1); this.toplanan += 15; this.olay.push(['dronvur', e]); } if (!this.kalkan && ++this.dolu >= KALKAN_ALEV) { this.kalkan = true; this.dolu = 0; this.olay.push(['kalkan']); } } }
    for (const g of this.guc) if (!g.al && Math.abs(g.x - p.x) < 1 && Math.abs(g.y - p.y) < 1.15) { g.al = true; G[g.tip] = GUC[g.tip].sure; this.olay.push(['guc', g.tip]); }
    const S = p.koruma > 0 ? null : this.carpar(p.x, p.y, this.t), yer = p.y < R;
    if (S || yer) { if (this.kalkan || (yer && p.koruma > 0)) { if (this.kalkan) { this.kalkan = false; this.hasar = true; p.koruma = 1.2; if (S) S.kirik = true; this.olay.push(['kir', S]); } p.vy = yer ? CIRP * 1.25 : CIRP * .8; if (yer) p.y = R; } else { this.bitti = S ? 'sutun' : 'yer'; p.vy = Math.min(p.vy, 4); if (yer) { p.y = 0; this.yerde = true; } this.olay.push(['bitti']); } }
    if (this.sutun[0]?.x < p.x - 40) this.sutun.shift(); while (this.alev[0] && this.alev[0].x < p.x - 20) { this.alev.shift(); this.alevGec = (this.alevGec || 0) + 1; } while (this.guc[0] && this.guc[0].x < p.x - 20) this.guc.shift();
  }
}
