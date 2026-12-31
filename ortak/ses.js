// Bütün sesler tarayıcıda üretilir; ses dosyası yoktur.
let c, ana, muzikK, sessiz = false, sayac, adim = 0, sonraki = 0, perde = 0, perdeT = 0;
export function sesAc() {
  if (c) { c.resume?.(); return; }
  try { c = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  ana = c.createGain(); ana.gain.value = sessiz ? 0 : .5; ana.connect(c.destination); muzikK = c.createGain(); muzikK.gain.value = .32; muzikK.connect(ana);
}
export function sesKis(v) { sessiz = v; if (ana) ana.gain.setTargetAtTime(v ? 0 : .5, c.currentTime, .03); }
function nota(f, t, s, { tip = 'triangle', g = .3, f2, hedef = ana, atak = .005 } = {}) {
  const o = c.createOscillator(), v = c.createGain(); o.type = tip; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + s);
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + atak); v.gain.exponentialRampToValueAtTime(.0008, t + s); o.connect(v).connect(hedef); o.start(t); o.stop(t + s + .02);
}
let gur;
function hisirti(t, s, f, g, f2, hedef = ana) {
  if (!gur) { gur = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = gur.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const b = c.createBufferSource(), q = c.createBiquadFilter(), v = c.createGain(); b.buffer = gur; q.type = 'bandpass'; q.frequency.setValueAtTime(f, t); if (f2) q.frequency.exponentialRampToValueAtTime(f2, t + s);
  v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0008, t + s); b.connect(q).connect(v).connect(hedef); b.start(t, Math.random() * .5, s + .05);
}
const FX = {
  alev(t) { perde = t - perdeT < .5 ? Math.min(perde + 1, 14) : 0; perdeT = t; const d = [0, 2, 4, 7, 9][perde % 5] + 12 * (perde / 5 | 0); nota(659 * 2 ** (d / 12), t, .16, { g: .2 }); nota(1318 * 2 ** (d / 12), t + .02, .12, { tip: 'sine', g: .1 }); },
  zipla(t) { nota(260, t, .2, { f2: 620, g: .22 }); }, kay(t) { hisirti(t, .35, 1800, .35, 500); }, serit(t) { hisirti(t, .12, 900, .18, 1600); }, indi(t) { hisirti(t, .08, 240, .4); },
  guc(t) { [0, 4, 7, 12, 16].forEach((d, i) => nota(523 * 2 ** (d / 12), t + i * .055, .22, { g: .22 })); }, gucbitti(t) { nota(520, t, .2, { f2: 300, g: .15 }); },
  tokez(t) { nota(180, t, .25, { tip: 'square', f2: 90, g: .2 }); hisirti(t, .2, 500, .4); }, kir(t) { hisirti(t, .3, 1200, .5, 200); },
  bitti(t) { hisirti(t, .5, 500, .9, 80); [0, -3, -7, -12].forEach((d, i) => nota(392 * 2 ** (d / 12), t + .15 + i * .14, .3, { tip: 'square', g: .12 })); },
  gorev(t) { [0, 7, 12, 19].forEach((d, i) => nota(440 * 2 ** (d / 12), t + i * .09, .35, { g: .2 })); }, tik(t) { nota(700, t, .07, { g: .15 }); },
};
FX.kalkankir = FX.kir; FX.dost = t => { [0, 7, 12, 16, 19, 24].forEach((d, i) => nota(330 * 2 ** (d / 12), t + i * .07, .26, { tip: 'square', g: .11 })); nota(120, t, .5, { tip: 'sawtooth', f2: 480, g: .12 }); };
FX.heli = t => { nota(180, t, .4, { f2: 720, g: .2 }); hisirti(t, .4, 500, .4, 1500); }; FX.pervane = t => hisirti(t, .07, 620, .3, 380); FX.helibitti = t => nota(620, t, .3, { f2: 240, g: .14 }); FX.kuyruk = t => [0, 7, 12].forEach((d, i) => nota(523 * 2 ** (d / 12), t + i * .06, .16, { tip: 'sine', g: .16 }));
FX.ipatla = t => { hisirti(t, .28, 800, .35, 2000); nota(300, t, .2, { f2: 560, g: .14 }); }; FX.ipkon = t => { nota(1500, t, .1, { tip: 'square', g: .07 }); hisirti(t, .1, 3000, .3, 1800); };
FX.don = t => nota(880, t, .08, { g: .12 }); FX.dondu = t => { hisirti(t, .3, 700, .4, 2200); }; FX.ip = t => { nota(1200, t, .12, { tip: 'sine', g: .14 }); hisirti(t, 1.9, 2400, .22, 3600); }; FX.ipbitti = t => hisirti(t, .12, 1500, .25, 500);
FX.mal = t => [0, 5, 9].forEach((d, i) => nota(659 * 2 ** (d / 12), t + i * .07, .22, { tip: 'triangle', g: .24 })); FX.etkinlik = t => { [0, 4, 7, 12, 7, 12, 16].forEach((d, i) => nota(440 * 2 ** (d / 12), t + i * .1, .36, { g: .2 })); hisirti(t + .3, 1.4, 1800, .3, 2600); };
FX.esya = t => [0, 4, 7, 11, 14, 19].forEach((d, i) => nota(587 * 2 ** (d / 12), t + i * .06, .3, { tip: 'sine', g: .2 }));
export function cal(ad) { if (c && !sessiz && FX[ad]) FX[ad](c.currentTime); }
FX.kapisma = t => { [0, .22, .44].forEach(u => nota(330, t + u, .18, { tip: 'square', f2: 440, g: .1 })); nota(70, t, .7, { tip: 'sawtooth', f2: 120, g: .16 }); };
FX.dronvur = t => { hisirti(t, .7, 700, .9, 90); nota(420, t, .7, { tip: 'sawtooth', f2: 50, g: .16 }); [0, 4, 7, 12, 16, 19].forEach((d, i) => nota(523 * 2 ** (d / 12), t + .25 + i * .07, .3, { g: .2 })); }; FX.dronkacti = t => nota(500, t, .5, { tip: 'sawtooth', f2: 900, g: .07 });
FX.ders = t => [0, 7].forEach((d, i) => nota(784 * 2 ** (d / 12), t + i * .08, .2, { g: .2 })); FX.derstekrar = t => nota(240, t, .22, { f2: 150, g: .16 }); FX.dersbitti = FX.gorev;
// Müzik: her bölgenin kendi dizisi, ezgisi, çalgısı ve vuruşu vardır. Ezgilerin hepsi bu oyun için yazıldı.
// ezgi: 0-9 dizi derecesi, x y pes dereceler, '-' sesi uzatır, '.' sus. Vuruşta d: düm, t: tek, z: zil. Ölçü on altılık sayısıdır (18: 9/8).
const HICAZ = [0, 1, 4, 5, 7, 8, 10], KURDI = [0, 1, 3, 5, 7, 8, 10], MINOR = [0, 2, 3, 5, 7, 8, 10], MAJOR = [0, 2, 4, 5, 7, 9, 11], RAST = [0, 2, 4, 5, 7, 9, 10], BES = [0, 2, 4, 7, 9], hz = m => 440 * 2 ** ((m - 69) / 12);
const TEMA = [
  { hiz: 104, kok: 57, dizi: HICAZ, calgi: 'ney', g: .17, kokler: '01x0', dum: 'd.......d..d....', tek: '....t.....t...t.', zil: '', bas: 'b.......b.......', akor: '', ezgi: '0---1-2-3---2-1-2-------1---0---x---1-3-2---1-x-0-------........' },   // Mevlana
  { hiz: 132, kok: 57, dizi: HICAZ, calgi: 'zurna', g: .13, giris: 1, kokler: '01x0', dum: 'd.......d.......', tek: '..t...t.....t...', zil: '.z.z.z.z.z.z.z.z', bas: 'b.b.b.b.b.b.b.c.', akor: '..a...a...a...a.', ezgi: '0.123.212.1.0...1.3.54323.2.1...x.1.3.210.1.x...01234.32121.0...' },   // Zafer
  { hiz: 118, kok: 50, dizi: KURDI, calgi: 'tel', g: .22, kokler: '01x0', dum: 'd..d..d...d.....', tek: '....t.......t.t.', zil: '..z...z...z...z.', bas: 'b.....b...b.....', akor: '', ezgi: '0.2.3.4.3.2.1.0.1.3.5.4.3.2.1...x.1.3.2.1.x.1...0.0.2.1.0.......' },   // Sille
  { hiz: 122, kok: 55, dizi: BES, akorD: MAJOR, calgi: 'islik', g: .17, kokler: '0530', dum: 'd.....d.d.......', tek: '....t.......t...', zil: 'z.z.z.z.z.z.z.z.', bas: 'b.....b.b.......', akor: '....a.......a...', ezgi: '0-1-2---4-2-1---2-4-5---4-2-4---5-4-2-1-2---1-x-0---1-0---......' },   // Ova
  { hiz: 114, kok: 53, dizi: RAST, calgi: 'zurna', g: .1, kokler: '0304', dum: 'd.....d...d.....', tek: '....t.......t...', zil: '..z...z...z...z.', bas: 'b.....b...b...c.', akor: '....a.......a...', ezgi: '4-5-4-3-2-3-4---3-4-3-2-1-2-3---2-3-2-1-0-1-2---1-x-1-2-0---....' },   // Alaaddin Parkı
  { hiz: 146, olcu: 18, kok: 50, dizi: MAJOR, calgi: 'tel', g: .22, kokler: '0300', dum: 'd...d...d...d.....', tek: '', kasik: '..t...t...t...t.tt', zil: '', bas: 'b...b...b...b...c.', akor: '..a...a...a...a...', ezgi: '4.5.4.3.2.3.4...4.5.6.5.4.3.4.5...3.4.3.2.1.2.3.2...1.0.2.1.x.0.1.0.....' },   // Meram, kaşıklı 9/8
  { hiz: 108, kok: 60, dizi: BES, akorD: MAJOR, calgi: 'kutu', g: .2, kokler: '0450', dum: 'd.......d.......', tek: '', zil: '....z.......z...', bas: 'b.......b.......', akor: '', ezgi: '0.2.4.2.5.4.2.4.1.3.4.3.6.4.3.1.x.1.2.4.5.4.2.1.0.2.1.x.0.......' },   // Kelebekler Vadisi
  { hiz: 134, kok: 52, dizi: MINOR, calgi: 'bip', g: .085, kokler: '0524', dum: 'd...d...d...d...', tek: '....t.......t...', zil: '..z...z...z...z.', bas: 'b.b.b.b.b.b.b.b.', akor: '..a..a....a..a..', ezgi: '0..0..2.3..2..0.5..5..4.3..4....6..6..5.4..3..2.1..1..2.0.......' },   // Selçuklu
  { hiz: 142, kok: 55, dizi: MAJOR, calgi: 'bip', g: .085, kokler: '0310', dum: 'd...d...d..d....', tek: '....t.......t...', zil: '.z.z.z.z.z.z.z.z', bas: 'b.b.b.b.b.b.b.c.', akor: '..a...a...a...a.', ezgi: '0.2.4.7.6.4.2.4.3.5.7.5.3.5.7...1.3.5.4.3.2.1.2.0.0.2.4.7.......' },   // Kampüs
];
const derece = (D, n) => D[(n % D.length + D.length) % D.length] + 12 * Math.floor(n / D.length), oku = h => 'yx'.includes(h) ? -(2 - 'yx'.indexOf(h)) : +h;
const CALGI = {
  ney(f, t, s, g, h) { nota(f, t, s * 1.25, { hedef: h, tip: 'sine', g, atak: .07 }); nota(f * 2, t, s, { hedef: h, tip: 'sine', g: g * .16, atak: .09 }); hisirti(t, Math.min(.3, s), f * 2, g * .5, f * 1.8, h); },
  zurna(f, t, s, g, h) { nota(f, t, Math.max(.24, s), { hedef: h, tip: 'sawtooth', g }); }, tel(f, t, s, g, h) { nota(f, t, .34, { hedef: h, tip: 'triangle', g }); nota(f * 2, t, .16, { hedef: h, tip: 'square', g: g * .13 }); },
  islik(f, t, s, g, h) { nota(f * 2, t, s * 1.2, { hedef: h, tip: 'sine', g, atak: .03 }); nota(f, t, s, { hedef: h, tip: 'triangle', g: g * .5, atak: .03 }); },
  kutu(f, t, s, g, h) { nota(f * 2, t, .5, { hedef: h, tip: 'sine', g }); nota(f * 6, t, .12, { hedef: h, tip: 'sine', g: g * .2 }); }, bip(f, t, s, g, h) { nota(f, t, .2, { hedef: h, tip: 'square', g }); },
};
let tema = 0, siradaki = 0;
/** Bir on altılık adımın bütün seslerini zamanlar. */
function adimCal(T, a, t, h) {
  const L = T.olcu || 16, n = a % L, o = (a / L | 0) % 4, k = oku(T.kokler[o]), A = T.akorD || T.dizi, sn = 60 / T.hiz / 4, q = { hedef: h };
  if (T.dum[n] === 'd') nota(140, t, .2, { ...q, tip: 'sine', f2: 55, g: .9 }); if (T.tek[n] === 't') hisirti(t, .09, 2600, .6, 1700, h); if (T.zil[n] === 'z') hisirti(t, .03, 7000, .16, 6000, h);
  if (T.kasik?.[n] === 't') { nota(2100, t, .045, { ...q, tip: 'square', g: .09 }); nota(1500, t, .06, { ...q, tip: 'triangle', g: .3 }); }
  const b = T.bas[n]; if (b === 'b' || b === 'c') nota(hz(T.kok - (T.kok > 56 ? 12 : 0) + derece(A, k) + (b === 'c' ? 7 : 0)), t, .2, { ...q, g: .4 });
  if (T.akor[n] === 'a') for (const d of [0, 2, 4]) nota(hz(T.kok + 12 + derece(A, k + d)), t, .1, { ...q, tip: 'square', g: .04 });
  const i = a % (L * 4), e = T.ezgi[i]; if (e !== '.' && e !== '-' && !(T.giris && (a / (L * 4) | 0) % 3 === 0)) { let u = 1; while (T.ezgi[i + u] === '-') u++; CALGI[T.calgi](hz(T.kok + 12 + derece(T.dizi, oku(e))), t, sn * u, T.g, h); }
  return sn;
}
/** Bölge değişince yeni ezgi ölçü başında girer. */
export function muzikBolge(b, hemen) { siradaki = b; if (hemen) tema = b; }
export function muzik(ac) {
  clearInterval(sayac); if (!ac || !c) return; adim = 0; sonraki = c.currentTime + .05; tema = siradaki;
  sayac = setInterval(() => {
    if (sonraki < c.currentTime - .3) sonraki = c.currentTime;
    while (sonraki < c.currentTime + .15) { if (tema !== siradaki && adim % (TEMA[tema].olcu || 16) === 0) { tema = siradaki; adim = 0; } sonraki += adimCal(TEMA[tema], adim++, sonraki, muzikK); }
  }, 40);
}
/** Yalnız sınama için: bir temayı verilen ses ortamına baştan yazar. */
export function temaYaz(ortam, b, sure) { const e = c, g = gur; c = ortam; gur = null; try { const T = TEMA[b]; let t = .02, a = 0; while (t < sure) t += adimCal(T, a++, t, ortam.destination); } finally { c = e; gur = g; } return TEMA[b]; }
