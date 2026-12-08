/* GLS-Schneeketten-Chaos – Figuren und Fahrzeuge: die vier Freunde (Kleidung wie auf dem Urlaubsfoto),
   Wirt Gregor, Polizist, Notarzt, der GLS 580, Polizeiauto, Notarztwagen, Schneeketten, gemalte Porträts. */
const THREE = window.THREE;

const matCache = new Map();
export function mat(color, rough = 0.8, metal = 0, extra = {}) {
  const key = `${color}|${rough}|${metal}|${JSON.stringify(extra)}`;
  if (!matCache.has(key)) matCache.set(key, new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra }));
  return matCache.get(key);
}
const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; return o; };

/* ===================================================================================
   Personen
   =================================================================================== */
export const PERSONEN = {
  Alex: { name: 'Alex', groesse: 1.82, breite: 1, haut: 0xe8b796, jacke: 0xc4c7cc, akzent: 0x3a6db5, hose: 0x2a2f3b, schuhe: 0x3b2b1e, muetze: 0x66696f, brille: 'spiegel', bart: 'stoppel', handschuhe: 0x2b2b2b, kapuze: true, print: true },
  Dani: { name: 'Dani', groesse: 1.78, breite: 0.97, haut: 0xe9b391, jacke: 0x2b9ed8, akzent: 0xc9e83a, hose: 0x23262d, schuhe: 0x2b2b2b, haar: 0x5b3a22, locken: true, handschuhe: null },
  Matze: { name: 'Matze', groesse: 1.97, breite: 1.13, haut: 0xebbd9c, jacke: 0x16181c, akzent: 0xe8e8e8, hose: 0x1c1f26, schuhe: 0x222222, muetze: 0x131313, logo: true, bart: 'stoppel', handschuhe: 0x1a1a1a },
  Gabor: { name: 'Gabor', groesse: 1.76, breite: 1.02, haut: 0xd9a07c, jacke: 0x2c5a8c, akzent: 0x86b6dd, hose: 0x2a2a30, schuhe: 0x3a2a1e, muetze: 0x8c8f94, bart: 'schnauzer', bartFarbe: 0x5a3a24, kapuze: true, handschuhe: null },
  Gregor: { name: 'Gregor', groesse: 1.8, breite: 1.18, bauch: true, haut: 0xe2a684, jacke: 0xb3372b, akzent: 0x5a3a22, hose: 0x4b3322, schuhe: 0x3b2b1e, hut: 'tiroler', bart: 'vollbart', bartFarbe: 0x8a8580, karo: true },
  Polizist: { name: 'Polizei', groesse: 1.85, breite: 1.05, haut: 0xe6b494, jacke: 0x1d2a45, akzent: 0xd8ff3c, hose: 0x1d2a45, schuhe: 0x111111, hut: 'kappe', bart: null, warnweste: true },
  Notarzt: { name: 'Notarzt', groesse: 1.8, breite: 1, haut: 0xe8b796, jacke: 0xd42a2a, akzent: 0xf0f0f0, hose: 0x2a2a2a, schuhe: 0x222222, haar: 0x2b2b2b, bart: null, warnweste: true },
};

