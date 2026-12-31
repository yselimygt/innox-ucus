// Innox Koşu – rota: yolun dönüşü, yokuşu ve 90 derecelik köşeler. Kurallar düz bir yolda işler; bu dosya yalnız dünyanın çizimini büker.
import { Vector2 } from 'three';
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, W = 2 * Math.PI;
const KIVRIM = [.17, .2, .3, .22, .42, .36, .4, .18, .24];
const bacakAt = (o, d) => { let i = Math.min(o.p.kol + 1, o.bacak.length - 1); while (i > 0 && d <= o.bacak[i].z0) i--; return o.bacak[i]; };
/** Yön: metre başına yana kayma. Köşeye yaklaşırken yol düzleşir ki dönüş tam 90 derece otursun. */
export function yon(o, d) { const B = bacakAt(o, d); return KIVRIM[B.b] * ss(Math.max(15, B.z0 + 22), Math.max(130, B.z0 + 75), d) * (1 - ss(B.K - 85, B.K - 40, d)) * (Math.sin(W * d / 176) * .8 + Math.sin(W * d / 256 + .6) * .5); }
/** Eğim: parkta ilk bacak tepeye tırmanır, ikincisi iner; Sille ve Meram inişli çıkışlıdır. */
export function egim(o, d) { const B = bacakAt(o, d), k = ss(B.z0 + 24, B.z0 + 65, d) * (1 - ss(B.K - 75, B.K - 38, d)); return k * (B.b === 4 ? B.ikinci ? -.17 : .17 : B.b === 2 ? .08 * Math.sin(W * d / 128) : B.b === 5 || B.b === 6 ? .05 * Math.sin(W * d / 150) : B.b === 3 ? .03 * Math.sin(W * d / 176) : 0); }

export const N = 58, ADIM = 4, ARKA = 8, KALAN = .55;   // eğimin kalanı kameraya düz görünür, yol böylece gerçekten yükselir
export const rotaU = { value: Array.from({ length: N }, () => new Vector2()) };
/** Oyuncunun bulunduğu yere göre, önündeki 220 metrenin yana ve yukarı kaymasını hesaplar. */
export function rotaHesapla(o, donus = 1, yokus = 1) {
  const d = o.p.d, R = rotaU.value, s = ARKA / ADIM, y0 = yon(o, d), e0 = egim(o, d) * KALAN; R[s].set(0, 0);
  for (let i = s; i < N - 1; i++) { const q = d + (i - s + .5) * ADIM; R[i + 1].set(R[i].x + (yon(o, q) - y0) * ADIM * donus, R[i].y + (egim(o, q) - e0) * ADIM * yokus); }
  for (let i = s; i > 0; i--) { const q = d + (i - s - .5) * ADIM; R[i - 1].set(R[i].x - (yon(o, q) - y0) * ADIM * donus, R[i].y - (egim(o, q) - e0) * ADIM * yokus); }
  for (let i = s; i < N; i++) R[i].y -= .0011 * ((i - s) * ADIM) ** 2;
}
/** Nesneyi bulunduğu bacağa göre yerleştirir: x yan, s yol boyu, no bacak sırası. Görünmeyecekse false döner. */
export function yerlestir(o, m, x, y, s, no, ry = 0, zorla = 0) {
  const p = o.p, f = no - p.kol; let a = 0, K = 0;
  if (f === 1) { const B = o.bacak[p.kol], q = zorla || B.yon || B.secilen; if (!q) return false; a = -q * Math.PI / 2; K = B.K; }
  else if (f === -1) { const B = o.bacak[no]; a = (B.secilen || B.yon) * Math.PI / 2; K = B.K; } else if (f) return false;
  if (!a) m.position.set(x, y, p.d - s); else { const z = K - s, c = Math.cos(a), n = Math.sin(a); m.position.set(x * c + z * n, y, p.d - K - x * n + z * c); }
  m.rotation.y = ry + a; return true;
}
export const BUK = `uniform vec2 rota[${N}];
vec3 kivrim(float wz){ float s=clamp((${ARKA}.-wz)/${ADIM}.,0.,${N - 1}.-.01); int i=int(s); vec2 k=mix(rota[i],rota[i+1],fract(s)); return (viewMatrix*vec4(k,0.,0.)).xyz; }
`;
