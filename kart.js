// Innox Uçuş – skor kartı ve meydan okuma bağlantısı. Kart cihazda çizilir, hiçbir yere gönderilmez; paylaşımı oyuncu başlatır.
import { gunTohum, madalya } from './kural.js';
const EN = 1080, BOY = 1350, AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
export const gunYaz = t => { const [, a, g] = t.split('-').map(Number); return `${g} ${AY[a - 1]}`; };
export const adTemiz = s => String(s || '').replace(/[\p{C}\s]+/gu, ' ').trim().slice(0, 16);
// Bağlantı: #u=tohum_puan[-sütun]_gün_ad. Tohum aynı olunca sütunlar da aynıdır. # bölümü sunucuya gönderilmez.
export const meydanYaz = (K, ad, adres) => `${adres}#u=${(K.tohum >>> 0).toString(36)}_${K.p}${K.s && K.s !== K.p ? '-' + K.s : ''}_${K.gun || 0}_${encodeURIComponent(adTemiz(ad))}`;
/** Bozuk bağlantıda null verir. */
export function meydanOku(h) {
  const e = /^#u=([0-9a-z]{1,7})_(\d{1,4})(?:-(\d{1,4}))?_(\d{4}-\d\d-\d\d|0)_(.*)$/.exec(h || ''); if (!e) return null; const tohum = parseInt(e[1], 36), p = +e[2], s = +(e[3] ?? e[2]); if (tohum > 0xffffffff || p < 1 || s < 1 || s > p) return null; const ay = +e[4].slice(5, 7), g = +e[4].slice(8);
  let ad = ''; try { ad = adTemiz(decodeURIComponent(e[5])); } catch { /* ad okunamadı */ } return { tohum, p, s, gun: e[4] !== '0' && ay > 0 && ay < 13 && g > 0 && g < 32 && gunTohum(e[4]) === tohum ? e[4] : null, ad: ad || 'Arkadaşın' };
}
export const kartYazi = (K, ad, adres) => `Innox Uçuş${K.gun ? `, günün uçuşu (${gunYaz(K.gun)})` : ''}: ${K.p} puan topladım. Bayrağım gökyüzünde, geçebilir misin? ${meydanYaz(K, ad, adres)}`;