export function makePerson(spec) {
  const root = new THREE.Group();
  const body = new THREE.Group();          // wird für Größe skaliert
  root.add(body);
  const jacke = mat(spec.jacke, 0.85);
  const akzent = mat(spec.akzent, 0.7);
  const haut = mat(spec.haut, 0.6);
  const hose = mat(spec.hose, 0.9);
  const schuhe = mat(spec.schuhe, 0.7);
  const hand = spec.handschuhe != null ? mat(spec.handschuhe, 0.8) : haut;

  const hips = new THREE.Group(); hips.position.y = 0.92; body.add(hips);
  const beine = [];
  for (const s of [1, -1]) {
    const leg = new THREE.Group(); leg.position.set(s * 0.1, 0, 0); hips.add(leg);
    leg.add(mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.46, 10), hose, 0, -0.23, 0));
    const knie = new THREE.Group(); knie.position.y = -0.46; leg.add(knie);
    knie.add(mesh(new THREE.CylinderGeometry(0.072, 0.064, 0.42, 10), hose, 0, -0.21, 0));
    const schuh = mesh(new THREE.BoxGeometry(0.12, 0.1, 0.27), schuhe, 0, -0.42, 0.05);
    knie.add(schuh);
    beine.push({ leg, knie });
  }
  const torso = new THREE.Group(); hips.add(torso);
  const rumpf = mesh(new THREE.CylinderGeometry(0.2, 0.175, 0.6, 14), jacke, 0, 0.3, 0);
  rumpf.scale.z = 0.78;
  torso.add(rumpf);
  torso.add(mesh(new THREE.SphereGeometry(0.2, 14, 10), jacke, 0, 0.58, 0)).scale.set(1, 0.45, 0.78);
  if (spec.bauch) torso.add(mesh(new THREE.SphereGeometry(0.2, 14, 10), jacke, 0, 0.2, 0.07)).scale.set(1, 0.9, 0.85);
  if (spec.kapuze) { const k = mesh(new THREE.TorusGeometry(0.12, 0.05, 8, 14, Math.PI), jacke, 0, 0.6, -0.1); k.rotation.set(-0.3, 0, Math.PI); torso.add(k); }
  /* Reißverschluss/Streifen in der Akzentfarbe, Druck auf dem Hoodie, Logo, Warnweste, Karomuster */
  torso.add(mesh(new THREE.BoxGeometry(0.03, 0.56, 0.02), akzent, 0, 0.3, 0.155));
  if (spec.print) torso.add(mesh(new THREE.BoxGeometry(0.26, 0.16, 0.02), akzent, 0, 0.26, 0.155));
  if (spec.logo) torso.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.01, 12), akzent, 0.09, 0.45, 0.15)).rotation.x = Math.PI / 2;
  if (spec.warnweste) {
    for (const y of [0.16, 0.36]) { const b = mesh(new THREE.CylinderGeometry(0.205, 0.19, 0.05, 14), akzent, 0, y, 0); b.scale.z = 0.8; torso.add(b); }
  }
  if (spec.karo) {
    const weste = mesh(new THREE.CylinderGeometry(0.21, 0.185, 0.45, 14, 1, true), mat(spec.akzent, 0.9), 0, 0.33, 0);
    weste.scale.z = 0.8; torso.add(weste);
  }
  if (spec.jacke === PERSONEN.Dani.jacke) {
    for (const y of [0.05, 0.58]) { const b = mesh(new THREE.CylinderGeometry(0.2, 0.19, 0.04, 14), akzent, 0, y, 0); b.scale.z = 0.8; torso.add(b); }
  }
  const arme = [];
  for (const s of [1, -1]) {
    const sh = new THREE.Group(); sh.position.set(s * 0.25, 0.54, 0); torso.add(sh);
    sh.add(mesh(new THREE.SphereGeometry(0.075, 10, 8), jacke));
    sh.add(mesh(new THREE.CylinderGeometry(0.068, 0.06, 0.3, 10), jacke, 0, -0.15, 0));
    const ell = new THREE.Group(); ell.position.y = -0.3; sh.add(ell);
    ell.add(mesh(new THREE.CylinderGeometry(0.058, 0.05, 0.27, 10), jacke, 0, -0.135, 0));
    if (spec.jacke === PERSONEN.Dani.jacke) ell.add(mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.04, 10), akzent, 0, -0.25, 0));
    const h = mesh(new THREE.SphereGeometry(0.052, 10, 8), hand, 0, -0.3, 0);
    ell.add(h);
    arme.push({ sh, ell, hand: h });
  }
  /* Kopf */
  const kopf = new THREE.Group(); kopf.position.y = 0.72; torso.add(kopf);
  kopf.add(mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.1, 10), haut, 0, -0.07, 0));
  const schaedel = mesh(new THREE.SphereGeometry(0.122, 20, 16), haut, 0, 0.06, 0);
  schaedel.scale.set(0.93, 1.08, 1);
  kopf.add(schaedel);
  const dunkel = mat(0x1a1a1a, 0.4);
  for (const s of [1, -1]) {
    kopf.add(mesh(new THREE.SphereGeometry(0.016, 8, 6), dunkel, s * 0.042, 0.08, 0.108));
    kopf.add(mesh(new THREE.SphereGeometry(0.03, 8, 6), haut, s * 0.115, 0.06, 0));
    const braue = mesh(new THREE.BoxGeometry(0.04, 0.008, 0.01), mat(spec.haar || spec.bartFarbe || 0x4a3220), s * 0.043, 0.112, 0.112);
    braue.rotation.z = s * -0.12;
    kopf.add(braue);
  }
  kopf.add(mesh(new THREE.SphereGeometry(0.024, 8, 6), mat(spec.haut, 0.6, 0, { emissive: 0x401010, emissiveIntensity: 0.15 }), 0, 0.045, 0.122));
  const mund = mesh(new THREE.TorusGeometry(0.034, 0.008, 6, 12, Math.PI), mat(0x7a2b2b, 0.6), 0, 0.012, 0.106);
  mund.rotation.z = Math.PI;
  kopf.add(mund);
  if (spec.muetze != null) {
    const m = mat(spec.muetze, 0.95);
    kopf.add(mesh(new THREE.SphereGeometry(0.13, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0.09, 0)).scale.set(0.97, 1.25, 1.04);
    kopf.add(mesh(new THREE.CylinderGeometry(0.133, 0.133, 0.06, 18), m, 0, 0.1, 0)).scale.z = 1.06;
    if (spec.logo) kopf.add(mesh(new THREE.BoxGeometry(0.05, 0.025, 0.01), mat(0xf0f0f0), 0, 0.1, 0.14));
  }
  if (spec.haar != null) {
    const hm = mat(spec.haar, 0.9);
    kopf.add(mesh(new THREE.SphereGeometry(0.132, 16, 10, 0, Math.PI * 2, 0, Math.PI / 1.9), hm, 0, 0.08, -0.008)).scale.set(1.0, 1.05, 1.05);
    if (spec.locken) {
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        kopf.add(mesh(new THREE.SphereGeometry(0.045, 8, 6), hm, Math.cos(a) * 0.1, 0.17 + Math.sin(i * 2.3) * 0.02, Math.sin(a) * 0.1 - 0.01));
      }
      for (const s of [1, -1]) kopf.add(mesh(new THREE.SphereGeometry(0.05, 8, 6), hm, s * 0.11, 0.1, -0.03));
    }
  }
  if (spec.hut === 'tiroler') {
    const hm = mat(0x2f4a2a, 0.9);
    kopf.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 20), hm, 0, 0.16, 0));
    kopf.add(mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.14, 16), hm, 0, 0.23, 0));
    kopf.add(mesh(new THREE.CylinderGeometry(0.122, 0.122, 0.025, 16), mat(0x8b5a2b), 0, 0.18, 0));
    const feder = mesh(new THREE.ConeGeometry(0.015, 0.16, 6), mat(0xf2f2f2), 0.1, 0.27, -0.03);
    feder.rotation.z = -0.5; kopf.add(feder);
  }
  if (spec.hut === 'kappe') {
    const km = mat(0x1d2a45, 0.7);
    kopf.add(mesh(new THREE.CylinderGeometry(0.135, 0.125, 0.1, 18), km, 0, 0.16, 0));
    kopf.add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 18), km, 0, 0.21, 0.01));
    const schirm = mesh(new THREE.BoxGeometry(0.2, 0.012, 0.09), mat(0x111111, 0.3), 0, 0.12, 0.14); schirm.rotation.x = 0.2; kopf.add(schirm);
    kopf.add(mesh(new THREE.BoxGeometry(0.05, 0.035, 0.01), mat(0xd4af37, 0.3, 0.8), 0, 0.17, 0.135));
  }
  if (spec.brille === 'spiegel') {
    const glas = mat(0xff3d6e, 0.12, 0.9, { emissive: 0x5a0018, emissiveIntensity: 0.4 });
    for (const s of [1, -1]) {
      const g = mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.012, 16), glas, s * 0.045, 0.082, 0.118);
      g.rotation.x = Math.PI / 2; kopf.add(g);
      const r = mesh(new THREE.TorusGeometry(0.037, 0.005, 6, 16), dunkel, s * 0.045, 0.082, 0.122); kopf.add(r);
      const bügel = mesh(new THREE.BoxGeometry(0.006, 0.006, 0.12), dunkel, s * 0.09, 0.085, 0.06); kopf.add(bügel);
    }
    kopf.add(mesh(new THREE.BoxGeometry(0.022, 0.006, 0.006), dunkel, 0, 0.09, 0.124));
  }
  if (spec.bart === 'stoppel') {
    const st = mesh(new THREE.SphereGeometry(0.124, 16, 10, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.35), mat(0x6b4a35, 1, 0, { transparent: true, opacity: 0.35 }), 0, 0.06, 0.004);
    st.scale.set(0.94, 1.08, 1.01); kopf.add(st);
  }
  if (spec.bart === 'schnauzer') {
    for (const s of [1, -1]) {
      const b = mesh(new THREE.SphereGeometry(0.03, 10, 6), mat(spec.bartFarbe, 0.9), s * 0.024, 0.028, 0.117);
      b.scale.set(1.3, 0.55, 0.6); b.rotation.z = s * 0.25; kopf.add(b);
    }
  }
  if (spec.bart === 'vollbart') {
    const b = mesh(new THREE.SphereGeometry(0.11, 14, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), mat(spec.bartFarbe, 0.95), 0, 0.05, 0.02);
    b.scale.set(1.0, 1.1, 1.05); kopf.add(b);
  }
  /* Verbände (für Dani) */
  const verband = {
    hand: mesh(new THREE.SphereGeometry(0.068, 10, 8), mat(0xf7f7f2, 0.9), 0, -0.29, 0),
    kopf: mesh(new THREE.TorusGeometry(0.125, 0.025, 8, 20), mat(0xf7f7f2, 0.9), 0, 0.12, 0),
    arm: mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.2, 10), mat(0xf7f7f2, 0.9), 0, -0.13, 0),
    nase: mesh(new THREE.BoxGeometry(0.05, 0.02, 0.01), mat(0xe8c9a6, 0.9), 0, 0.05, 0.14),
  };
  verband.kopf.rotation.x = Math.PI / 2 + 0.15;
  arme[1].ell.add(verband.hand);
  kopf.add(verband.kopf);
  arme[0].ell.add(verband.arm);
  kopf.add(verband.nase);
  Object.values(verband).forEach((v) => { v.visible = false; });

  const sx = spec.groesse / 1.8;
  body.scale.set(sx * spec.breite, sx, sx * spec.breite);

  const p = {
    root, body, hips, torso, kopf, beine, arme, spec, verband,
    pose: 'stehen', phase: Math.random() * 6, t: 0,
    blick: 0,
  };
  root.userData.person = p;
  return p;
}

