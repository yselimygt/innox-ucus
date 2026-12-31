// Innox Uçuş – Innox Koşu'dan alınan çizimler: alev, pervane izi, gökyüzü, kar, tüy ışığı ve model sadeleştirme.
import * as THREE from 'three';
import { C, ORTAK, DOKU, boya, birles, kutu, silindir, kure, sik } from './ortak/yapi.js';

/** Alev: ortada kıvrılan uzun bir dil, çevresinde kısa diller. Dibi sarı, ucu kızıl. */
export function alevGeo() {
  const dil = (r, y0, y1, x, z, ac, kiv) => { const P = [0, .1, .25, .42, .6, .8, 1].map(u => new THREE.Vector2(r * [0, .72, 1, .86, .54, .22, 0][Math.round([0, .1, .25, .42, .6, .8, 1].indexOf(u))], y0 + (y1 - y0) * u)), g = boya(new THREE.LatheGeometry(P, 7), '#ffffff'), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getY(i) - y0) / (y1 - y0); p.setX(i, p.getX(i) + x + x * ac * u * u + Math.sin(u * 4.2) * kiv * u); p.setZ(i, p.getZ(i) + z + z * ac * u * u); } return g; };
  const g = birles([dil(.27, -.38, .66, 0, 0, 0, .13), ...[0, 1, 2].map(i => { const a = i * 2.094 + .3; return dil(.17, -.34, .2 + i * .09, Math.cos(a) * .19, Math.sin(a) * .19, 1.1, .02); })]); g.computeVertexNormals();
  const p = g.attributes.position, c = g.attributes.color, A = [C('#ffd23f'), C('#ff8a14'), C('#f0380f')]; for (let i = 0; i < p.count; i++) { const u = Math.min(1, Math.max(0, (p.getY(i) + .38) / .98)), q = u < .45 ? A[0].clone().lerp(A[1], u / .45) : A[1].clone().lerp(A[2], (u - .45) / .55); c.setXYZ(i, Math.sqrt(q.r), Math.sqrt(q.g), Math.sqrt(q.b)); } return g;
}
/** Dönen kuyruğun bıraktığı iz: ucu turkuaz, arkaya doğru sönen üç kanat. */
export function pervaneGeo() {
  const P = [], K = [], I = [], a = C('#ff7a22'), b = C('#36e3b4'), N = 14, HL = [.25, .62, .8, 1]; for (let k = 0; k < 3; k++) for (let i = 0; i <= N; i++) { const u = i / N, f = -u * 1.75 - k * Math.PI * 2 / 3; HL.forEach((r, j) => { P.push(Math.sin(f) * r, 0, Math.cos(f) * r); const c = j > 1 ? b : a; K.push(c.r, c.g, c.b, (1 - u) ** 1.6 * (k ? .5 : .85) * (j ? 1 : 0)); if (i < N && j < 3) { const q = (k * (N + 1) + i) * 4 + j; I.push(q, q + 1, q + 4, q + 1, q + 5, q + 4); } }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 4)); g.setIndex(I); return g;
}

export const ZAMAN = [ // gökyüzü üst, alt/sis, güneş, güneş gücü, ortam, ortam gücü, zemin yansıması, gece
  ['#1f8fd6', '#cfeef2', '#ffedc4', 3.1, '#dcecff', 1.75, '#c79a6a', 0], ['#5a4fc4', '#ffb98a', '#ffc083', 2.9, '#efd6f4', 1.7, '#c47a5a', .45],
  ['#0d1246', '#4b4696', '#a9bcff', 1.25, '#9fa8ff', 1.75, '#4a3f7a', 1], ['#3a86d4', '#ffd3bd', '#ffdcb0', 2.8, '#e8e6ff', 1.7, '#c98f6a', .12],
].map(z => z.map(v => typeof v === 'string' ? C(v) : v));