const kutu = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
function siluet(x, Y) {   // Konya: Yeşil Kubbe, minareler, kubbeler
  x.fillStyle = '#4fa9ad'; const minare = (a, h, e) => { x.fillRect(a - e / 2, Y - h, e, h); x.fillRect(a - e, Y - h * .72, e * 2, 10); x.beginPath(); x.moveTo(a - e * .62, Y - h); x.lineTo(a, Y - h - e * 2.6); x.lineTo(a + e * .62, Y - h); x.fill(); };
  minare(330, 250, 20); minare(742, 210, 18); x.fillRect(380, Y - 96, 190, 96); x.fillRect(420, Y - 190, 110, 100); x.beginPath(); x.moveTo(412, Y - 188); x.lineTo(475, Y - 290); x.lineTo(538, Y - 188); x.fill(); x.fillRect(580, Y - 84, 150, 84); for (const [a, r] of [[618, 40], [690, 46]]) { x.beginPath(); x.arc(a, Y - 82, r, Math.PI, 0); x.fill(); }
}
function sutun(x, a, y0, y1, ust) {   // turkuaz sütun; ağzı boşluğa bakar
  const w = 150; for (let i = 0; i < 6; i++) { const g = x.createLinearGradient(a - w / 2 + i * w / 6, 0, a - w / 2 + (i + 1) * w / 6, 0); g.addColorStop(0, '#0b7f79'); g.addColorStop(.45, i % 2 ? '#1cc0ac' : '#15ad99'); g.addColorStop(1, '#0a6e69'); x.fillStyle = g; x.fillRect(a - w / 2 + i * w / 6, y0, w / 6, y1 - y0); }
  const m = ust ? y1 : y0, s = ust ? -1 : 1; x.fillStyle = '#e8b93a'; kutu(x, a - 88, Math.min(m + s * 58, m + s * 78), 176, 20, 6); x.fill(); x.fillStyle = '#f0dfb6'; kutu(x, a - 98, Math.min(m, m + s * 60), 196, 60, 12); x.fill(); x.fillStyle = '#12a594'; x.save(); x.translate(a, m + s * 30); for (const r of [0, Math.PI / 4]) { x.rotate(r); x.fillRect(-14, -14, 28, 28); } x.restore();
}
const RENK = { bronz: ['#a85f2c', '#dc9560'], gumus: ['#8b9aa5', '#d9e2e8'], altin: ['#d39a12', '#ffd34d'], cini: ['#0b7f79', '#7fe6d8'] };
function madalyaCiz(x, a, b, tur) { const [A, B] = RENK[tur]; x.fillStyle = '#e8602a'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(a + s * 44, b - 118); x.lineTo(a + s * 4, b - 118); x.lineTo(a - s * 22, b - 40); x.lineTo(a + s * 22, b - 40); x.fill(); } for (const [r, c] of [[72, A], [55, B]]) { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } x.fillStyle = A; x.beginPath(); for (let i = 0; i < 16; i++) { const q = i * Math.PI / 8, r = i % 2 ? 24 : 40; x.lineTo(a + Math.sin(q) * r, b - Math.cos(q) * r); } x.fill(); }
/** K: { p, a, tohum, gun }; tilki: saydam zeminli tuval; ad: oyuncunun yazdığı ad; adres: kartta görünecek site ya da '' */
export async function kartCiz(K, tilki, ad, adres, foto) {
  const logo = new Image(); logo.src = 'innomis-siyah.png'; await Promise.allSettled([document.fonts?.load('800 80px "Baloo 2"', 'ğİşçöü0'), document.fonts?.load('600 40px "Baloo 2"', 'ğİşçöü0'), logo.decode()]);
  const c = document.createElement('canvas'); c.width = EN; c.height = BOY; const x = c.getContext('2d'), yazi = (s, a, b, boy, renk, kalin = 800, en = 960) => { x.fillStyle = renk; let n = boy; do x.font = `${kalin} ${n}px "Baloo 2","Trebuchet MS",sans-serif`; while (x.measureText(s).width > en && (n -= 2) > 20); x.fillText(s, a, b); };
  if (foto) { x.fillStyle = '#e9cf9c'; x.fillRect(0, 0, EN, BOY); x.drawImage(foto.c, 0, 0, EN, 880); const k = x.createLinearGradient(0, 0, 0, 260); k.addColorStop(0, '#0f3d4cb0'); k.addColorStop(1, '#0f3d4c00'); x.fillStyle = k; x.fillRect(0, 0, EN, 260); } else {
  const g = x.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#2b93d8'); g.addColorStop(.7, '#a9e0ea'); g.addColorStop(1, '#ffe7b0'); x.fillStyle = g; x.fillRect(0, 0, EN, BOY); x.fillStyle = '#fff1c4'; x.beginPath(); x.arc(EN / 2, 545, 260, 0, 7); x.fill(); siluet(x, 880); x.fillStyle = '#e9cf9c'; x.fillRect(0, 878, EN, 480);
  sutun(x, 130, -20, 330, true); sutun(x, 130, 690, 900); sutun(x, 950, -20, 420, true); sutun(x, 950, 780, 900); }
  x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; x.lineWidth = 18; x.strokeStyle = '#0f3d4c'; x.font = '800 116px "Baloo 2","Trebuchet MS",sans-serif'; x.strokeText('Innox Uçuş', EN / 2, 142); x.fillStyle = '#fff6e6'; x.fillText('Innox Uçuş', EN / 2, 142);
  if (K.gun) { x.fillStyle = '#0f3d4c'; kutu(x, 270, 176, 540, 70, 35); x.fill(); yazi(`Günün uçuşu, ${gunYaz(K.gun)}`, EN / 2, 225, 39, '#ffd34d', 800, 490); }
  if (!foto) x.drawImage(tilki, EN / 2 - 320, 235, 640, 640); else { x.font = '800 40px "Baloo 2","Trebuchet MS",sans-serif'; const w = Math.min(860, x.measureText(foto.ad).width + 70); x.fillStyle = '#ffd34d'; kutu(x, EN / 2 - w / 2, 806, w, 70, 35); x.fill(); yazi(foto.ad, EN / 2, 855, 40, '#3a2600', 800, 800); }
  x.fillStyle = '#fff6e6'; kutu(x, 50, 900, 980, 400, 48); x.fill(); const M = madalya(K.p), or = M ? 610 : EN / 2, en = M ? 720 : 880; if (M) madalyaCiz(x, 180, 1070, M[2]);
  yazi(ad ? `${ad} Konya’nın üstünde uçtu` : 'Konya’nın üstünde uçtum', or, 966, 38, '#0f3d4c', 600, en); yazi(`${K.p} puan`, or, 1086, 128, '#c94400', 800, en); yazi([M?.[1], `${K.a} alev`, K.g && 'Tilki Gözü'].filter(Boolean).join(', '), or, 1144, 40, '#0f3d4c', 600, en);
  x.fillStyle = '#e6d8c4'; x.fillRect(100, 1178, 880, 4); if (logo.naturalWidth) x.drawImage(logo, 100, 1208, 250, 250 * logo.naturalHeight / logo.naturalWidth);
  x.textAlign = 'right'; yazi('Bayrağımı geçebilir misin?', 980, adres ? 1232 : 1250, 36, '#0f3d4c', 800, 580); if (adres) yazi(adres, 980, 1272, 29, '#0b6f67', 600, 580); return c;
}
const b64 = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(f); });
/** Bu cihazda paylaşma penceresi var mı; yoksa kart indirilir. */
export function paylasir() { if (window.InnoxAndroid) return true; try { return !!navigator.canShare?.({ files: [new File(['a'], 'a.png', { type: 'image/png' })] }); } catch { return false; } }
/** Sonuç: 'paylas', 'indir' ya da 'vazgec' */
export async function paylas(blob, y) {
  if (window.InnoxAndroid) { window.InnoxAndroid.paylas(await b64(blob), y); return 'paylas'; }
  if (paylasir()) try { await navigator.share({ files: [new File([blob], 'innox-ucus.png', { type: 'image/png' })], text: y }); return 'paylas'; } catch (e) { if (e.name === 'AbortError') return 'vazgec'; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'innox-ucus.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); return 'indir';
}