/* Posen: weich überblenden */
const lerpA = (o, k, v, f) => { o[k] += (v - o[k]) * f; };
export function animiere(p, dt) {
  p.t += dt;
  const f = 1 - Math.exp(-dt * 10);
  const [L, R] = p.beine;
  const [AL, AR] = p.arme;
  let hipY = 0.92, lean = 0, twist = 0, kopfX = 0, kopfY = 0;
  const z = {
    lL: 0, kL: 0, lR: 0, kR: 0,
    aLx: 0.05, aLz: 0.12, eL: -0.15, aRx: 0.05, aRz: -0.12, eR: -0.15,
  };
  const t = p.t;
  switch (p.pose) {
    case 'gehen': {
      p.phase += dt * 7.5;
      const s = Math.sin(p.phase);
      z.lL = s * 0.55; z.lR = -s * 0.55;
      z.kL = Math.max(0, -Math.cos(p.phase)) * 0.8; z.kR = Math.max(0, Math.cos(p.phase)) * 0.8;
      z.aLx = -s * 0.5; z.aRx = s * 0.5; z.eL = -0.35; z.eR = -0.35;
      hipY = 0.92 + Math.abs(Math.cos(p.phase)) * 0.03;
      lean = 0.06;
      break;
    }
    case 'knien': {
      hipY = 0.5;
      z.lL = -1.45; z.kL = 1.45; z.lR = 0.25; z.kR = 1.75;
      lean = 0.42;
      const w = Math.sin(t * 6);
      z.aLx = -1.25 + w * 0.25; z.aRx = -1.15 - w * 0.25; z.eL = -0.5 + w * 0.2; z.eR = -0.6 - w * 0.2;
      z.aLz = 0.15; z.aRz = -0.15;
      kopfX = 0.25;
      break;
    }
    case 'kraft': { // ziehen/spannen
      hipY = 0.55;
      z.lL = -1.2; z.kL = 1.3; z.lR = 0.2; z.kR = 1.7;
      const w = Math.sin(t * 14);
      lean = 0.15 + w * 0.12;
      z.aLx = -1.4 + w * 0.3; z.aRx = -1.4 + w * 0.3; z.eL = -0.9; z.eR = -0.9;
      kopfX = 0.1;
      break;
    }
    case 'pinkeln': {
      z.aLx = -0.55; z.aRx = -0.55; z.eL = -0.9; z.eR = -0.9; z.aLz = -0.25; z.aRz = 0.25;
      twist = Math.sin(t * 1.3) * 0.25;
      hipY = 0.92 - 0.01;
      lean = -0.08;
      kopfX = Math.sin(t * 0.7) * 0.2 - 0.25;
      kopfY = Math.sin(t * 0.5) * 0.6;
      break;
    }
    case 'aua': {
      const hop = Math.abs(Math.sin(t * 9));
      hipY = 0.92 + hop * 0.12;
      z.lL = -0.6; z.kL = 1.2; z.lR = 0.1; z.kR = 0.2;
      z.aRx = -2.7 + Math.sin(t * 22) * 0.3; z.eR = -0.6; z.aRz = 0.2;
      z.aLx = -1.2; z.eL = -1.4; z.aLz = 0.6;
      lean = 0.2; kopfX = -0.3;
      break;
    }
    case 'sitzen': {
      hipY = 0.38;
      z.lL = -1.5; z.kL = 0.6; z.lR = -1.4; z.kR = 0.7;
      lean = -0.1;
      z.aLx = 0.3; z.aRx = 0.3; z.aLz = 0.5; z.aRz = -0.5;
      kopfX = Math.sin(t * 1.2) * 0.1;
      break;
    }
    case 'winken': {
      z.aRx = -2.8; z.aRz = -0.3 + Math.sin(t * 8) * 0.35; z.eR = -0.3;
      break;
    }
    case 'jubeln': {
      const hop = Math.abs(Math.sin(t * 6));
      hipY = 0.92 + hop * 0.08;
      z.aLx = -2.9; z.aRx = -2.9; z.aLz = 0.3; z.aRz = -0.3; z.eL = -0.2; z.eR = -0.2;
      break;
    }
    case 'telefon': {
      z.aRx = -0.3; z.aRz = -0.9; z.eR = -2.3;
      kopfY = 0.25; kopfX = Math.sin(t * 2) * 0.08;
      break;
    }
    case 'zeigen': {
      z.aRx = -1.5; z.aRz = 0; z.eR = -0.05;
      break;
    }
    case 'behandeln': {
      hipY = 0.62; z.lL = -1.1; z.kL = 1.3; z.lR = 0.0; z.kR = 1.4; lean = 0.35;
      const w = Math.sin(t * 5);
      z.aLx = -1.1 + w * 0.2; z.aRx = -1.2 - w * 0.2; z.eL = -0.6; z.eR = -0.6;
      break;
    }
    case 'messen': { // Laserpistole
      z.aRx = -1.5; z.eR = -0.1; z.aLx = -1.4; z.aLz = -0.5; z.eL = -0.5;
      break;
    }
    case 'sitzt-im-auto':
      hipY = 0.4; z.lL = -1.5; z.kL = 1.5; z.lR = -1.5; z.kR = 1.5; z.aLx = -1; z.aRx = -1; z.eL = -0.6; z.eR = -0.6;
      break;
    default: { // stehen, leicht atmen
      const b = Math.sin(t * 1.6 + p.phase);
      z.aLx = 0.05 + b * 0.03; z.aRx = 0.05 - b * 0.03;
      kopfY = Math.sin(t * 0.4 + p.phase) * 0.35;
    }
  }
  lerpA(p.hips.position, 'y', hipY, f);
  lerpA(p.torso.rotation, 'x', lean, f);
  lerpA(p.torso.rotation, 'y', twist, f);
  lerpA(p.kopf.rotation, 'x', kopfX, f);
  lerpA(p.kopf.rotation, 'y', kopfY, f);
  lerpA(L.leg.rotation, 'x', z.lL, f); lerpA(L.knie.rotation, 'x', z.kL, f);
  lerpA(R.leg.rotation, 'x', z.lR, f); lerpA(R.knie.rotation, 'x', z.kR, f);
  lerpA(AL.sh.rotation, 'x', z.aLx, f); lerpA(AL.sh.rotation, 'z', z.aLz, f); lerpA(AL.ell.rotation, 'x', z.eL, f);
  lerpA(AR.sh.rotation, 'x', z.aRx, f); lerpA(AR.sh.rotation, 'z', z.aRz, f); lerpA(AR.ell.rotation, 'x', z.eR, f);
}

