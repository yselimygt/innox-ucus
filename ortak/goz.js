// Innox Koşu – Tilki Gözü modunun patileri: kameraya bağlı iki kol, dört ayak koşusu, halat tutamağı ve başın üstünde dönen kuyruk ucu.
import * as THREE from 'three';
import { boya, birles, kutu, silindir } from './yapi.js';
const TURUNCU = '#e9651a', KAHVE = '#4a2617', PATI = '#f08a3c', { sin, cos, max, min, PI } = Math, top = (r, k, x, y, z, a = 1, b = 1, c = 1) => boya(new THREE.SphereGeometry(r, 14, 10).scale(a, b, c), k).translate(x, y, z);
// Bilek başlangıç noktasıdır; pençe -z yönünde, ön kol +z yönünde uzanır.
/** Kol boyunca renk geçişi: bilekte koyu tüy, dirseğe doğru turuncu. */
function gecisli(g, bas, son) {
  const A = boya(g.clone(), KAHVE).attributes.color.array.slice(0, 3); boya(g, TURUNCU); const p = g.attributes.position, c = g.attributes.color.array;
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)), z = p.getZ(i) + .02 * Math.abs(sin(a * 4.5)) + .008 * sin(a * 3 + 1), u = min(1, max(0, (z - bas) / (son - bas))), k = u * u * (3 - 2 * u); for (let j = 0; j < 3; j++) c[i * 4 + j] = A[j] + (c[i * 4 + j] - A[j]) * k; } return g;
}
function kolGeo(s) {
  const kesit = [[.040, 0], [.044, .05], [.049, .09], [.052, .12], [.055, .15], [.061, .22], [.068, .34], [.070, .48], [.066, .64], [.062, .8]].map(([r, z]) => new THREE.Vector2(r, z));
  const p = [gecisli(new THREE.LatheGeometry(kesit, 28).rotateX(PI / 2), .095, .15), top(.046, KAHVE, 0, 0, .01, 1, .95, 1.3), top(.062, KAHVE, 0, .002, -.045, 1.06, .74, 1.08)];
  p.push(top(.022, KAHVE, -s * .062, -.012, -.045, 1.2, .9, 1.25), top(.031, PATI, 0, -.036, -.05, 1.15, .5, 1)); return birles(p);
}
/** Parmaklar ayrı parçadır: koşarken gevşer, halatı kavrar, iterken açılır. */
function parmakGeo() { const p = []; for (let i = 0; i < 4; i++) { const u = i - 1.5, a = Math.abs(u); p.push(top(.0255, KAHVE, u * .041, -a * .007, -.034 + a * .014, .94, .92, 1.5), top(.0105, '#6b3a24', u * .041, .019 - a * .007, -.046 + a * .014, 1.1, .5, 1.3), top(.0115, PATI, u * .039, -.021 - a * .005, -.046 + a * .014, 1, .6, 1.2)); } return birles(p); }
function kuyrukGeo() { return birles([boya(new THREE.CylinderGeometry(.05, .075, .5, 12, 1).rotateX(-PI / 2), TURUNCU).translate(0, 0, -.25), boya(new THREE.SphereGeometry(.075, 14, 10).scale(1, 1, 2.6), '#36e3b4').translate(0, 0, -.62)]); }

