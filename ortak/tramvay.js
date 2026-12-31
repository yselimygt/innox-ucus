// Innox Koşu – Konya'nın iki tramvayı. Belediyenin ve üreticinin fotoğraflarındaki düzenden esinlenen sade yorum:
// gümüş gövde, siyah cam bandı, desenli paneller; mavi araç Alaaddin–Adliye, yeşil araç Üniversite hattının renginde.
import * as THREE from 'three';
import { TRAM_H, VAGON } from './mantik.js';
import { bukuk, kutu, silindir, birles, hale, sik, ORTAK, tuvalDoku } from './yapi.js';

const EN = 1.04, L = VAGON - .16, A = 1024, YAN = [768, 256], ON = [256, 384];
export const RENK = [{ ad: 'mavi', ana: '#2fb4dc', koyu: '#1587b4', acik: '#c4ecf6', cizgi: '#5cc3e2', yazi: 'ADLİYE' }, { ad: 'yeşil', ana: '#0f7d56', koyu: '#075a3d', acik: '#e6ece9', cizgi: '#9db3aa', yazi: 'ALAADDİN' }];

function desen(x, r) {                   // paneldeki geometrik örgü
  const t = document.createElement('canvas'), n = 28; t.width = n * 2; t.height = Math.round(n * 1.732); const c = t.getContext('2d'); c.fillStyle = r.acik; c.fillRect(0, 0, 99, 99); c.strokeStyle = r.cizgi; c.lineWidth = 2.6; c.lineCap = 'round';
  for (const [ox, oy] of [[0, 0], [n, t.height / 2], [n * 2, 0], [0, t.height], [n * 2, t.height]]) for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, px = ox + Math.cos(a) * 11, py = oy + Math.sin(a) * 11; c.beginPath(); c.moveTo(ox, oy); c.lineTo(px, py); c.lineTo(px + Math.cos(a + 1.05) * 7, py + Math.sin(a + 1.05) * 7); c.stroke(); }
  return x.createPattern(t, 'repeat');
}
function yanCiz(x, r, uc, isik) {        // birim metre; (0,0) sol üst, x araç boyunca, y aşağı
  const w = VAGON, h = TRAM_H; x.save(); x.scale(YAN[0] / w, YAN[1] / h); const kap = uc ? [[2.35, 1.3], [7.3, 1.5]] : [[1.2, 1.3], [5, 1.3], [8.6, 1.3]], b0 = uc ? 1.9 : .25;
  if (!isik) {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#dfe4e7'); g.addColorStop(.35, '#c7cdd2'); g.addColorStop(.8, '#a9b1b7'); g.addColorStop(1, '#6f787f'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = r.ana; x.fillRect(uc ? 2.2 : 0, .14, w, .4); x.fillStyle = '#fff'; x.beginPath(); if (uc) { x.moveTo(1.25, .5); x.quadraticCurveTo(3, .1, 6.5, .34); x.lineTo(6.5, .5); x.quadraticCurveTo(3, .34, 1.25, .5); } else x.rect(0, .34, w, .1); x.fill();
    const D = desen(x, r); x.fillStyle = D; x.save(); x.scale(.0145, .0145); const k = 1 / .0145;
    x.fillRect(b0 * k, 1.72 * k, (w - b0) * k, .56 * k); if (uc) { x.beginPath(); x.moveTo(.85 * k, 2.42 * k); x.quadraticCurveTo(1.55 * k, 2 * k, 1.5 * k, .55 * k); x.lineTo(2.3 * k, .4 * k); x.lineTo(2.3 * k, 2.42 * k); x.fill(); } x.restore();
    if (uc) { x.strokeStyle = r.ana; x.lineWidth = .17; x.beginPath(); x.moveTo(.75, 2.45); x.quadraticCurveTo(1.45, 2, 1.38, .3); x.stroke(); x.fillStyle = '#0c1216'; x.beginPath(); x.moveTo(.42, 1.62); x.lineTo(.72, .5); x.lineTo(1.22, .5); x.quadraticCurveTo(1.25, 1.2, 1.02, 1.62); x.fill(); x.fillStyle = r.ana; x.fillRect(0, 2.36, 1.3, .1); }
    x.fillStyle = '#0b1013'; x.fillRect(b0, .58, w - b0, 1.16); const y = x.createLinearGradient(0, .6, 0, 1.75); y.addColorStop(0, '#41606f'); y.addColorStop(.45, '#1f323c'); y.addColorStop(1, '#16242c'); x.fillStyle = y;
    for (let i = b0 + .1; i < w - .5; i += 1.32) x.fillRect(i, .68, 1.2, .96); x.fillStyle = '#ffffff2e'; for (let i = b0 + .4; i < w - 1; i += 1.32) { x.beginPath(); x.moveTo(i + .3, .68); x.lineTo(i + .62, .68); x.lineTo(i + .2, 1.64); x.lineTo(i - .12, 1.64); x.fill(); }
    for (const [d, e] of kap) { x.fillStyle = '#0a0e10'; x.fillRect(d, .52, e, 1.94); x.fillStyle = y; for (const o of [.07, e / 2 + .04]) x.fillRect(d + o, .64, e / 2 - .11, 1.6); x.fillStyle = '#ffb52e'; x.fillRect(d + e / 2 - .05, 1.5, .03, .12); }
    x.fillStyle = '#474f55'; x.fillRect(0, 2.56, w, .34); x.fillStyle = r.koyu; x.fillRect(0, 2.5, w, .06); x.fillStyle = '#23292d'; for (const t of uc ? [3.9, 9.3] : [3.6, 7.6]) x.fillRect(t, 2.6, 1.4, .3); x.fillStyle = '#272d31'; x.fillRect(w - .16, 0, .16, h);
  } else { x.fillStyle = '#ffd89a'; for (let i = b0 + .1; i < w - .5; i += 1.32) x.fillRect(i, .68, 1.2, .96); for (const [d, e] of kap) x.fillRect(d + .07, .64, e - .14, 1.6); } x.restore();
}
function onCiz(x, r, isik) {
  const [w, h] = ON; x.save(); x.scale(w / 2.08, h / 2.6);
  const kose = (a, b, c, d, k) => { x.beginPath(); x.roundRect(a, b, c, d, k); x.fill(); };
  if (!isik) {
    const g = x.createLinearGradient(0, 0, 0, 2.6); g.addColorStop(0, '#d5dade'); g.addColorStop(.7, '#b9c1c6'); g.addColorStop(1, '#8b949a'); x.fillStyle = g; x.fillRect(0, 0, 2.08, 2.6);
    x.fillStyle = r.ana; x.fillRect(0, 0, 2.08, .3); x.fillStyle = desen(x, r); x.save(); x.scale(.0145, .0145); x.fillRect(12, 3, 120, 15); x.fillRect(14, 113, 116, 9); x.restore();
    x.fillStyle = '#080c0e'; kose(.13, .28, 1.82, 1.36, [.16, .16, .3, .3]); const c = x.createLinearGradient(0, .6, 0, 1.6); c.addColorStop(0, '#6f97a8'); c.addColorStop(.4, '#2e4753'); c.addColorStop(1, '#101a20'); x.fillStyle = c; kose(.23, .62, 1.62, .94, .14);
    x.fillStyle = '#ffffff38'; x.beginPath(); x.moveTo(1.2, .62); x.lineTo(1.56, .62); x.lineTo(1.1, 1.56); x.lineTo(.74, 1.56); x.fill(); x.strokeStyle = '#05080a'; x.lineWidth = .035; x.beginPath(); x.moveTo(1.04, 1.58); x.lineTo(1.4, .95); x.stroke();
    x.fillStyle = r.ana; x.beginPath(); x.moveTo(0, 1.5); x.quadraticCurveTo(.2, 1.72, 1.04, 1.74); x.quadraticCurveTo(1.88, 1.72, 2.08, 1.5); x.lineTo(2.08, 1.8); x.quadraticCurveTo(1.04, 2, 0, 1.8); x.fill();
    x.fillStyle = '#20282d'; for (const s of [0, 1]) { x.save(); if (s) { x.translate(2.08, 0); x.scale(-1, 1); } x.beginPath(); x.moveTo(.08, 1.74); x.lineTo(.62, 1.92); x.lineTo(.56, 2.06); x.lineTo(.08, 1.96); x.fill(); x.restore(); }
    x.fillStyle = '#e9edf0'; kose(.5, 2.12, 1.08, .2, .08); x.fillStyle = '#5d676e'; x.fillRect(0, 2.42, 2.08, .18);
  }
  x.fillStyle = '#39ff9a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(1.04, .47); x.scale(.01, .01); x.font = '800 24px "Baloo 2","Trebuchet MS",sans-serif'; x.fillText(r.yazi, 0, 1, 130); x.restore();
  x.fillStyle = '#fff7dc'; for (const c of [.32, 1.76]) { x.beginPath(); x.arc(c, 1.9, .07, 0, 7); x.fill(); } x.restore();
}
const tuval = [0, 1].map(() => tuvalDoku(A, A)), doku = tuval.map(t => { t.doku.anisotropy = 4; return t.doku; });
export function tramCiz() {
  tuval.forEach((t, isik) => { const x = t.x; x.fillStyle = isik ? '#000' : '#fff'; x.fillRect(0, 0, A, A); RENK.forEach((r, i) => { x.save(); x.beginPath(); x.rect(0, i * 512, YAN[0], 256); x.clip(); x.translate(0, i * 512); yanCiz(x, r, true, isik); x.restore(); x.save(); x.beginPath(); x.rect(0, i * 512 + 256, YAN[0], 256); x.clip(); x.translate(0, i * 512 + 256); yanCiz(x, r, false, isik); x.restore(); x.save(); x.translate(YAN[0], i * 512); x.beginPath(); x.rect(0, 0, ...ON); x.clip(); onCiz(x, r, isik); x.restore(); }); t.yenile(); });
}
export const TRAM_MAT = bukuk(new THREE.MeshLambertMaterial({ map: doku[0], vertexColors: true, emissive: '#fff', emissiveMap: doku[1], emissiveIntensity: .25 }), s => {
  s.fragmentShader = 'uniform vec3 gokA,gokB;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `float kn = 1. - abs(dot(normalize(vNormal), normalize(vViewPosition))); outgoingLight = mix(outgoingLight, mix(gokB, gokA, .3), pow(kn,5.)*.3);
    #include <opaque_fragment>`);
}); TRAM_MAT.customProgramCacheKey = () => 'tram';