/* ===================================================================================
   Porträts (2D) für Rollenkarten und Anrufe
   =================================================================================== */
const hex = (c) => `#${c.toString(16).padStart(6, '0')}`;
export function zeichnePortraet(canvas, spec) {
  const g = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height, s = W / 100;
  g.clearRect(0, 0, W, H);
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#9fd3ff'); bg.addColorStop(1, '#e9f5ff');
  g.fillStyle = bg; g.beginPath(); g.arc(W / 2, H / 2, W / 2, 0, Math.PI * 2); g.fill();
  g.save(); g.beginPath(); g.arc(W / 2, H / 2, W / 2, 0, Math.PI * 2); g.clip();
  /* Berge */
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, 62 * s); g.lineTo(22 * s, 40 * s); g.lineTo(40 * s, 58 * s); g.lineTo(62 * s, 34 * s); g.lineTo(100 * s, 64 * s); g.lineTo(100 * s, 100 * s); g.lineTo(0, 100 * s); g.fill();
  /* Schultern */
  g.fillStyle = hex(spec.jacke); g.beginPath(); g.ellipse(50 * s, 104 * s, 40 * s * spec.breite, 30 * s, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = hex(spec.akzent); g.fillRect(48.5 * s, 76 * s, 3 * s, 30 * s);
  if (spec.print) { g.fillRect(36 * s, 86 * s, 28 * s, 9 * s); }
  if (spec.warnweste) { g.fillRect(14 * s, 88 * s, 72 * s, 4 * s); }
  /* Hals, Kopf */
  g.fillStyle = hex(spec.haut); g.fillRect(43 * s, 64 * s, 14 * s, 14 * s);
  g.beginPath(); g.ellipse(50 * s, 50 * s, 17 * s, 21 * s, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(33 * s, 51 * s, 3.5 * s, 5 * s, 0, 0, Math.PI * 2); g.ellipse(67 * s, 51 * s, 3.5 * s, 5 * s, 0, 0, Math.PI * 2); g.fill();
  if (spec.bart === 'stoppel') { g.fillStyle = 'rgba(90,60,40,.28)'; g.beginPath(); g.ellipse(50 * s, 60 * s, 15 * s, 11 * s, 0, 0, Math.PI); g.fill(); }
  if (spec.bart === 'vollbart') { g.fillStyle = hex(spec.bartFarbe); g.beginPath(); g.ellipse(50 * s, 60 * s, 17 * s, 14 * s, 0, 0, Math.PI); g.fill(); }
  /* Augen, Mund */
  g.fillStyle = '#1b1b1b';
  if (spec.brille === 'spiegel') {
    const grd = g.createLinearGradient(0, 44 * s, 0, 54 * s); grd.addColorStop(0, '#ff7aa0'); grd.addColorStop(1, '#c2143e');
    g.fillStyle = grd;
    g.beginPath(); g.ellipse(42 * s, 48 * s, 7 * s, 6 * s, 0, 0, Math.PI * 2); g.ellipse(58 * s, 48 * s, 7 * s, 6 * s, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#111'; g.lineWidth = 1.2 * s; g.stroke(); g.beginPath(); g.moveTo(49 * s, 47 * s); g.lineTo(51 * s, 47 * s); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(38 * s, 45 * s, 4 * s, 1.5 * s); g.fillRect(54 * s, 45 * s, 4 * s, 1.5 * s);
  } else {
    g.beginPath(); g.arc(43 * s, 48 * s, 2 * s, 0, Math.PI * 2); g.arc(57 * s, 48 * s, 2 * s, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = '#7a2b2b'; g.lineWidth = 1.8 * s; g.beginPath(); g.arc(50 * s, 57 * s, 6 * s, 0.2, Math.PI - 0.2); g.stroke();
  if (spec.bart === 'schnauzer') {
    g.fillStyle = hex(spec.bartFarbe);
    g.beginPath(); g.ellipse(45 * s, 57 * s, 6 * s, 2.4 * s, 0.25, 0, Math.PI * 2); g.ellipse(55 * s, 57 * s, 6 * s, 2.4 * s, -0.25, 0, Math.PI * 2); g.fill();
  }
  /* Mütze, Haare, Hut */
  if (spec.muetze != null) {
    g.fillStyle = hex(spec.muetze);
    g.beginPath(); g.ellipse(50 * s, 38 * s, 19 * s, 17 * s, 0, Math.PI, 0); g.fill();
    g.fillRect(31 * s, 34 * s, 38 * s, 8 * s);
    if (spec.logo) { g.fillStyle = '#eee'; g.fillRect(46 * s, 36 * s, 8 * s, 4 * s); }
  }
  if (spec.haar != null) {
    g.fillStyle = hex(spec.haar);
    g.beginPath(); g.ellipse(50 * s, 36 * s, 20 * s, 14 * s, 0, Math.PI, 0); g.fill();
    if (spec.locken) for (let i = 0; i < 8; i++) { g.beginPath(); g.arc((31 + i * 5.4) * s, (34 + Math.sin(i * 2) * 3) * s, 5 * s, 0, Math.PI * 2); g.fill(); }
  }
  if (spec.hut === 'tiroler') {
    g.fillStyle = '#2f4a2a'; g.fillRect(26 * s, 30 * s, 48 * s, 4 * s); g.beginPath(); g.ellipse(50 * s, 30 * s, 14 * s, 12 * s, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#8b5a2b'; g.fillRect(36 * s, 27 * s, 28 * s, 3 * s);
    g.strokeStyle = '#fff'; g.lineWidth = 2 * s; g.beginPath(); g.moveTo(60 * s, 26 * s); g.lineTo(70 * s, 12 * s); g.stroke();
  }
  if (spec.hut === 'kappe') {
    g.fillStyle = '#1d2a45'; g.fillRect(31 * s, 26 * s, 38 * s, 12 * s); g.fillStyle = '#111'; g.fillRect(30 * s, 36 * s, 40 * s, 3 * s);
    g.fillStyle = '#d4af37'; g.fillRect(47 * s, 29 * s, 6 * s, 4 * s);
  }
  g.restore();
}

/* ===================================================================================
   Fahrzeuge
   =================================================================================== */
function profilForm(pts, boegen = []) {
  const sh = new THREE.Shape();
  sh.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) {
    if (p === 'BOGEN') { const [cx, cy, r] = boegen.shift(); sh.absarc(cx, cy, r, 0, Math.PI, false); } else sh.lineTo(p[0], p[1]);
  }
  return sh;
}
function extrudiere(shape, breite, m, bevel = 0.06) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: breite - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 18 });
  g.rotateY(-Math.PI / 2);
  g.translate((breite - bevel * 2) / 2, 0, 0);
  const o = new THREE.Mesh(g, m);
  o.castShadow = true; o.receiveShadow = true;
  return o;
}
function rad(radius, breite, felgeMat, reifenMat) {
  const pivot = new THREE.Group();   // lenkt
  const spin = new THREE.Group();    // dreht
  pivot.add(spin);
  const reifen = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, breite, 30), reifenMat);
  reifen.rotation.z = Math.PI / 2; reifen.castShadow = true;
  const flanke = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.86, radius * 0.13, 8, 30), reifenMat);
  flanke.rotation.y = Math.PI / 2;
  spin.add(reifen);
  for (const s of [1, -1]) {
    const f = flanke.clone(); f.position.x = s * breite * 0.42; spin.add(f);
    const felge = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.66, radius * 0.66, 0.03, 24), felgeMat);
    felge.rotation.z = Math.PI / 2; felge.position.x = s * (breite / 2 - 0.005); spin.add(felge);
    for (let k = 0; k < 5; k++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.02, radius * 1.2, 0.07), mat(0x2a2d31, 0.4, 0.6));
      sp.position.x = s * (breite / 2 + 0.008);
      sp.rotation.x = (k / 5) * Math.PI;
      spin.add(sp);
    }
    const nabe = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 16), mat(0x111111, 0.3, 0.6));
    nabe.rotation.z = Math.PI / 2; nabe.position.x = s * (breite / 2 + 0.015); spin.add(nabe);
  }
  return { pivot, spin, radius };
}