export class Goz {
  constructor(malzeme) {
    this.g = new THREE.Group(); this.g.visible = false; const mk = q => { const m = new THREE.Mesh(q, malzeme); m.frustumCulled = false; this.g.add(m); return m; };
    this.kol = [mk(kolGeo(1)), mk(kolGeo(-1))]; const pg = parmakGeo(); this.parmak = this.kol.map(k => { const m = new THREE.Mesh(pg, malzeme); m.frustumCulled = false; m.position.set(0, -.002, -.088); k.add(m); return m; }); this.per = mk(kuyrukGeo()); this.per.visible = false; this.perE = 0; this.sap = mk(birles([silindir('#f4f7f6', .017, .017, .62, 0, 0, 0, 10, 0, PI / 2), silindir('#ffd34d', .024, .024, .12, 0, 0, 0, 10, 0, PI / 2), kutu('#0f3d4c', .03, .4, .03, 0, .2, 0)]));
    this.el = [0, 1].map(() => new Float32Array(8)); this.hiz = [0, 1].map(() => new Float32Array(8)); this.d = new THREE.Vector3(); this.sx = this.sy = 0; this.uzan = 0; this.sapE = 0; this.ilk = true;
  }
  /** g: { faz, hiz, yan, dik, yer, kay, uc, ip, bin, sendele, en, boy (z=-.5'te yarım genişlik ve yükseklik), t, az } */
  guncelle(dt, g) {
    // Yolun ortası hep açık kalır: patiler alt köşelerde durur, kol kendi köşesinden girer.
    const { en, boy, t } = g, X = min(.34, en * .86), B = min(.7, .34 + en * .92), k = 1 - Math.exp(-dt * 14), sal = g.az ? 0 : 1; this.sx += (min(1, max(-1, g.yan / 14)) - this.sx) * k; this.sy += (min(1, max(-1, g.dik / 13)) - this.sy) * k; this.uzan = max(0, this.uzan - dt / .34); this.perE += ((g.per ? 1 : 0) - this.perE) * k; this.sapE += ((g.ip && !(g.ipH > .06 && g.ipH < .86) ? 1 : 0) - this.sapE) * (1 - Math.exp(-dt * 22));
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1, H = this.el[i], V = this.hiz[i]; let h;   // x, y, z, dirsek yana, dirsek aşağı, dirsek geri, bilek dönüşü, parmak kıvrımı
      if (g.uc) h = i ? [X * .86 + sin(t * 2.1) * .008, -boy * .66 + sin(t * 3) * .012, -.6, .16, -.2, .3, .3, -.75] : [-X * 1.05, -boy * .92, -.42, -.16, -.12, .3, .6, -.3];   // sağ yumruk önde, sol kol geride
      else if (g.ip) { const a = sin((g.ipH || 0) * PI), n = g.ipYon || 0; h = [s * (X * .62 + .06 * a) + n * .08 * a, boy * (.74 - .42 * a), -.52 - .06 * a, s * (.2 - .04 * a), -.13 - .1 * a, .2, 0, -1.25 + 1.5 * a]; }
      else if (g.per) h = [s * X * 1.1, -boy * .62 + sin(t * 9 + i * PI) * .018 * sal, -.54, s * .26, -.1, .22, -s * .9, .3];
      else if (g.kay && g.yer) { const u = (g.faz + .52 + (i ? .17 : -.17) * g.kayYon) * PI * 2, c = cos(u), y = max(0, sin(u - .5)); h = [s * X * .8, -boy * (.93 - .3 * y * (sal ? 1 : .4)), -.52 - .15 * c * sal, s * .12, -.17, .26, -s * .12, (.45 * c - .7 * y) * sal]; }   // ön ayaklar sırayla uzanır: basarken parmak açılır, kalkarken kıvrılır
      else if (!g.yer && !g.bin) { const v = g.dik / 12.6, y = max(0, v), d = max(0, -v); h = [s * X * (.96 + .16 * d), -boy * (.84 - .16 * y - .12 * d) + sin(t * 20 + i * 2) * .008 * d * sal, -.52 + .04 * d, s * .19, -.17, .22, -s * (.25 + .55 * d), .35 * d - .5 * y]; }
      else if (g.bin) h = [s * X * 1.02, -boy * .7 + sin(t * 12 + i) * .007 * sal, -.52, s * .2, -.15, .24, -s * .45, -1];
      else { const c = sal * cos((g.faz + (i ? 0 : .5)) * PI * 2 - .35), q = .85 + .2 * g.hiz, o = max(0, c); h = [s * X * (.98 - .1 * o), -boy * (.98 - (.2 * c) * q), -.5 - .08 * c * q, s * (.17 + .03 * c), -.16 - .03 * c, .22, -s * (.5 - .2 * c), -.35 - .45 * o]; }   // öne gelen pati alt köşeden görünür, geri giden kadrajdan çıkar
      if (g.sendele > 0) { h[1] += g.sendele * .09 * sin(g.sendele * 14 + i * 2); h[0] += s * g.sendele * .03; h[7] = .5; } if (i && this.uzan > 0) { const u = sin(this.uzan * PI); h[0] *= 1 - .22 * u; h[1] += .075 * u; h[2] -= .1 * u; h[7] = .5 - 1.6 * (1 - this.uzan); }   // kapma: açılır, kavrar
      if (this.ilk) { H.set(h); V.fill(0); } for (let q = min(dt, .1); q > 1e-5; q -= 1 / 90) { const a = min(q, 1 / 90); for (let j = 0; j < 8; j++) { V[j] += ((h[j] - H[j]) * 620 - V[j] * 38) * a; H[j] += V[j] * a; } }
      const m = this.kol[i]; m.position.set(H[0] - this.sx * .025 * sal, H[1] - this.sy * .025 * sal, H[2]); this.d.set(H[3], H[4], H[5]).add(m.position).applyMatrix4(this.g.matrixWorld); m.lookAt(this.d); m.rotateZ(H[6]); m.scale.setScalar(B); this.parmak[i].rotation.x = H[7];
    }
    this.sap.visible = this.sapE > .05; this.sap.position.set(-this.sx * .035, this.kol[1].position.y + .035 + (1 - this.sapE) * .3, -.56); this.ilk = false;
    const P = this.per; P.visible = this.perE > .05 && !g.az; if (P.visible) { P.position.set(0, boy * (1.5 - .56 * this.perE), -.5); P.rotation.set(0, 0, 0); P.rotateX(.2); P.rotateY(g.perA || 0); P.scale.setScalar(.4); }
  }
}