export const gokMat = () => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: ORTAK.gokA, b: ORTAK.gokB, gece: ORTAK.gece, t: ORTAK.saat, doku: DOKU, bulut: { value: 0 }, g: { value: C('#fff') } },
      vertexShader: 'varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z=gl_Position.w*.99999; }',
      fragmentShader: `varying vec3 v; uniform vec3 a,b,g; uniform float t,gece,bulut; uniform sampler2D doku;
        void main(){ vec3 n=normalize(v); float h=clamp(n.y*1.9+.06,0.,1.); vec3 c=mix(b,a,pow(h,.62)); vec2 p=vec2(atan(n.x,-n.z),n.y);
          vec2 y=vec2((p.x+.34)*max(.55,1.-n.y*.5),n.y-.33); float s=length(y); c+=g*(.5*exp(-s*6.5)+.22*exp(-s*2.2))*(1.-gece*.45); 
          float disk=smoothstep(.062,.056,s); float ay=smoothstep(.06,.054,length(y-vec2(.032,.02)));
          vec2 q=n.xz/max(.09,n.y+.1); float n1=texture2D(doku,q*.045+t*.0009).a, n2=texture2D(doku,q*.13-t*.0013).a; float k=smoothstep(.56-bulut*.3,.76-bulut*.2,n1*.68+n2*.38)*smoothstep(.02,.2,n.y);
          vec2 yp=p*vec2(34.,40.), yi=floor(yp); float rs=fract(sin(dot(yi,vec2(12.98,78.23)))*43758.5); float yl=step(.86,rs)*smoothstep(.16,.02,length(fract(yp)-.5))*(.6+.4*sin(t*2.+rs*90.));
          c+=yl*gece*gece*smoothstep(.05,.3,n.y)*(1.-k); c=mix(c,mix(g*1.12,g*1.05,1.),mix(disk,disk*(1.-ay*.96),gece));
          vec3 bul=mix(mix(vec3(1.),g,.35),mix(a,b,.55),clamp(gece*1.1+(n2-.5)*1.2,0.,1.)); c=mix(c,bul,k*(.82-gece*.45));
          float d1=.085+.03*sin(p.x*3.1+.6)+.02*sin(p.x*7.3+2.)+.007*sin(p.x*19.), d2=.045+.022*sin(p.x*4.7+4.)+.014*sin(p.x*11.)+.005*sin(p.x*31.);
          c=mix(c,mix(b,a,.3),smoothstep(.003,-.003,n.y-d1)*.8); c=mix(c,mix(b,a,.46),smoothstep(.003,-.003,n.y-d2)*smoothstep(-.03,.03,n.y)*.85); c=mix(c,b,smoothstep(.05,-.02,n.y)); gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }` });
/** Kameranın çevresindeki kutuda dönen kar. */
export function karYap() {
    const YN = 520, yb = new Float32Array(YN * 12), yu = new Float32Array(YN * 8), yi = []; for (let i = 0; i < YN; i++) { const q = [Math.random() * 30, Math.random() * 15, Math.random() * 36]; for (let j = 0; j < 4; j++) { yb.set(q, (i * 4 + j) * 3); yu.set([j & 1 ? 1 : -1, j & 2 ? 1 : -1], (i * 4 + j) * 2); } yi.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3); }
    const yg = new THREE.BufferGeometry(); yg.setAttribute('position', new THREE.BufferAttribute(yb, 3)); yg.setAttribute('uv', new THREE.BufferAttribute(yu, 2)); yg.setIndex(yi);
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { kay: { value: new THREE.Vector3(0, 1, -32) }, saat: ORTAK.saat, yol: { value: 0 }, tip: { value: 0 }, guc: { value: 0 }, c1: { value: C('#fff') }, c2: { value: C('#fff') } },
      vertexShader: `uniform vec3 kay; uniform float saat,yol,tip; varying vec2 vU; varying float vR; void main(){ vU=uv; vR=fract(position.x*7.31+position.z*3.7); vec3 h=vec3(30.,15.,36.), p=position; float hiz=tip<.5?2.2:tip<1.5?17.:1.5; p.y-=saat*hiz*(.75+vR*.5); p.z+=yol; if(tip!=1.) p.xz+=vec2(sin(saat*1.3+vR*40.),cos(saat+vR*30.))*.7;
        vec3 k=cameraPosition+kay; p=mod(p-k+h*.5,h)-h*.5+k; vec4 v=viewMatrix*vec4(p,1.); vec2 b=tip<.5?vec2(.045+.04*vR):tip<1.5?vec2(.018,.42):vec2(.1,.075+.05*abs(sin(saat*3.+vR*50.))); vec2 q=uv*b; if(tip>1.5){ float a=saat*2.*(vR-.5)*3.+vR*9.; q=mat2(cos(a),sin(a),-sin(a),cos(a))*q; } v.xy+=q; gl_Position=projectionMatrix*v; }`,
      fragmentShader: `uniform float tip,guc; uniform vec3 c1,c2; varying vec2 vU; varying float vR; void main(){ float d=length(tip>1.5?vU*vec2(1.,1.+.5*vU.x):vU); float a=tip<.5?smoothstep(1.,.3,d)*.9:tip<1.5?.62*(1.-abs(vU.y)):step(d,.95); gl_FragColor=vec4(mix(c1,c2,vR),a*step(vR,guc)); if(gl_FragColor.a<.02) discard;
        #include <colorspace_fragment>
      }` });
    const m = new THREE.Mesh(yg, mat); m.frustumCulled = false; m.renderOrder = 12; return m;
}
export function kenarIsik(m, kare) {
    m.onBeforeCompile = s => { Object.assign(s.uniforms, { gokB: ORTAK.gokB }); if (kare) s.vertexShader = s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n vColor.rgb *= vColor.rgb; vColor.a = 1.;');
      s.fragmentShader = 'uniform vec3 gokB;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'float kn = 1. - max(0., dot(normalize(vNormal), normalize(vViewPosition))); outgoingLight += (gokB*.55+vec3(.16,.1,.04))*pow(kn,3.4)*.5;\n#include <opaque_fragment>'); };
    m.customProgramCacheKey = () => 'kenar' + !!kare; return m;
  }
/** Dokusuz gövde parçalarını tek çizimde toplar. */
export function sadelestir(kok) {
     const gr = new Map(); kok.traverse(o => { if (!o.isSkinnedMesh) return; const ad = o.material.name; if (/^(Agiz_|Dil_|Innox_Kapak)/.test(o.name) || ad === 'Innox_Agiz_Ici') return; if (/Goz|Turuncu|Burun/.test(ad)) gr.set(o.parent, [...(gr.get(o.parent) || []), o]); });
    for (const [ust, L] of gr) if (L.length > 1) {
      const n = L.reduce((a, o) => a + o.geometry.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), K = new Float32Array(n * 3), J = new Uint16Array(n * 4), W = new Float32Array(n * 4), I = []; let u = 0;
      for (const o of L) { const q = o.geometry.attributes, c = o.material.color, e = o.material.emissive; for (let i = 0; i < q.position.count; i++) { const k = u + i; P.set([q.position.getX(i), q.position.getY(i), q.position.getZ(i)], k * 3); N.set([q.normal.getX(i), q.normal.getY(i), q.normal.getZ(i)], k * 3); K.set([c.r + e.r * .5, c.g + e.g * .5, c.b + e.b * .5], k * 3); J.set([q.skinIndex.getX(i), q.skinIndex.getY(i), q.skinIndex.getZ(i), q.skinIndex.getW(i)], k * 4); W.set([q.skinWeight.getX(i), q.skinWeight.getY(i), q.skinWeight.getZ(i), q.skinWeight.getW(i)], k * 4); } for (const i of o.geometry.index.array) I.push(i + u); u += q.position.count; }
      const g = new THREE.BufferGeometry(); for (const [ad, a, m] of [['position', P, 3], ['normal', N, 3], ['color', K, 3], ['skinIndex', J, 4], ['skinWeight', W, 4]]) g.setAttribute(ad, new THREE.BufferAttribute(a, m)); g.setIndex(I);
      const m = new THREE.SkinnedMesh(g, kenarIsik(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: 0, side: L[0].material.side }))), o = L[0]; m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale); ust.add(m); m.bind(o.skeleton, o.bindMatrix); m.castShadow = true; m.frustumCulled = false; for (const q of L) { q.removeFromParent(); q.geometry.dispose(); }
    }
  }
