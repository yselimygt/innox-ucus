// Innox Uçuş – bölümler: her bölgede ikişer kısa uçuş. Sonu vardır; bitirince, alevlerin çoğunu toplayınca ve hiç hasar almayınca birer yıldız verir.
const AD = [['İlk uçuş', 'Kubbenin gölgesi'], ['Çarşı turu', 'Tentelerin arası'], ['Ders arası', 'Kitap kuleleri'], ['Tepeye doğru', 'Gül bahçesi'], ['Taş sokaklar', 'Sille kayalıkları'], ['Bağ yolu', 'Meram rüzgârı'], ['Cam kuleler', 'Kule Site'], ['Sera uçuşu', 'Kanat sesleri'], ['Buğday denizi', 'Sisli silolar']], DRON = { 5: 6, 9: 7, 13: 8, 17: 9 };
/** b: bölge, n: sütun, z: zorluk 0-1, dron: kapışmanın önüne geldiği sütun */
export const BOLUM = AD.flatMap((L, b) => L.map((ad, k) => { const no = b * 2 + k; return { no, b, ad, n: Math.round(7 + no * .72), z: no / 17, dron: DRON[no] || 0, tohum: 4100 + no * 37 }; }));
export const ALEV_PAY = .6, YILDIZ_ODUL = 10;
export const YILDIZ = [[1, 'Bölümü bitir'], [2, `Alevlerin %${ALEV_PAY * 100}’ını topla`], [4, 'Hiç hasar alma']];
export const yildizSay = m => (m & 1) + (m >> 1 & 1) + (m >> 2 & 1), toplamYildiz = K => BOLUM.reduce((a, B) => a + yildizSay(K[B.no] || 0), 0);
export const acikMi = (K, no) => no === 0 || !!((K[no - 1] || 0) & 1);
/** Uçuşun kazandırdığı yıldızlar (bit bit) */
export const yildizlar = o => o.bitti !== 'son' ? 0 : 1 | (o.alevAl >= o.alevTop * ALEV_PAY ? 2 : 0) | (o.hasar ? 0 : 4);