/* Schneekette für ein Rad: Seitenringe und Querglieder, stufenweise sichtbar */
export function makeKette(radius, breite) {
  const g = new THREE.Group();
  const km = mat(0xb8bec6, 0.28, 0.95);
  const glieder = [];
  const n = 18;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const q = new THREE.Group();
    q.rotation.x = a;
    for (const off of [-0.09, 0, 0.09]) {
      const l = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.009, 5, 8), km);
      l.position.set(off, radius + 0.012, 0);
      l.rotation.set(0, Math.PI / 2, (off * 20) % 2 ? 0.6 : -0.6);
      q.add(l);
    }
    g.add(q);
    glieder.push(q);
  }
  const ringe = [];
  for (const s of [1, -1]) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.84, 0.012, 6, 40), km);
    r.rotation.y = Math.PI / 2; r.position.x = s * (breite / 2 + 0.01);
    g.add(r); ringe.push(r);
  }
  g.visible = false;
  const api = {
    group: g,
    /* 0 = keine, 1 = übergeworfen (obere Hälfte), 2 = eingehakt, 3 = gespannt */
    stufe(n2) {
      g.visible = n2 > 0;
      glieder.forEach((q, i) => {
        const a = ((i / n) * Math.PI * 2) % (Math.PI * 2);
        q.visible = n2 >= 2 || Math.cos(a) > -0.1;
      });
      ringe.forEach((r) => { r.visible = n2 >= 2; });
      g.scale.setScalar(n2 >= 3 ? 1 : 1.03);
    },
  };
  return api;
}

