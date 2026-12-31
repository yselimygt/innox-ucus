// Innox Uçuş – akış, girdi, arayüz ve kayıt.
import { Ucus, BOLGE, GUC, KALKAN_ALEV, ARALIK, sutunX, gunTohum, madalya, MADALYA } from './kural.js';
import { gorevBak, gorevEkle, seriOdul } from './gorev.js';
import { OZEL, ozelGun } from './ortak/ozel.js';
import { DOLAP, acilan, giyimAyikla } from './gardirop.js';
import { gunYaz, adTemiz, meydanYaz, meydanOku, kartYazi, kartCiz, paylas, paylasir } from './kart.js';
import { Sahne } from './sahne.js';
import { sesAc, sesKis, cal, muzik, muzikBolge } from './ortak/ses.js';

const $ = i => document.getElementById(i), ANAHTAR = 'innox-ucus-1', kayit = { rekor: 0, ses: true, gun: null, oynandi: 0, enIyi: 0, kese: 0, kostum: [], giyilen: {}, ad: '', mod: 'klasik', rekorGoz: 0, gorev: null, seri: 0 };
try { Object.assign(kayit, JSON.parse(localStorage.getItem(ANAHTAR) || '{}')); } catch { /* kayıt yoksa sıfırdan başlar */ }
const sakla = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(kayit)); } catch { /* gizli pencere */ } };
kayit.enIyi = Math.max(kayit.enIyi, kayit.rekor, kayit.rekorGoz); const goz = () => kayit.mod === 'goz', rekorAd = () => goz() ? 'rekorGoz' : 'rekor'; kayit.kostum.push(...acilan(kayit.enIyi, kayit.kostum)); kayit.giyilen = giyimAyikla(kayit.giyilen, kayit.kostum);
const gunAdi = () => { const t = new Date(); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; }, bugun = () => kayit.gun?.t === gunAdi() ? kayit.gun : null;
const az = matchMedia('(prefers-reduced-motion:reduce)').matches, DOKUN = matchMedia('(pointer:coarse)').matches, MUZIK = [0, 1, 8, 4, 2, 5, 7, 6, 3], ADIM = 1 / 120;
let duyuT = 0, S, O = new Ucus(7), ekran = 'yukle', birikim = 0, son = 0, uyariT, bittiT = 0; const titre = n => navigator.vibrate?.(n);
const git = e => { ekran = e; document.body.dataset.ekran = e; };
function duyur(y, ms = 1700) { duyuT = performance.now(); const u = $('uyari'); u.textContent = y; u.classList.add('gor'); clearTimeout(uyariT); uyariT = setTimeout(() => u.classList.remove('gor'), ms); }
/** Menüde Innox engelsiz bir gökyüzünde süzülür. */
function gezinti() { const o = new Ucus(1); o.sutun = []; o.alev = []; o.guc = []; o.ilkB = 0; o.p.y = 5.4; o.p.x = 9; return o; }
function modCiz() { for (const r of document.querySelectorAll('[name=mod]')) r.checked = r.value === kayit.mod; $('rekor').textContent = kayit[rekorAd()]; }
// Özel gün: süsler o gün asılır, günün ilk biten uçuşu kostümü açar.
let ozel = null;
function ozelBak(ad = ozelGun(gunAdi())) { ozel = ad; S.ozelKur(ad); const q = ad && OZEL[ad], e = $('ozelNot'); e.hidden = !q || kayit.kostum.includes(q.kostum); if (q) e.textContent = `${q.ad}: bir uçuş yap, ${DOLAP[q.kostum].ad} senin`; }
function menu() { muzik(false); document.body.removeAttribute('data-goz'); O = gezinti(); S.temizle(); S.kamIlk = true; S.donus = .42; ozelBak(); document.body.removeAttribute('data-kapisma'); const G = bugun(); modCiz(); $('gunNot').textContent = G?.p ? `En iyin ${G.p}` : gunYaz(gunAdi()); meydanCiz(); gorevSay(); git('menu'); $('oyna').focus({ preventScroll: true }); }
/** Toplanan alevler uçuş biterken ya da bırakılırken bir kez keseye geçer. */
function kesele() { const n = O.toplanan - (O.eklenen || 0); if (n > 0) { kayit.kese += n; O.eklenen = O.toplanan; } }
// Meydan okuma: bağlantıdaki tohum aynı sütunları kurar, arkadaşın bayrağı geçtiği son sütunun arkasında durur.
let meydan = null; const meydanAl = () => { meydan = meydanOku(location.hash); if (ekran === 'menu') meydanCiz(); };
function meydanCiz() { const M = meydan; $('meydanOyna').hidden = !M; if (!M) return; $('meydanAd').textContent = `${M.ad} seni yarışa çağırıyor`; $('meydanNot').textContent = `${M.gun ? M.gun === gunAdi() ? 'Günün uçuşunda' : gunYaz(M.gun) + ' uçuşunda' : 'Aynı gökyüzünde'} ${M.p} puan topladı`; }
function hedefCiz(once = O.puan) { const M = O.meydan; $('hedef').hidden = !M; if (!M) return; const k = M.p - O.puan; $('hedef').textContent = k > 0 ? `${M.ad}: ${k} puan` : k ? `${M.ad} geride` : `${M.ad} ile berabere`; $('hedef').className = k < 0 ? 'gecti' : ''; if (once <= M.p && k < 0) { duyur(`${M.ad} geride kaldı!`, 2200); S.konfeti(O.p); cal('gorev'); titre(80); } }
function hazirla(gun, M) {
  document.activeElement?.blur?.(); const tohum = M ? M.tohum : gun ? gunTohum(gun) : Math.random() * 2 ** 32 >>> 0; if (M) gun = M.gun === gunAdi() ? M.gun : null; else if (meydan?.tohum === tohum) M = meydan; O = new Ucus(tohum); O.tohum = tohum; S.gozMod = O.goz = goz(); document.body.toggleAttribute('data-goz', O.goz); O.gun = gun || null; O.yaris = !!M && !gun; O.meydan = M ? { ...M, x: sutunX(M.s - 1) + ARALIK / 2 } : null; if (M) S.bayrakYaz(M.ad, `${M.p} puan`); S.temizle(); birikim = 0; bittiT = 0; $('uyari').classList.remove('gor'); puanYaz(); kalkanCiz(); hedefCiz(); document.body.removeAttribute('data-kapisma'); $('ipBas').textContent = DOKUN ? 'Dokun, kuyruğunla yüksel' : 'Tıkla ya da boşluğa bas'; $('ipNot').textContent = M ? `${M.ad} ${M.p} puan topladı. Bayrağını yakala.` : O.goz && !kayit.gozGor ? 'Yeşil halka doğru yükseklik demek. Soluk halka bir sonraki boşluk.' : kayit.oynandi < 3 ? `Sütunların arasından geç. ${KALKAN_ALEV} alev bir kalkan verir.` : gun ? 'Bugün herkes aynı gökyüzünde.' : 'Hazır olunca başla.';
  muzikBolge(MUZIK[O.bolge(0)], true); gucCiz(); muzik(true); git('hazir');
}
const puanYaz = () => { $('puan').textContent = O.puan; }, kalkanCiz = () => { $('kalkanlik').className = O.kalkan ? 'dolu' : ''; document.body.toggleAttribute('data-kalkan', O.kalkan); $('kalkanBar').style.transform = `scaleX(${O.dolu / KALKAN_ALEV})`; };
let geciyor = false; function gecisle(f) { if (geciyor) return; geciyor = true; $('gecis').className = 'kapa'; setTimeout(() => { try { f(); } finally { $('gecis').className = ''; geciyor = false; } }, az ? 0 : 140); }
function cirp() { if (ekran === 'hazir') { git('uc'); if (O.t === 0) duyur(O.meydan ? `${O.meydan.ad} ile yarış başladı` : O.gun ? 'Günün uçuşu' : BOLGE[O.bolge(0)]); } else if (ekran !== 'uc') return; O.bas(); }
function durdur() { if (ekran === 'uc' && !O.bitti) { git('dur'); muzik(false); $('surdur').focus({ preventScroll: true }); } }
/** Devam edince ilk dokunuşa kadar havada beklenir, oyuncu hazırlıksız düşmez. */
function surdur() { if (ekran !== 'dur') return; document.activeElement?.blur?.(); $('ipNot').textContent = 'Kaldığın yerden devam.'; muzik(true); git('hazir'); }
const yenidenUc = () => gecisle(() => O.yaris ? hazirla(null, O.meydan) : hazirla(O.gun ? gunAdi() : null));
function bitir() {
  const p = O.puan, m = madalya(p), G = O.gun, Y = O.yaris, M = O.meydan, eski = G ? (bugun()?.p ?? 0) : kayit[rekorAd()], yeni = !Y && p > eski, gecti = M && p > M.p; kayit.oynandi++; if (O.goz) kayit.gozGor = 1; gorev('ucus'); if (G) gorev('gunun'); kesele(); let acik = [];
  if (!Y) { kayit.enIyi = Math.max(kayit.enIyi, p); acik = acilan(kayit.enIyi, kayit.kostum); kayit.kostum.push(...acik); } { const k = ozel && OZEL[ozel].kostum; if (k && !kayit.kostum.includes(k)) { kayit.kostum.push(k); acik.push(k); } }   // arkadaşın gökyüzü ezberlenebildiği için rekora ve madalya kostümüne sayılmaz
  if (G) { if (G === gunAdi()) kayit.gun = { t: G, p: Math.max(p, eski), g: yeni ? O.goz : bugun()?.g || false, n: (bugun()?.n || 0) + 1 }; } else if (!Y) kayit[rekorAd()] = Math.max(p, eski); sakla();
  const s = [...MADALYA].reverse().find(q => q[0] > p); $('bittiBaslik').textContent = O.bitti === 'dron' ? 'Dron vurdu!' : O.bitti === 'yer' ? 'Yere indin!' : 'Sütuna çarptın!'; $('sonPuan').textContent = p; $('madalya').setAttribute('class', m ? m[2] : 'yok'); $('sonMadalya').textContent = m ? m[1] : `Madalyaya ${s[0] - p} puan kaldı`; $('gunEtiket').hidden = !G; if (G) $('gunEtiket').textContent = 'Günün uçuşu, ' + gunYaz(G);
  $('sonRekor').textContent = yeni ? G ? 'Bugünkü en iyin bu' : 'Yeni rekor' : `${G ? 'Bugünkü en iyin' : 'Rekorun'} ${eski}`; $('sonRekor').className = yeni ? 'yeni' : ''; $('sonRekor').hidden = Y; $('meydanSonuc').hidden = !M; if (M) $('meydanSonuc').textContent = gecti ? `${M.ad} geçildi: ${p - M.p} puan öndesin` : p < M.p ? `${M.ad} ${M.p - p} puan önde` : `${M.ad} ile berabere`; $('odulSatir').hidden = !acik.length; if (acik.length) $('odulSatir').textContent = `Yeni kostüm: ${acik.map(k => DOLAP[k].ad).join(', ')}`; $('kartAc').hidden = !p; git('bitti'); bittiT = performance.now(); if (yeni || gecti) { S.konfeti(O.p); cal('gorev'); }
}
// ------------------------------------------------------------------ güçler ve günlük görevler
const gucEl = Object.fromEntries(Object.entries(GUC).map(([k, g]) => { const e = document.createElement('div'); e.className = 'guc'; e.hidden = true; e.innerHTML = `${g.ad}<div><i></i></div>`; $('gucler').append(e); return [k, e]; }));
const dronBar = () => { const A = O.arena; if (A) $('dronBar').style.transform = `scaleX(${Math.max(0, A.can / A.top)})`; };
function gucCiz() { dronBar(); for (const k in gucEl) { const v = O.sure[k], e = gucEl[k]; if (e.hidden !== !(v > 0)) e.hidden = !(v > 0); if (v > 0) e.querySelector('i').style.transform = `scaleX(${(v / GUC[k].sure).toFixed(3)})`; } }
let gorevSira = 0;
/** Görev iletileri birbirini ezmesin diye sırayla çıkar. */
function gorev(ad, n = 1) { const L = gorevEkle(kayit, gunAdi(), ad, n); if (!L.length) return; sakla(); for (const y of L) { const bekle = Math.max(0, gorevSira - performance.now()); gorevSira = performance.now() + bekle + 1900; setTimeout(() => { if (ekran === 'uc') duyur(y, 1800); cal('gorev'); }, bekle + 350); } if (ekran !== 'uc') gorevSay(); }
function gorevSay() { const L = gorevBak(kayit, gunAdi()), n = L.filter((g, i) => kayit.gorev.il[i] >= g.h).length; $('gorevSay').textContent = `${n}/3`; }
function gorevCiz() {
  const L = gorevBak(kayit, gunAdi()), G = kayit.gorev; $('kese2').textContent = kayit.kese; $('gorevListe').replaceChildren(...L.map((g, i) => { const l = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b'), c = document.createElement('div'), k = document.createElement('i'), o = document.createElement('small'); a.textContent = g.yazi; b.textContent = `${G.il[i]} / ${g.h}`; c.className = 'cubuk'; k.style.width = G.il[i] / g.h * 100 + '%'; c.append(k); o.textContent = G.il[i] >= g.h ? `${g.odul} alev kazandın` : `Ödül ${g.odul} alev`; l.append(a, b, c, o); return l; }));
  $('seri').textContent = G.tam ? `${kayit.seri} günlük seri. Yarın üçünü de bitirirsen +${seriOdul(kayit.seri + 1)} alev.` : `Üçünü de bitirince +${seriOdul((kayit.seri || 0) + 1)} alev.${kayit.seri ? ` Serin ${kayit.seri} gün.` : ''}`;
}
// ------------------------------------------------------------------ kostümler
const ALEV_IK = '<svg class="alev" viewBox="0 0 24 30" aria-hidden="true"><use href="#alevSekil"/></svg>';
function kostumCiz() {
  $('kese').textContent = kayit.kese; $('kostumListe').innerHTML = Object.entries(DOLAP).map(([k, q]) => { const var_ = kayit.kostum.includes(k), giyik = kayit.giyilen[q.yuva] === k; return `<button data-k="${k}" aria-pressed="${giyik}" ${!var_ && (q.puan || q.gun || kayit.kese < q.fiyat) ? 'disabled' : ''}>${q.ad}<small>${giyik ? 'Giyili' : var_ ? 'Giy' : q.gun ? q.ne : q.puan ? `${q.puan} puanda açılır` : ALEV_IK + q.fiyat}</small></button>`; }).join('');
}
function kostumSec(k) {
  const q = DOLAP[k]; if (!q) return; if (!kayit.kostum.includes(k)) { if (q.puan || q.gun || kayit.kese < q.fiyat) return; kayit.kese -= q.fiyat; kayit.kostum.push(k); kayit.giyilen[q.yuva] = k; cal('guc'); } else { kayit.giyilen[q.yuva] = kayit.giyilen[q.yuva] === k ? null : k; cal('tik'); }
  S.h.numaraYap('burgu', .7); sakla(); S.giydir(kayit.giyilen); kostumCiz(); $('kostumListe').querySelector(`[data-k=${k}]`)?.focus({ preventScroll: true });
}
// ------------------------------------------------------------------ skor kartı
const ADRES = location.href.split(/[?#]/)[0].replace(/index\.html$/, ''), YEREL = /^(localhost|127\.|\[::1\]|192\.168\.|10\.)/.test(location.hostname) || !/^http/.test(location.protocol);
let kartK = null, kartBlob = null, kartUrl = '', kartNo = 0;
async function kartAc() {
  if (O.puan < 1) return; const K = kartK = { p: O.puan, s: O.gecilen, a: O.toplanan, g: O.goz, tohum: O.tohum, gun: O.gun || O.meydan?.gun || null }, no = ++kartNo; $('kartAd').value = kayit.ad; kartBlob = null; $('kartPaylas').disabled = true; $('kartPaylas').textContent = paylasir() ? 'Paylaş' : 'Kartı indir'; $('kartDurum').textContent = 'Kart hazırlanıyor'; $('kartResim').hidden = true; if (!$('kartPen').open) { $('kartPen').showModal(); $('kartPen').scrollTop = 0; }
  try { await new Promise(r => setTimeout(r, 60)); const c = await kartCiz(K, S.portre(), kayit.ad, YEREL ? '' : ADRES.replace(/^https?:\/\/|\/$/g, '')), b = await new Promise(r => c.toBlob(r, 'image/png')); if (no !== kartNo) return; if (!b) throw new Error('kart'); kartBlob = b; URL.revokeObjectURL(kartUrl); $('kartResim').src = kartUrl = URL.createObjectURL(b); $('kartResim').alt = `Skor kartı: ${K.p} puan`; $('kartResim').hidden = false; $('kartPaylas').disabled = false; $('kartDurum').textContent = 'Bağlantını açan, gökyüzünde bayrağını görür.'; }
  catch (e) { console.error(e); if (no === kartNo) $('kartDurum').textContent = 'Kart hazırlanamadı. Kapatıp yeniden dene.'; }
}
/** Puan artınca: v önceki puan. Sütunla ya da dron düşünce çağrılır. */
function puanOldu(v) { puanYaz(); hedefCiz(v); gorev('tek', O.puan); const e = $('puan'); e.classList.remove('zip'); void e.offsetWidth; e.classList.add('zip'); const m = MADALYA.find(q => q[0] > v && q[0] <= O.puan); if (m && !(O.meydan && v <= O.meydan.p && O.puan > O.meydan.p)) { duyur(`${m[1]}!`, 2000); cal('gorev'); S.konfeti(O.p); } }
function olaylar() {
  const p = O.p; for (const [ad, v] of O.olay) {
    if (ad === 'cirp') { cal('zipla'); S.cirp(p); }
    else if (ad === 'gecti') { gorev('sutun'); if (O.goz) gorev('goz'); cal('tik'); puanOldu(v); }
    else if (ad === 'bolge') { muzikBolge(MUZIK[v]); if (performance.now() - duyuT > 250) duyur(BOLGE[v]); }
    else if (ad === 'alev') { gorev('alev'); cal('alev'); if (v.ar?.durum) S.dronaAt(p); S.kap(); S.sac(5, p.x + .4, p.y + .2, '#ffb347', 5, .09, .35); kalkanCiz(); }
    else if (ad === 'guc') { cal('esya'); duyur(GUC[v].ad); S.sac(20, p.x + .3, p.y, '#ffd34d', 8, .13, .6); S.kap(); titre(30); gucCiz(); gorev('guc'); }
    else if (ad === 'kalkan') { gorev('kalkan'); cal('guc'); duyur('Kalkan hazır!'); S.sac(18, p.x, p.y, '#7fd8ff', 8, .12, .6); kalkanCiz(); }
    else if (ad === 'kir') { cal('kir'); titre(60); S.sars = .8; for (let y = -3; y <= 3; y++) S.sac(6, v ? v.x : p.x, v ? p.y + y : .4, ['#f0dfb6', '#12a594', '#e8b93a'][Math.abs(y) % 3], 9, .24, .9); kalkanCiz(); duyur('Kalkan korudu!'); }
    else if (ad === 'kapisma') { cal('kapisma'); document.body.dataset.kapisma = ''; dronBar(); duyur('Dron geldi! Kızarınca kaç', 2200); titre(60); }
    else if (ad === 'ates') cal('serit');
    else if (ad === 'vuruldu') { cal('tokez'); S.sars = .9; S.sac(16, p.x + .3, p.y, '#ff5a3a', 8, .13, .6); duyur('Bir daha vurulma!'); titre(90); }
    else if (ad === 'dronvur') { cal('dronvur'); S.dronDustu(); document.body.removeAttribute('data-kapisma'); puanOldu(v); duyur('Dron düştü! +5 puan, +15 alev', 2300); titre(120); }
    else if (ad === 'dronkacti') { cal('dronkacti'); document.body.removeAttribute('data-kapisma'); duyur('Dron kaçtı'); }
    else if (ad === 'bitti') { document.body.removeAttribute('data-kapisma'); cal('bitti'); muzik(false); titre(140); S.sars = 1; S.sac(18, p.x + .4, p.y, '#ffd34d', 8, .14, .7); }
    else if (ad === 'yer') { cal('indi'); S.sac(12, p.x, .2, '#e9dcc6', 6, .15, .5); }
  } O.olay.length = 0;
}
function kare(t) {
  requestAnimationFrame(kare); const dt = Math.min((t - son) / 1000 || 0, .1); son = t; const p = O.p;
  if (ekran === 'menu') { if (!S.vitrin) p.x += dt * 1.6; S.ciz(dt, O, 'menu'); return; }
  if (ekran !== 'uc' && !(ekran === 'bitti' && !O.yerde)) { S.ciz(dt, O, ekran); return; }
  birikim += dt; let x = p.x, y = p.y; while (birikim >= ADIM) { x = p.x; y = p.y; O.adim(ADIM); birikim -= ADIM; } olaylar(); if (ekran === 'uc') gucCiz();
  if (O.bitti && ekran === 'uc') { O.gecikme = (O.gecikme || 0) + dt; if (O.gecikme > .75) bitir(); }
  const g = { x: p.x, y: p.y }, u = birikim / ADIM; p.x = x + (g.x - x) * u; p.y = y + (g.y - y) * u; try { S.ciz(dt, O, O.bitti ? 'bitti' : ekran); } finally { p.x = g.x; p.y = g.y; }   // iki fizik adımının arası çizilir
}

// ------------------------------------------------------------------ girdi
$('tuval').addEventListener('pointerdown', e => { if (e.button) return; if (ekran === 'bitti' && performance.now() - bittiT > 700) { yenidenUc(); return; } cirp(); });
addEventListener('keydown', e => {
  if (e.code === 'Escape' || e.code === 'KeyP') { ekran === 'uc' ? durdur() : surdur(); return; } if (!['Space', 'ArrowUp', 'KeyW'].includes(e.code) || (ekran !== 'uc' && ekran !== 'hazir')) return; e.preventDefault(); if (!e.repeat) cirp();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) durdur(); }); addEventListener('blur', durdur); addEventListener('resize', () => S?.boyut()); $('tuval').addEventListener('contextmenu', e => e.preventDefault());
const tik = (i, f) => $(i).addEventListener('click', () => { sesAc(); cal('tik'); f(); });
tik('oyna', () => gecisle(() => hazirla())); tik('gunOyna', () => gecisle(() => hazirla(gunAdi()))); tik('durdur', durdur); tik('surdur', surdur); tik('birak', () => { kesele(); sakla(); gecisle(menu); }); tik('menuye', () => gecisle(menu)); tik('tekrar', () => { if (performance.now() - bittiT > 350) yenidenUc(); });
for (const r of document.querySelectorAll('[name=mod]')) r.addEventListener('change', () => { kayit.mod = r.value; sakla(); sesAc(); cal('tik'); modCiz(); S.h.numaraYap('burgu', .6); });
tik('meydanOyna', () => gecisle(() => hazirla(null, meydan))); addEventListener('hashchange', meydanAl); tik('kartAc', kartAc);
tik('gorevAc', () => { gorevCiz(); $('gorevler').showModal(); $('gorevler').scrollTop = 0; });
tik('kostumAc', () => { kostumCiz(); S.vitrin = true; $('gardirop').showModal(); $('gardirop').scrollTop = 0; }); $('gardirop').addEventListener('close', () => { S.vitrin = false; }); $('kostumListe').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { sesAc(); kostumSec(b.dataset.k); } });
document.querySelectorAll('.kapat').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));
$('kartAd').addEventListener('change', e => { const ad = adTemiz(e.target.value); if (ad === kayit.ad) return; kayit.ad = ad; sakla(); kartAc(); });
$('kartPaylas').addEventListener('click', async () => { if (!kartBlob) return; try { if (await paylas(kartBlob, kartYazi(kartK, kayit.ad, ADRES)) === 'indir') $('kartDurum').textContent = 'Kart indirildi. Dilediğin yerde paylaşabilirsin.'; } catch (e) { console.error(e); $('kartDurum').textContent = 'Paylaşılamadı. Yeniden dene.'; } });
tik('kartBag', async () => { try { await navigator.clipboard.writeText(meydanYaz(kartK, kayit.ad, ADRES)); $('kartDurum').textContent = YEREL ? 'Kopyalandı. Oyun siteye konana kadar yalnız bu bilgisayarda açılır.' : 'Bağlantı kopyalandı. Açan, bayrağınla yarışır.'; } catch { $('kartDurum').textContent = 'Kopyalanamadı. Paylaş düğmesi bağlantıyı da gönderir.'; } });
const sesYaz = () => { $('ses').setAttribute('aria-pressed', kayit.ses); sesKis(!kayit.ses); }; tik('ses', () => { kayit.ses = !kayit.ses; sesYaz(); sakla(); }); sesYaz();

try {
  S = new Sahne($('tuval'), az); await S.yukle(b => { $('yukleCubuk').style.width = Math.min(100, b / 2355732 * 100) + '%'; $('yukleYazi').textContent = b < 2355732 ? `Innox hazırlanıyor, ${(b / 1048576).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} MB` : 'Konya kuruluyor'; });
  S.giydir(kayit.giyilen); meydanAl(); S.isit(new Ucus(7)); menu(); requestAnimationFrame(kare); setTimeout(() => S.hazirla(() => O), 300);
  if (/^(localhost|127\.)/.test(location.hostname)) window.__ucus = { giydir: g => S.giydir(g), kartAc, meydanAl, ozelBak, get O() { return O; }, S, kayit, hazirla, cirp, menu, get ekran() { return ekran; } };   // yalnız yerel sınama
} catch (e) { console.error(e); $('yukleYazi').textContent = /webgl/i.test(e?.message) ? 'Bu tarayıcı 3B grafiği açamadı. Donanım hızlandırmayı açıp yeniden dene.' : 'Oyun yüklenemedi. Bağlantını kontrol edip sayfayı yenile.'; }
