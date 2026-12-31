// Innox Koşu – tramvay yolu dokuları ve önceden hesaplanan güneş gölgesi haritası.
import * as THREE from 'three';
import { SERIT } from './mantik.js';
import { isikHaritasi, yolMat, sik, tuvalDoku } from './yapi.js';
export const YOL_EN = 7.9, YOL_BOY = 8.8, PARCA_BOY = 44, GUNES = [-9, 17, 9];

const rast = t => () => { t = (t * 16807) % 2147483647; return t / 2147483647; };
/** tip: parke (gri taş, tarihi bölge), arnavut (Sille), cim (çimli hat) */
function yolCiz(tip) {
  const N = 1024, T = tuvalDoku(N, N), x = T.x, kx = N / YOL_EN, kz = N / YOL_BOY, r = rast({ parke: 11, arnavut: 23, cim: 37, park: 53 }[tip]), X = m => (m + YOL_EN / 2) * kx;
  const ton = (h, s, l, o) => `hsl(${h} ${s}% ${l + (r() - .5) * o}%)`;
  if (tip === 'cim') {
    x.fillStyle = '#6da04a'; x.fillRect(0, 0, N, N); for (let i = 0; i < 9000; i++) { x.fillStyle = ton(88 + r() * 22, 40, 44, 22); const a = r() * N, b = r() * N; x.fillRect(a, b, 2 + r() * 3, 5 + r() * 9); }
    x.globalAlpha = .1; for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#fff' : '#123'; x.fillRect(0, i * N / 8, N, N / 8); } x.globalAlpha = 1;
  } else if (tip === 'park') {        // rayı olmayan park yolu: bordür, taş levha ve şerit kuşakları
    x.fillStyle = '#b59c78'; x.fillRect(0, 0, N, N); const sat = 12, H = N / sat; for (let j = 0; j < sat; j++) for (let i = -1; i < 9; i++) { const W = N / 8, a = i * W + (j % 2) * W / 2; x.fillStyle = ton(36, 40, 74, 9); x.beginPath(); x.roundRect(a + 3, j * H + 3, W - 6, H - 6, 7); x.fill(); x.fillStyle = '#ffffff30'; x.fillRect(a + 9, j * H + 6, W - 18, 3); }
    for (const c of [-1.2, 1.2]) for (let j = 0; j < 24; j++) { x.fillStyle = j % 2 ? '#12948a' : '#d9b45a'; x.fillRect(X(c) - 7, j * N / 24 + 3, 14, N / 24 - 6); } for (const c of [-3.8, 3.8]) { x.fillStyle = '#c47c55'; x.fillRect(X(c) - 16, 0, 32, N); }
  } else {
    const [h, s, l, gen, boy] = tip === 'parke' ? [205, 5, 63, .33, .22] : [32, 20, 60, .4, .3]; x.fillStyle = tip === 'parke' ? '#73777a' : '#7d6a54'; x.fillRect(0, 0, N, N); const sat = Math.round(YOL_BOY / boy / 2) * 2, H = N / sat, W = gen * kx;
    for (let j = 0; j < sat; j++) for (let i = -1; i <= N / W + 1; i++) { const a = i * W + (j % 2) * W / 2, d = tip === 'parke' ? 0 : (r() - .5) * 6; x.fillStyle = ton(h, s, l, tip === 'parke' ? 9 : 16); x.beginPath(); x.roundRect(a + 1.5 + d, j * H + 1.5, W - 3, H - 3, tip === 'parke' ? 3 : 9); x.fill(); x.fillStyle = '#ffffff1c'; x.fillRect(a + 4 + d, j * H + 3, W - 8, 2.5); }
    for (const c of [-1.2, 1.2]) { x.fillStyle = tip === 'parke' ? '#8d9295' : '#a58a68'; x.fillRect(X(c) - 9, 0, 18, N); x.fillStyle = '#00000024'; x.fillRect(X(c) + 7, 0, 2, N); }
  }
  if (tip !== 'park') for (const l of [-1, 0, 1]) for (const y of [-.6, .6]) {                                          // beton kuşak, oluk ve parlayan ray başı
    const c = l * SERIT + y, bw = .3 * kx; x.fillStyle = tip === 'arnavut' ? '#b7a184' : '#b4b7b8'; x.fillRect(X(c) - bw / 2, 0, bw, N); x.fillStyle = '#00000016'; for (let j = 0; j < 8; j++) x.fillRect(X(c) - bw / 2, j * N / 8, bw, 3);
    x.fillStyle = '#2b3034'; x.fillRect(X(c) - 7, 0, 14, N); const s = y < 0 ? -1 : 1, g = x.createLinearGradient(X(c) - 8, 0, X(c) + 8, 0); g.addColorStop(0, '#8d979d'); g.addColorStop(.5, '#f2f6f8'); g.addColorStop(1, '#9aa4aa'); x.fillStyle = g; x.fillRect(X(c) + (s > 0 ? -2 : -7), 0, 9, N);
  }
  if (tip === 'parke') { for (const c of [-3.86, 3.86]) { x.fillStyle = '#e9ecec'; x.fillRect(X(c) - 6, 0, 12, N); } x.fillStyle = '#3a4147'; for (const l of [-1, 0, 1]) { x.fillRect(X(l * SERIT - .42), 40, .84 * kx, .16 * kz); x.fillStyle = '#8b9398'; for (let i = 0; i < 9; i++) x.fillRect(X(l * SERIT - .38 + i * .09), 43, 5, .16 * kz - 6); x.fillStyle = '#3a4147'; } }
  T.yenile(); T.x.canvas.width = 1; const d = T.doku; d.wrapT = THREE.RepeatWrapping; d.anisotropy = 8; return yolMat(d);
}
const yollar = {}; export const yolMalzeme = b => { const t = b > 3 && b < 7 ? 'park' : b < 2 || b > 6 ? 'parke' : b === 2 ? 'arnavut' : 'cim'; return yollar[t] ||= yolCiz(t); };