export function makeGLS(env) {
  const car = new THREE.Group();
  const aufbau = new THREE.Group();   // neigt sich in Kurven
  car.add(aufbau);
  const lack = new THREE.MeshStandardMaterial({ color: 0x0d0f13, metalness: 0.75, roughness: 0.22, envMap: env || null, envMapIntensity: 1.3 });
  const glas = new THREE.MeshStandardMaterial({ color: 0x14202c, metalness: 0.9, roughness: 0.05, envMap: env || null, envMapIntensity: 1.5 });
  const chrom = new THREE.MeshStandardMaterial({ color: 0xe6e9ee, metalness: 1, roughness: 0.12, envMap: env || null });
  const plastik = mat(0x15161a, 0.7);
  const L = 5.2, B = 2.0;
  /* Unterteil mit Radläufen */
  const unten = profilForm([
    [-2.58, 0.45], [-2.63, 0.96], [-2.55, 1.13], [1.2, 1.17], [1.9, 1.14], [2.45, 1.08], [2.62, 0.98], [2.67, 0.62], [2.6, 0.36], [2.11, 0.33],
    'BOGEN', [-0.99, 0.33], 'BOGEN', [-2.4, 0.36],
  ], [[1.55, 0.42, 0.56], [-1.55, 0.42, 0.56]]);
  aufbau.add(extrudiere(unten, B, lack, 0.08));
  /* Kabine */
  const kabine = profilForm([[1.22, 1.1], [0.28, 1.76], [-1.95, 1.82], [-2.38, 1.74], [-2.55, 1.12]]);
  const kab = extrudiere(kabine, 1.76, lack, 0.07);
  aufbau.add(kab);
  /* Fenster seitlich */
  const fenster = profilForm([[1.05, 1.18], [0.24, 1.7], [-1.88, 1.75], [-2.28, 1.68], [-2.4, 1.18]]);
  for (const s of [1, -1]) {
    const fg = new THREE.ShapeGeometry(fenster);
    const f = new THREE.Mesh(fg, glas);
    f.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2;
    f.position.x = s * 0.885;
    if (s < 0) f.scale.x = -1;
    aufbau.add(f);
    for (const z of [-0.55, -1.75]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.58, 0.12), plastik); p.position.set(s * 0.892, 1.45, z); aufbau.add(p); }
    const chromLeiste = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.03, 3.5), chrom); chromLeiste.position.set(s * 0.89, 1.15, -0.65); aufbau.add(chromLeiste);
    /* Türgriffe, Trittbrett, Spiegel, Radlauf-Verkleidung */
    for (const z of [0.35, -0.9]) { const g = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.035, 0.2), chrom); g.position.set(s * 1.005, 0.98, z); aufbau.add(g); }
    const tritt = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 2.0), plastik); tritt.position.set(s * 0.98, 0.36, 0); aufbau.add(tritt);
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.12), lack); sp.position.set(s * 1.07, 1.2, 1.0); aufbau.add(sp);
    const spg = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.11, 0.1), glas); spg.position.set(s * 1.07, 1.2, 0.935); spg.rotation.y = Math.PI / 2; aufbau.add(spg);
    /* Linien der Türen */
    for (const z of [1.15, -0.35, -1.85]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.7, 0.012), plastik); l.position.set(s * 1.002, 0.78, z); aufbau.add(l); }
    /* Dachreling */
    const rel = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 2.3), chrom); rel.position.set(s * 0.68, 1.88, -0.85); aufbau.add(rel);
  }
  /* Frontscheibe und Heckscheibe */
  const fs = new THREE.Mesh(new THREE.PlaneGeometry(1.62, Math.hypot(0.94, 0.66)), glas);
  fs.position.set(0, 1.505, 0.8); fs.rotation.x = -(Math.PI / 2 - Math.atan2(0.66, 0.94));
  aufbau.add(fs);
  const hs = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.58), glas);
  hs.position.set(0, 1.43, -2.56);
  hs.rotation.set(0.27, Math.PI, 0);
  aufbau.add(hs);
  /* Kühlergrill mit Stern */
  const grill = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.4, 0.04), mat(0x0a0a0a, 0.35, 0.5));
  grill.position.set(0, 0.76, 2.75); aufbau.add(grill);
  for (let i = 0; i < 4; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.93, 0.025, 0.02), chrom); st.position.set(0, 0.62 + i * 0.09, 2.775); aufbau.add(st); }
  const stern = new THREE.Group();
  stern.add(new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.014, 8, 28), chrom));
  for (let k = 0; k < 3; k++) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.11, 0.015), chrom);
    const a = (k / 3) * Math.PI * 2;
    sp.position.set(Math.sin(a) * 0.055, Math.cos(a) * 0.055, 0); sp.rotation.z = -a;
    stern.add(sp);
  }
  stern.position.set(0, 0.78, 2.79);
  aufbau.add(stern);
  /* Scheinwerfer, Tagfahrlicht, Rückleuchten */
  const licht = new THREE.MeshStandardMaterial({ color: 0xeaf4ff, emissive: 0xdcecff, emissiveIntensity: 0.9, roughness: 0.1 });
  const rot = new THREE.MeshStandardMaterial({ color: 0x5a0000, emissive: 0xff1a1a, emissiveIntensity: 0.6, roughness: 0.2 });
  for (const s of [1, -1]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.13, 0.06), mat(0x1a1d22, 0.1, 0.8)); sw.position.set(s * 0.68, 0.9, 2.74); aufbau.add(sw);
    const drl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.03), licht); drl.position.set(s * 0.68, 0.85, 2.775); aufbau.add(drl);
    const lin = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), licht); lin.position.set(s * 0.6, 0.92, 2.765); aufbau.add(lin);
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.05), rot); r.position.set(s * 0.68, 1.02, -2.725); aufbau.add(r);
    const nebel = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.04), mat(0x222222, 0.4)); nebel.position.set(s * 0.72, 0.5, 2.75); aufbau.add(nebel);
    const auspuff = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.07, 0.04), chrom); auspuff.position.set(s * 0.55, 0.42, -2.69); aufbau.add(auspuff);
  }
  const rotLeiste = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.025, 0.03), rot); rotLeiste.position.set(0, 1.02, -2.725); aufbau.add(rotLeiste);
  /* Kennzeichen */
  const kz = document.createElement('canvas'); kz.width = 256; kz.height = 56;
  {
    const g = kz.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 56); g.fillStyle = '#1b3fa0'; g.fillRect(0, 0, 30, 56);
    g.strokeStyle = '#111'; g.lineWidth = 4; g.strokeRect(2, 2, 252, 52);
    g.fillStyle = '#111'; g.font = 'bold 38px Arial, sans-serif'; g.textBaseline = 'middle'; g.fillText('GLS · 580', 44, 30);
  }
  const kzMat = new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(kz), roughness: 0.5 });
  for (const [z, ry] of [[2.77, 0], [-2.725, Math.PI]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.115), kzMat); p.position.set(0, z > 0 ? 0.5 : 0.66, z); p.rotation.y = ry; aufbau.add(p); }
  const heckStern = stern.clone(); heckStern.position.set(0, 1.2, -2.72); heckStern.rotation.y = Math.PI; heckStern.scale.setScalar(0.7); aufbau.add(heckStern);
  /* Unterboden-Schatten */
  const uboden = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 4.6), mat(0x0a0a0a, 1)); uboden.position.y = 0.38; aufbau.add(uboden);

  /* Räder: 0 = vorne links, 1 = vorne rechts, 2 = hinten links, 3 = hinten rechts (links = +x) */
  const felge = new THREE.MeshStandardMaterial({ color: 0xc9ced4, metalness: 0.9, roughness: 0.25, envMap: env || null });
  const reifen = mat(0x18191b, 0.95);
  const raeder = [];
  for (const [x, z] of [[0.87, 1.55], [-0.87, 1.55], [0.87, -1.55], [-0.87, -1.55]]) {
    const r = rad(0.41, 0.3, felge, reifen);
    r.pivot.position.set(x, 0.41, z);
    const kette = makeKette(0.41, 0.3);
    r.spin.add(kette.group);
    r.kette = kette;
    car.add(r.pivot);
    raeder.push(r);
  }
  aufbau.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
  const scheinwerfer = [];
  return { group: car, aufbau, raeder, lack, licht, rot, scheinwerfer, laenge: L, breite: B };
}