/** tip: tek (iki ucu kabin), on (yakın ucu kabin), orta. */
export function tramGeo(renk, tip) {
  const H = TRAM_H, z = L / 2, n = tip === 'orta' ? 0 : 1, f = tip === 'tek' ? 1 : 0, b = .13;
  const uc = (k, s) => k ? [[s * (z - .1), .34], [s * z, .62], [s * z, 1.02], [s * (z - .12), 1.36], [s * (z - .62), 2.62], [s * (z - .95), H - .02]] : [[s * z, .34], [s * z, H - .02]];
  const s = new THREE.Shape([...uc(n, 1), ...uc(f, -1).reverse()].map(q => new THREE.Vector2(q[0], q[1])));
  // Pahlı gövde: şekil (z, y) düzleminde, kalınlık x yönünde
  const g = new THREE.ExtrudeGeometry(s, { depth: 2 * (EN - b), bevelEnabled: true, bevelSize: b * .8, bevelThickness: b, bevelOffset: -b * .8, bevelSegments: 2 }).translate(0, 0, -(EN - b)).rotateY(-Math.PI / 2); g.computeVertexNormals();
  const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, ofs = renk * 512, yz = (px, py) => [px / A, 1 - py / A];
  for (let i = 0; i < P.count; i += 3) {
    const nx = (N.getX(i) + N.getX(i + 1) + N.getX(i + 2)) / 3, nz = (N.getZ(i) + N.getZ(i + 1) + N.getZ(i + 2)) / 3, oz = (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3, yan = Math.abs(nx) > .55, on = !yan && Math.abs(nz) > .3 && (nz > 0 ? n : f);
    for (let j = i; j < i + 3; j++) {
      const x = P.getX(j), y = P.getY(j), zz = P.getZ(j); let u = [980, 500];                                  // beyaz köşe: çatı ve alt
      if (yan) { let m = z - zz; if (tip === 'tek' && oz < 0) m = z + zz; u = [Math.min(m / L * YAN[0], YAN[0] - 2), ofs + (n ? 0 : 256) + Math.min(254, Math.max(1, (1 - y / H) * 256))]; }
      else if (on) u = [YAN[0] + 2 + (x * Math.sign(nz) + EN) / 2.08 * 252, ofs + Math.max(1, (H - y) / 2.6 * 382)]; U.setXY(j, ...yz(...u));
    }
  }
  const c = new Uint8Array(P.count * 4); for (let i = 0; i < P.count; i++) { const beyaz = U.getX(i) > .955 && Math.abs(U.getY(i) - (1 - 500 / A)) < 1e-4, k = beyaz ? 205 : 255; c.set([k, k, k, 0], i * 4); } g.setAttribute('color', new THREE.BufferAttribute(c, 4, true)); g.setIndex([...Array(P.count).keys()]);
  const q = [kutu('#8f999f', 1.5, .1, L - 2.4, 0, H, 0), kutu('#5b656b', 1.1, .14, 1.9, 0, H + .02, -1.4), kutu('#5b656b', 1.1, .14, 1.5, 0, H + .02, 1.6), kutu('#1b2226', 1.7, .4, L - 1.2, 0, .24, 0)];
  if (n) for (const a of [-1, 1]) q.push(kutu('#20282d', .1, .34, .16, a * 1.1, 2.0, z - .62)); if (tip !== 'tek') q.push(kutu('#23292d', 1.86, 2.3, .34, 0, 1.6, -z - .06)); for (const w of [-3.3, 3.3]) for (const a of [-1, 1]) q.push(silindir('#3a444a', .27, .27, .1, a * .82, .28, w + .4, 10, 0, Math.PI / 2), silindir('#3a444a', .27, .27, .1, a * .82, .28, w - .4, 10, 0, Math.PI / 2));
  for (const m of q) { const w = m.attributes.uv; for (let i = 0; i < w.count; i++) w.setXY(i, ...yz(980, 500)); } return sik(birles([g, ...q]), 1);
}
/** Yanan farlar: üstüne gelen tramvayı uzaktan belli eder. */
export const farGeo = () => { const z = L / 2, p = [hale('#fff3c4', 5.2, 9, 0, .06, z + 4.2, -Math.PI / 2)]; for (const a of [-.72, .72]) p.push(hale('#fff0b8', 1.9, 1.9, a, 1, z + .12), hale('#ffffff', .7, .7, a, 1, z + .16)); return sik(birles(p)); };
/** Hareket eden aracın selektör yapan farları: gündüz de uzaktan seçilsin diye düz renk çizilir. */
export const ikazGeo = () => { const z = L / 2, p = []; for (const a of [-1, 1]) p.push(silindir('#fff', .27, .27, .06, a * .72, .98, z + .07, 16, Math.PI / 2)); return sik(birles(p)); };
export { ORTAK };
