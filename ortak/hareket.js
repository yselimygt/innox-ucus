// Innox Koşu – karakter hareketi: klipler arası yumuşak geçiş ve kliplerin üstüne binen yaylı ikincil hareket (kuyruk, kulak, baş, gövde, havada takla).
import * as THREE from 'three';
import { Poz } from './poz.js';
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), sinir = THREE.MathUtils.clamp;
/** Sönümlü yay: hedefi gecikmeyle izler, biraz aşar ve durulur. */
class Yay {
  constructor(sert, sonum) { this.k = sert; this.c = sonum; this.x = this.v = 0; }
  izle(h, dt) { for (let t = Math.min(dt, .1); t > 1e-5; t -= 1 / 90) { const a = Math.min(t, 1 / 90); this.v += ((h - this.x) * this.k - this.v * this.c) * a; this.x += this.v * a; } return this.x; }
  sifirla() { this.x = this.v = 0; }
}
const BIR_KEZ = ['Zipla', 'Carpma', 'Sevinme', 'El_Sallama'], ORTA = .8;

export class Hareket {
  constructor(kok, klipler, azalt) {
    this.azalt = azalt; this.poz = new Poz(kok); this.mix = new THREE.AnimationMixer(kok); this.klip = {}; this.w = new Map(); this.gec = .1;
    for (const c of klipler) { const a = this.klip[c.name] = this.mix.clipAction(c); if (BIR_KEZ.includes(c.name)) { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; } }
    this.mix.addEventListener('finished', e => { if (this.menude && e.action === this.simdi) this.oyna('Bekleme', .35); });
    // Takla gövdenin ortasından dönsün diye model bir dönme noktasının altına alınır.
    this.eksen = new THREE.Group(); this.eksen.position.y = ORTA; kok.position.y -= ORTA; this.eksen.add(kok);
    const al = n => kok.getObjectByName(n); this.kok = kok; this.gogus = al('gogus'); this.bas = al('bas'); this.kulak = [al('kulak_L'), al('kulak_R')]; this.kuyruk = [1, 2, 3, 4, 5, 6].map(i => al('kuyruk_' + i)).filter(Boolean); this.kol = [al('ust_kol_L'), al('ust_kol_R')];
    this.kemikler = Object.values(this.poz.k).map(e => e.b); this.ham = this.kemikler.map(k => [k.quaternion.clone(), k.position.clone(), k.scale.clone()]);
    this.yan = new Yay(170, 17); this.dik = new Yay(150, 15); this.kulY = new Yay(260, 11); this.kulD = new Yay(240, 11); this.kuyY = this.kuyruk.map((_, i) => new Yay(190 - i * 18, 13 - i * 1.1)); this.kuyD = this.kuyruk.map((_, i) => new Yay(180 - i * 18, 13 - i * 1.1));
    this.bakX = new Yay(60, 13); this.bakY = new Yay(60, 13); this.sendele = 0;  this.numara = null; this.t = 0; this.bekle = 7; this.P = new THREE.Quaternion(); this.R = new THREE.Quaternion(); this.Q = new THREE.Quaternion(); this.imlec = { x: 0, y: 0 };
  }
  /** Klip değiştirir. Yarıda kesilen geçişlerde ağırlıklar toplamı hep 1 kalır, poz sıçramaz. */
  oyna(ad, gec = .12, hiz = 1) {
    const a = this.klip[ad]; if (!a) return; a.timeScale = hiz; if (this.simdi === a) return; const w = this.w.get(a) || 0;
    if (w < .02 || a.loop === THREE.LoopOnce) a.reset(); a.enabled = true; a.paused = false; a.play(); this.simdi = a; this.ad = ad; this.gec = gec; this.w.set(a, gec ? w : 1); if (!gec) for (const [b] of this.w) if (b !== a) { b.stop(); this.w.delete(b); }
    this.agirlik();
  }
  agirlik() { for (const [a, w] of this.w) a.setEffectiveWeight(w); }
  /** tur: takla (öne), burgu (kendi çevresinde), varil (yana) */
  numaraYap(tur, sure = .6) { if (!this.azalt && !this.numarasiz) this.numara = { tur, sure, t: 0, yon: Math.random() < .5 ? -1 : 1 }; }
  sifirla() { for (const y of [this.yan, this.dik, this.kulY, this.kulD, ...this.kuyY, ...this.kuyD]) y.sifirla(); this.numara = null; this.sendele = 0; this.yanH = this.perQ = 0; this.eksen.rotation.set(0, 0, 0); }
  /** Kemiği tilkinin kendi eksenlerinde (x sol, y yukarı, z ileri) döndürür. */
  dondur(k, ex, ey, ez) {
    if (!k) return; const P = this.P.identity(); for (let u = k.parent; u && u !== this.eksen; u = u.parent) P.premultiply(u.quaternion);
    const R = this.R.setFromAxisAngle(X, ex); R.premultiply(this.Q.setFromAxisAngle(Z, ez)).premultiply(this.Q.setFromAxisAngle(Y, ey));
    k.quaternion.premultiply(P).premultiply(R).premultiply(P.invert());
  }
  /** Kuyruk pervanesi: ilk boğumlar yukarı kalkar, ucu yatay döner. q ağırlık, a dönüş açısı. */
  pervane(q, a) {
    const v = this.pv ||= new THREE.Vector3(), h = this.ph ||= new THREE.Vector3(), P = this.P, R = this.R;
    this.kuyruk.forEach((k, i) => {
      P.identity(); for (let u = k.parent; u && u !== this.eksen; u = u.parent) P.premultiply(u.quaternion); const c = this.kuyruk[i + 1] || k.children.find(x => x.isBone); if (!c) return;
      v.copy(c.position).normalize().applyQuaternion(k.quaternion).applyQuaternion(P); const f = a - Math.max(0, i - 2) * .32, y = [0, .05, .3, 1, 1, 1][i]; h.set(Math.sin(f) * y, [.8, 1, .95, .3, .08, 0][i], Math.cos(f) * y - [.6, .12, 0, 0, 0, 0][i]).normalize();
      R.setFromUnitVectors(v, h); if (q < 1) R.slerp(this.Q.identity(), 1 - q); k.quaternion.premultiply(P).premultiply(R).premultiply(P.invert()); k.scale.setScalar(1 + (i ? 0 : .42) * q);
    });
  }
  /** g: { yan, dik, hiz (0-1), viraj, yer, kos, menu } */
  guncelle(dt, g) {
    this.menude = g.menu; this.t += dt; const t = this.t;
    if (this.simdi && dt) { const o = this.w.get(this.simdi), y = this.gec ? Math.min(1, o + dt / this.gec) : 1; if (o < 1) { const k = (1 - y) / (1 - o); for (const [a, w] of this.w) if (a !== this.simdi) { if (w * k < .004) { a.stop(); this.w.delete(a); } else this.w.set(a, w * k); } this.w.set(this.simdi, y); this.agirlik(); } }
    this.kemikler.forEach((k, i) => { const h = this.ham[i]; k.quaternion.copy(h[0]); k.position.copy(h[1]); k.scale.copy(h[2]); }); this.mix.update(dt); this.kemikler.forEach((k, i) => { const h = this.ham[i]; h[0].copy(k.quaternion); h[1].copy(k.position); h[2].copy(k.scale); });
    // havadaki numara
    const N = this.numara, E = this.eksen; if (N) { N.t += dt * (g.per || (g.yer && N.t > .08) ? 4 : 1); const u = Math.min(1, N.t / N.sure), a = Math.PI * 2 * (u < .5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2); E.rotation.set(N.tur === 'takla' ? a : 0, N.tur === 'burgu' ? a * N.yon : 0, N.tur === 'varil' ? a * N.yon : 0); if (u === 1) { this.numara = null; E.rotation.set(0, 0, 0); } }
    g.takla = N && N.tur === 'takla'; g.yanN = this.azalt ? 0 : sinir((this.yanH = (this.yanH || 0) + (g.yan - (this.yanH || 0)) * (1 - Math.exp(-dt * 22))) / 13, -1, 1); g.sevinc = this.ad === 'Sevinme'; this.poz.guncelle(dt, g); this.perA = (this.perA || 0) + dt * 27; this.perQ = (this.perQ || 0) + ((g.per ? 1 : 0) - (this.perQ || 0)) * (1 - Math.exp(-dt * (g.per ? 11 : 8))); if (this.perQ < .01) this.perQ = 0;
    if (this.azalt || !dt) { if (this.perQ) this.pervane(this.perQ, this.perA); return; }
    const s = sinir(g.yan, -14, 14), v = sinir(g.dik, -16, 14), yan = this.yan.izle(s, dt), dik = this.dik.izle(v, dt);
    // gövde ve baş: önce gidilen yöne bakar, sonra gövde yetişir
    let bx = 0, by = 0; if (g.menu) { bx = this.bakX.izle(this.imlec.x * .5, dt); by = this.bakY.izle(this.imlec.y * .24, dt); } else { this.bakX.izle(0, dt); this.bakY.izle(0, dt); }
    this.sendele = Math.max(0, this.sendele - dt * 1.5); const sn = this.sendele, sal = Math.sin(sn * 19) * sn;
    this.dondur(this.gogus, -dik * .008 + sn * .3, yan * .02 + g.viraj * .5, -yan * .012 + sal * .28);
    this.dondur(this.bas, by + dik * .011 - sn * .2, bx + s * .026 + g.viraj * .9, -yan * .01 - sal * .3);
    const ky = this.kulY.izle(s, dt), kd = this.kulD.izle(v, dt); this.kulak.forEach((k, i) => this.dondur(k, -(g.kos ? .1 + g.hiz * .22 : 0) - kd * .026 + (g.kos && g.yer ? Math.sin(t * 19 + i * .8) * .05 : 0), 0, ky * .022));
    // kuyruk: her boğum bir öncekini gecikmeyle izler, kamçı gibi savrulur
    let hy = s, hd = v; this.kuyruk.forEach((k, i) => { const a = this.kuyY[i].izle(hy, dt), b = this.kuyD[i].izle(hd, dt); hy = a * 1.12; hd = b * 1.1; const d = g.kos ? Math.sin(t * 9 - i * .75) * (.03 + i * .008) : Math.sin(t * 1.9 - i * .6) * .025; this.dondur(k, -b * .012, a * .02 + d - g.viraj * .5, 0); }); if (this.perQ) this.pervane(this.perQ, this.perA);
    if (sn) { const k = Math.min(1, sn * 2.2); this.dondur(this.kol[0], 0, 0, k * (1.1 + sal * .8)); this.dondur(this.kol[1], 0, 0, -k * (1.1 - sal * .8)); }
    if (g.menu && !g.vitrin && this.ad === 'Bekleme' && (this.bekle -= dt) < 0) { this.bekle = 8 + Math.random() * 7; const r = Math.random(); if (r < .32) this.oyna('El_Sallama', .35); else if (r < .5) this.oyna('Sevinme', .35); else if (r < .77) this.poz.gosteri('isin', 2.4); else this.poz.gosteri('gerin', 3); }
  }
}
