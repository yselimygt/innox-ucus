// Innox Uçuş – günlük görevler: her gün herkese aynı üç görev. Üçü bitince seri uzar ve ek alev gelir.
import { rastgele, gunTohum } from './kural.js';
/** [ad, hedef, yazı, ödül]; 'tek' en yüksek değeri tutar, ötekiler gün boyu toplanır */
const LISTE = [['alev', 60, '60 alev topla', 30], ['sutun', 50, '50 sütun geç', 30], ['guc', 4, '4 güç topla', 35], ['kalkan', 2, '2 kez kalkan kazan', 35], ['ucus', 6, '6 uçuş yap', 20], ['tek', 12, 'Tek uçuşta 12 puan yap', 40], ['goz', 12, 'Tilki Gözü’nde 12 sütun geç', 35], ['gunun', 2, 'Günün uçuşunu 2 kez uç', 25]];
export const gorevler = t => { const r = rastgele(gunTohum(t) ^ 0x51f7), A = LISTE.slice(); return [0, 1, 2].map(() => { const [ad, h, yazi, odul] = A.splice(r() * A.length | 0, 1)[0]; return { ad, h, yazi, odul }; }); };
const dun = t => new Date(Date.parse(t + 'T00:00:00Z') - 864e5).toISOString().slice(0, 10);
/** Kaydı bugüne getirir. Dünkü üçü bitmediyse ya da gün atlandıysa seri sıfırlanır. */
export function gorevBak(kayit, t) { const G = kayit.gorev; if (!G || G.t !== t) { if (!G || !G.tam || G.t !== dun(t)) kayit.seri = 0; kayit.gorev = { t, il: [0, 0, 0], tam: false }; } return gorevler(t); }
export const seriOdul = seri => 30 * Math.min(5, seri);
/** İlerlemeyi işler; bu adımda biten görevlerin iletilerini verir ve ödülleri keseye ekler. */
export function gorevEkle(kayit, t, ad, n = 1) {
  const L = gorevBak(kayit, t), G = kayit.gorev, bitti = []; L.forEach((g, i) => { if (g.ad !== ad || G.il[i] >= g.h) return; G.il[i] = Math.min(g.h, ad === 'tek' ? Math.max(G.il[i], n) : G.il[i] + n); if (G.il[i] >= g.h) { kayit.kese += g.odul; bitti.push(`Görev tamam: +${g.odul} alev`); } });
  if (bitti.length && !G.tam && L.every((g, i) => G.il[i] >= g.h)) { G.tam = true; kayit.seri = (kayit.seri || 0) + 1; const o = seriOdul(kayit.seri); kayit.kese += o; bitti.push(`Üç görev de tamam: +${o} alev`); } return bitti;
}