// ------------------------------------------------------------------ ışık haritası: 72 parçanın yukarıdan gölgesi tek küçük dokuda
const NX = 100, NZ = 110, GX = 20, NK = 9, ATLAS = new Uint8Array(NX * 8 * NZ * NK).fill(255), harita = new THREE.DataTexture(ATLAS, NX * 8, NZ * NK, THREE.RedFormat); harita.minFilter = harita.magFilter = THREE.LinearFilter; harita.unpackAlignment = 1; harita.needsUpdate = true; isikHaritasi.value = harita;
/** Katı geometrinin yükseklik alanını çıkarır, güneşe doğru ışın yürütür, temas karartması ekler. */
export function golgeCiz(no, geo) {
  const H = new Float32Array(NX * NZ), P = geo.attributes.position.array, I = geo.index.array, kx = NX / (2 * GX), kz = NZ / PARCA_BOY, tx = no % 8, tz = no >> 3;
  for (let i = 0; i < I.length; i += 3) {
    const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, y = Math.max(P[a + 1], P[b + 1], P[c + 1]); if (y < .7) continue;
    const ax = (P[a] + GX) * kx, az = (P[a + 2] + 22) * kz, bx = (P[b] + GX) * kx, bz = (P[b + 2] + 22) * kz, cx = (P[c] + GX) * kx, cz = (P[c + 2] + 22) * kz, D = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(NX - 1, Math.floor(Math.max(ax, bx, cx))), z0 = Math.max(0, Math.floor(Math.min(az, bz, cz))), z1 = Math.min(NZ - 1, Math.floor(Math.max(az, bz, cz)));
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { let h = 0; if (Math.abs(D) > .02) { const px = x + .5 - cx, pz = z + .5 - cz, u = ((bz - cz) * px + (cx - bx) * pz) / D, v = ((cz - az) * px + (ax - cx) * pz) / D; if (u < -.02 || v < -.02 || u + v > 1.02) continue; h = u * P[a + 1] + v * P[b + 1] + (1 - u - v) * P[c + 1]; } else if (x1 - x0 > 1 && z1 - z0 > 1) continue; else h = y; const o = z * NX + x; if (h > H[o]) H[o] = h; }
  }
  const yat = Math.hypot(GUNES[0], GUNES[2]), dx = GUNES[0] / yat, dz = GUNES[2] / yat, eg = GUNES[1] / yat * .4, S = new Float32Array(NX * NZ);
  for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) {
    let s = 1; const h0 = .5; for (let i = 1; i < 38; i++) { const a = x + .5 + dx * i * .4 * kx | 0, b = z + .5 + dz * i * .4 * kz | 0; if (a < 0 || a >= NX || b < 0 || b >= NZ) break; const f = (H[b * NX + a] - h0 - i * eg) / (.25 + i * .05); if (f > 0) s = Math.min(s, 1 - Math.min(1, f)); }
    const kenar = Math.min(1, (NZ - z) / 9, z / 3), g = 1 - (1 - s) * kenar; let y = 0; for (const [a, b] of KOM) { const u = x + a, v = z + b; if (u >= 0 && u < NX && v >= 0 && v < NZ && H[v * NX + u] > .8) y++; } S[z * NX + x] = g * (1 - .42 * y / KOM.length);
  }
  for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) { let t = 0, n = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const u = x + a, v = z + b; if (u < 0 || u >= NX || v < 0 || v >= NZ) continue; const k = a || b ? 1 : 2; t += S[v * NX + u] * k; n += k; } ATLAS[(tz * NZ + z) * NX * 8 + tx * NX + x] = 255 * t / n; }
  harita.needsUpdate = true;
}
const KOM = []; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (a * a + b * b <= 10 && (a || b)) KOM.push([a, b]);
/** Zemin köşelerine harita konumunu yazar. */
export function isikUv(g, no) { const P = g.attributes.position, a = new Float32Array(P.count * 2), tx = no % 8, tz = no >> 3, s = (v, n) => Math.min(1 - .6 / n, Math.max(.6 / n, v)); for (let i = 0; i < P.count; i++) { a[i * 2] = (tx + s((P.getX(i) + GX) / (2 * GX), NX)) / 8; a[i * 2 + 1] = (tz + s((P.getZ(i) + 22) / 44, NZ)) / NK; } g.setAttribute('uv1', new THREE.BufferAttribute(a, 2)); return g; }
/** Yolun z0..z1 arası (yerel); ry ile köşenin yan kollarına çevrilir. */
export function yolSerit(z0, z1, ry = 0) { const L = z1 - z0, g = new THREE.PlaneGeometry(YOL_EN, L, 1, Math.max(1, Math.round(L / 4))).rotateX(-Math.PI / 2).translate(0, 0, (z0 + z1) / 2), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setY(i, (22 - p.getZ(i)) / YOL_BOY); return g.rotateY(ry); }
export const yolBitir = (g, no) => sik(isikUv(g, no));
export const yolGeo = no => yolBitir(yolSerit(-22, 22), no);
