// Innox Uçuş – kostüm dolabı: hangileri alevle alınır, hangileri madalyayla açılır. Biçimler Innox Koşu ile ortaktır.
import { KOSTUM } from './ortak/kostum.js';
import { OZEL } from './ortak/ozel.js';
import { MADALYA } from './kural.js';
const ALEV = { bandana: 40, yuvarlak: 50, kasket: 70, gunes: 90, hasir: 110, atki: 130, kavuk: 170, yildizli: 200, tac: 320 }, MADALYALI = { yaka: 'bronz', innomis: 'gumus', kep: 'altin', semazen: 'cini' };
/** { ad, yuva, fiyat } ya da { ad, yuva, puan, madalya } ya da { ad, yuva, gun, ne } */
export const DOLAP = Object.fromEntries([...Object.entries(ALEV).map(([k, fiyat]) => [k, { ad: KOSTUM[k].ad, yuva: KOSTUM[k].yuva, fiyat }]), ...Object.entries(MADALYALI).map(([k, m]) => { const M = MADALYA.find(q => q[2] === m); return [k, { ad: KOSTUM[k].ad, yuva: KOSTUM[k].yuva, puan: M[0], madalya: M[1] }]; }), ...Object.entries(OZEL).map(([gun, q]) => [q.kostum, { ad: KOSTUM[q.kostum].ad, yuva: KOSTUM[q.kostum].yuva, gun, ne: q.ne }])]);
/** Bu puanla açılan, henüz alınmamış kostümler */
export const acilan = (p, var_) => Object.keys(DOLAP).filter(k => DOLAP[k].puan && p >= DOLAP[k].puan && !var_.includes(k));
/** Kayıttan gelen giyim bilgisini temizler: yalnız sahip olunan ve doğru yuvadaki kostümler kalır. */
export const giyimAyikla = (g, var_) => Object.fromEntries(['bas', 'goz', 'boyun'].map(y => [y, DOLAP[g?.[y]]?.yuva === y && var_.includes(g[y]) ? g[y] : null]));