/* Andere Fahrzeuge: Polizei (Kombi/SUV mit Lichtbalken) und Notarztwagen (Transporter) */
function aufschrift(text, farbe, streifen) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 512, 128);
  for (const [y, h, col] of streifen) { g.fillStyle = col; g.fillRect(0, y, 512, h); }
  g.fillStyle = farbe; g.font = 'bold 54px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 256, 52);
  const t = new THREE.CanvasTexture(c);
  return new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2 });
}
export function makeEinsatzwagen(art, env) {
  const car = new THREE.Group();
  const aufbau = new THREE.Group();
  car.add(aufbau);
  const weiss = new THREE.MeshStandardMaterial({ color: art === 'polizei' ? 0xe9ecef : 0xf4f4f2, metalness: 0.35, roughness: 0.3, envMap: env || null, envMapIntensity: 0.8 });
  const glas = new THREE.MeshStandardMaterial({ color: 0x18222c, metalness: 0.9, roughness: 0.06, envMap: env || null });
  const plastik = mat(0x1a1a1a, 0.7);
  let laenge, breite, dach, radR;
  if (art === 'polizei') {
    laenge = 4.75; breite = 1.86; dach = 1.62; radR = 0.36;
    const unten = profilForm([[-2.36, 0.42], [-2.38, 0.98], [1.0, 1.02], [2.1, 0.9], [2.38, 0.75], [2.4, 0.4], [1.85, 0.32], 'BOGEN', [-1.0, 0.32], 'BOGEN', [-2.2, 0.36]], [[1.42, 0.38, 0.44], [-1.42, 0.38, 0.44]]);
    aufbau.add(extrudiere(unten, breite, weiss, 0.07));
    const kab = profilForm([[1.05, 0.98], [0.15, 1.58], [-1.9, 1.62], [-2.3, 1.5], [-2.36, 0.98]]);
    aufbau.add(extrudiere(kab, 1.64, glas, 0.06));
    const dachP = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 2.0), weiss); dachP.position.set(0, 1.64, -0.85); aufbau.add(dachP);
  } else {
    laenge = 6.0; breite = 2.1; dach = 2.75; radR = 0.38;
    const kasten = new THREE.Mesh(new THREE.BoxGeometry(breite, 2.3, 4.2), weiss); kasten.position.set(0, 1.55, -0.85); aufbau.add(kasten);
    const front = profilForm([[1.25, 0.42], [1.25, 2.55], [1.6, 2.5], [2.6, 1.55], [2.95, 1.2], [2.98, 0.45], [2.3, 0.36], 'BOGEN', [1.25, 0.36]], [[1.9, 0.4, 0.46]]);
    aufbau.add(extrudiere(front, breite, weiss, 0.06));
    const ws = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.1), glas); ws.position.set(0, 1.95, 2.15); ws.rotation.x = -0.75; aufbau.add(ws);
    for (const s of [1, -1]) { const sf = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.7), glas); sf.position.set(s * 1.07, 1.85, 1.6); sf.rotation.y = s * Math.PI / 2; aufbau.add(sf); }
    const unterR = new THREE.Mesh(new THREE.BoxGeometry(breite + 0.02, 0.3, 4.0), weiss); unterR.position.set(0, 0.55, -0.85); aufbau.add(unterR);
  }
  /* Aufschrift und Streifen an den Seiten */
  const text = art === 'polizei' ? 'POLIZEI' : 'NOTARZT';
  const auf = art === 'polizei'
    ? aufschrift(text, '#1b3f8f', [[92, 22, '#1b3f8f'], [114, 5, '#d42a2a'], [119, 4, '#ffffff'], [123, 5, '#d42a2a']])
    : aufschrift(text, '#d42a2a', [[86, 30, '#d42a2a'], [118, 8, '#ffcf1a']]);
  const aw = art === 'polizei' ? 3.9 : 4.4, ah = art === 'polizei' ? 0.68 : 0.95, ay = art === 'polizei' ? 0.72 : 1.05, az = art === 'polizei' ? -0.15 : -0.5;
  for (const s of [1, -1]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(aw, ah), auf);
    p.position.set(s * (breite / 2 + 0.012), ay, az); p.rotation.y = s * Math.PI / 2;
    aufbau.add(p);
  }
  if (art !== 'polizei') {
    const kreuz = aufschrift('✚', '#d42a2a', []);
    const k = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), kreuz); k.position.set(0, 2.1, -2.96); k.rotation.y = Math.PI; aufbau.add(k);
  } else {
    const hinten = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), auf); hinten.position.set(0, 0.75, -2.385); hinten.rotation.y = Math.PI; aufbau.add(hinten);
  }
  /* Blaulicht */
  const blauAn = new THREE.MeshStandardMaterial({ color: 0x1a3cff, emissive: 0x2b5bff, emissiveIntensity: 0, roughness: 0.2 });
  const blauAn2 = blauAn.clone();
  const balken = new THREE.Group();
  const basis = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.1, 0.3), plastik); balken.add(basis);
  const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 0.26), blauAn); l1.position.set(0.32, 0.1, 0); balken.add(l1);
  const l2 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 0.26), blauAn2); l2.position.set(-0.32, 0.1, 0); balken.add(l2);
  balken.position.set(0, dach + 0.06, art === 'polizei' ? -0.4 : 1.15);
  aufbau.add(balken);
  if (art !== 'polizei') { const b2 = balken.clone(); b2.position.set(0, dach + 0.06, -2.85); b2.children[1].material = blauAn; b2.children[2].material = blauAn2; aufbau.add(b2); }
  /* Lichter */
  const licht = new THREE.MeshStandardMaterial({ color: 0xeaf4ff, emissive: 0xdcecff, emissiveIntensity: 0.8 });
  const rot = new THREE.MeshStandardMaterial({ color: 0x5a0000, emissive: 0xff1a1a, emissiveIntensity: 0.5 });
  const front = art === 'polizei' ? 2.39 : 2.99, heck = art === 'polizei' ? -2.39 : -2.96;
  for (const s of [1, -1]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.04), licht); sw.position.set(s * (breite / 2 - 0.3), art === 'polizei' ? 0.8 : 1.05, front); aufbau.add(sw);
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.25, 0.04), rot); r.position.set(s * (breite / 2 - 0.2), art === 'polizei' ? 0.85 : 1.0, heck); aufbau.add(r);
  }
  const grill = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.25, 0.04), plastik); grill.position.set(0, art === 'polizei' ? 0.6 : 0.8, front + 0.01); aufbau.add(grill);
  /* Räder */
  const felge = mat(0x9da3aa, 0.35, 0.8);
  const reifen = mat(0x18191b, 0.95);
  const raeder = [];
  const ax = art === 'polizei' ? 1.42 : 1.9, bx = art === 'polizei' ? -1.42 : -1.75;
  for (const [x, z] of [[breite / 2 - 0.12, ax], [-(breite / 2 - 0.12), ax], [breite / 2 - 0.12, bx], [-(breite / 2 - 0.12), bx]]) {
    const r = rad(radR, 0.26, felge, reifen);
    r.pivot.position.set(x, radR, z);
    car.add(r.pivot);
    raeder.push(r);
  }
  aufbau.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  let t = 0, an = false;
  return {
    group: car, aufbau, raeder, laenge, breite,
    set blaulicht(v) { an = v; if (!v) { blauAn.emissiveIntensity = 0; blauAn2.emissiveIntensity = 0; } },
    get blaulicht() { return an; },
    update(dt) {
      if (!an) return;
      t += dt;
      const a = Math.sin(t * 18) > 0;
      blauAn.emissiveIntensity = a ? 3 : 0.1;
      blauAn2.emissiveIntensity = a ? 0.1 : 3;
    },
  };
}

/* Laserpistole / Radarkasten */
export function makeRadarkasten() {
  const g = new THREE.Group();
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.2, 8), mat(0x8a9096, 0.4, 0.6)); p.position.y = 0.6;
  const k = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.9, 0.5), mat(0xdfe3e6, 0.5, 0.2)); k.position.y = 1.55;
  const linse = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 0.02), mat(0x111111, 0.1, 0.5)); linse.position.set(0, 1.62, 0.26);
  const blitz = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.02), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0 })); blitz.position.set(0, 1.85, 0.26);
  const haube = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, 0.56), mat(0xffffff, 0.9)); haube.position.y = 2.04;
  g.add(p, k, linse, blitz, haube);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return { group: g, blitz };
}
export function makeLaser() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.2), mat(0x222222, 0.4)));
  const griff = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.1, 0.04), mat(0x222222, 0.4)); griff.position.set(0, -0.07, -0.05); g.add(griff);
  return g;
}
export function makeHandy() {
  return new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.07, 0.01), mat(0x111111, 0.2, 0.5));
}