/** Havada asılı duran güçler. */
const gucSekil = {
  miknatis: () => birles([boya(new THREE.TorusGeometry(.32, .13, 8, 14, Math.PI), '#e8324f').rotateZ(Math.PI), ...[-.32, .32].flatMap(x => [kutu('#e8324f', .25, .2, .25, x, .1), kutu('#ffffff', .26, .18, .26, x, .28)])]),
  ikikat: () => birles([silindir('#ffd34d', .48, .48, .12, 0, 0, 0, 16, Math.PI / 2), ...[-1, 1].flatMap(y => [kutu('#0f3d4c', .1, .34, .16, -.2, 0, 0, 0, 0, y * .75), kutu('#0f3d4c', .09, .09, .16, .06, y > 0 ? .2 : -.2), kutu('#0f3d4c', .3, .08, .16, .2, y > 0 ? .2 : -.2)]), kutu('#0f3d4c', .3, .08, .16, .2, 0), kutu('#0f3d4c', .08, .2, .16, .31, .1), kutu('#0f3d4c', .08, .2, .16, .09, -.1)]),
  yavas: () => birles([silindir('#7d5bd6', .5, .5, .14, 0, 0, 0, 20, Math.PI / 2), silindir('#fff6e6', .4, .4, .18, 0, 0, 0, 20, Math.PI / 2), kutu('#0f3d4c', .07, .28, .2, 0, .12, 0), kutu('#0f3d4c', .22, .07, .2, .09, 0, 0), ...[-.3, .3].map(x => silindir('#ffd34d', .11, .11, .16, x, .48, 0, 10, 0, x < 0 ? .6 : -.6))]),
};
const gucHazir = {}; export const gucGeo = t => gucHazir[t] ||= sik(gucSekil[t]());
export function dronGeo() {
  const p = [kure('#0f3d4c', .42, 0, 0, 0, 2), kure('#e8324f', .19, 0, .02, -.32, 2), kure('#ffffff', .07, .05, .1, -.48), kure('#ff5470', .13, 0, .1, .36), kutu('#ffd34d', .5, .06, .1, 0, -.12, .4)];
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.push(kutu('#5b8e94', .6, .07, .1, x * .4, .12, z * .3, -x * z * .6), silindir('#c3d6d4', .3, .3, .03, x * .68, .24, z * .5, 12), silindir('#0f3d4c', .05, .05, .16, x * .68, .18, z * .5, 6)); return birles(p);
}
