/* GLS-Schneeketten-Chaos – Spiellogik.

   Ablauf: Start → Rollen auslosen (Fahrer, Ketten vorne, Ketten hinten; Gabor ist immer der „Schnee-Künstler“)
   → Etappe 1: mit dem GLS die Serpentinen von Ried hinauf (Laserkontrolle, Anrufe von Wirt Gregor)
   → Blitzeis: der GLS rutscht, nichts geht mehr → alle raus, Schneeketten aufziehen (4 Räder: Überwerfen, Einhaken,
     Spannen; dazwischen einmal Vorfahren). Dani verletzt sich regelmäßig, der Notarzt kommt. Die Polizei schaut zu.
     Gabor pinkelt Bilder in den Schnee (📸 = Punkte, Polizei = Strafe).
   → Etappe 2: mit Ketten weiter bis zu Gregors Hütte (mit Ketten max. 50 km/h, Radar) → Ergebnis.

   Punkte (mehr ist besser): Strecke, Schneeketten, Fotos, Anrufe, Kettenkontrolle, Zeitbonus;
   minus für Schneewand, Organmandate und Notarzt-Einsätze. Gespeichert über kit.storage.saveScore. */
import { startKit, createLoop, createQuality } from '../shared/kit/kit.js';
import { baueStrasse, baueWelt, HW, partikel, zufall } from './welt.js';
import { PERSONEN, makePerson, animiere, zeichnePortraet, makeGLS, makeEinsatzwagen, makeRadarkasten, makeLaser, makeHandy } from './figuren.js';
import { createTon } from './ton.js';
import { KOENNEN, ROLLEN, GREGOR, DANI_AUA, DANI_FAHRER_AUA, NOTARZT, POLIZEI, SPRUECHE, GABOR_BILDER } from './texte.js';

const THREE = window.THREE;
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const FREUNDE = ['Alex', 'Dani', 'Matze', 'Gabor'];

/* ---------- Kit ---------- */
const ton = createTon();
const kit = startKit({
  key: 'schneeketten',
  orientation: 'landscape',
  sound: ton,
  pause: () => { loop.pause(); ton.suspend(); },
  resume: () => { ton.resume(); loop.resume(); },
});
const { input, sound, storage } = kit;

/* ===================================================================================
   3D
   =================================================================================== */
const canvas = $('szene');
let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));   /* scharf auf iPad/iPhone, createQuality regelt später nach */
} catch (e) {
  $('fehler3d').hidden = false;
  document.querySelector('[data-action="start"]').disabled = true;
}
const schwach = /iPhone|Android/i.test(navigator.userAgent) && Math.min(screen.width, screen.height) < 500;
let stufe = schwach ? 1 : 0;
if (renderer) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
}
const quality = renderer ? createQuality({ renderer, maxPixelRatio: 2, onChange: (s) => { stufe = Math.max(stufe, s); if (s >= 2 && renderer) { renderer.shadowMap.enabled = false; welt.sonne.castShadow = false; } } }) : null;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, 16 / 9, 0.1, 9000);
const road = baueStrasse();

/* Wichtige Stellen an der Strecke */
const S_START = 10;
const S_LASER = Math.round(road.legS[1] + 170);
const S_EIS = Math.round(road.legS[3] + 45);
const S_RADAR = Math.round(road.legS[4] + 150);
const S_ZIEL = road.L - 40;
const welt = baueWelt(scene, road, { renderer, qualitaet: stufe, buchten: [{ s: S_LASER, seite: -1, laenge: 22 }] });

/* Straßenbelag: bis zum Eis Schneefahrbahn, danach Blitzeis */
welt.strasseVon(0, S_EIS, welt.strassenMat);
welt.strasseVon(S_EIS, road.L, welt.eisMat);

/* Schilder */
welt.schild('wegweiser', 'Fiss 4 km|Serfaus 7 km', road.punkt(30, HW + 1.2), 2.3, 1.15, 1.7);
welt.schild('tempo', '50', road.punkt(S_LASER - 130, HW + 1.0), 0.8, 0.8);
welt.schild('ketten', '', road.punkt(road.legS[3] + 4, HW + 1.0), 0.8, 0.8);
welt.schild('tempo', '50', road.punkt(S_RADAR - 120, HW + 1.0), 0.8, 0.8);
welt.schild('radar', 'MIT KETTEN|max. 50 km/h', road.punkt(S_RADAR - 116, HW + 1.0), 1.3, 0.65, 1.15);

/* ---------- Fahrzeuge ---------- */
const gls = makeGLS(welt.env);
scene.add(gls.group);
const polizeiAuto = makeEinsatzwagen('polizei', welt.env);
scene.add(polizeiAuto.group);
const notarztWagen = makeEinsatzwagen('notarzt', welt.env);
scene.add(notarztWagen.group);
notarztWagen.group.visible = false;
const radar = makeRadarkasten();
{
  const q = road.punkt(S_RADAR, HW + 0.7);
  radar.group.position.set(q.x, q.y - 0.1, q.z);
  radar.group.rotation.y = q.winkel + Math.PI;
  scene.add(radar.group);
}

/* ---------- Figuren ---------- */
const figuren = {};
for (const name of [...FREUNDE, 'Gregor', 'Polizist', 'Notarzt']) {
  const p = makePerson(PERSONEN[name]);
  scene.add(p.root);
  figuren[name] = { p, x: 0, z: 0, ziel: null, speed: 1.5, blick: 0, winkel: 0, pose: 'stehen', dann: null, hint: 0, sichtbar: true, nachPose: 'stehen' };
}
const laser = makeLaser();
figuren.Polizist.p.arme[0].ell.add(laser);
laser.position.set(0, -0.32, 0.1);
const handy = makeHandy();
handy.position.set(0, -0.32, 0.04);
handy.visible = false;

/* Porträts (2D) */
const portraet = {};
for (const name of [...FREUNDE, 'Gregor']) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  zeichnePortraet(c, PERSONEN[name]);
  portraet[name] = c;
}
zeichnePortraet($('anruf-bild'), PERSONEN.Gregor);

/* ---------- Partikel ---------- */
const fx = {
  staub: partikel(scene, { anzahl: 260, farbe: 0xf4f8ff, groesse: 0.5, schwerkraft: -1.2, bremse: 1.6, leben: 1.1 }),
  abgas: partikel(scene, { anzahl: 90, farbe: 0xdde3ea, groesse: 0.55, schwerkraft: 0.5, bremse: 1.2, leben: 1.4, soft: 0.5 }),
  blut: partikel(scene, { anzahl: 140, farbe: 0xb10d12, groesse: 0.07, schwerkraft: -9, bremse: 0.3, leben: 1.2, soft: 0.1 }),
  pipi: partikel(scene, { anzahl: 160, farbe: 0xf5cf2b, groesse: 0.045, schwerkraft: -9, bremse: 0.1, leben: 0.7, soft: 0.1 }),
  rauch: partikel(scene, { anzahl: 60, farbe: 0xcfd5dc, groesse: 1.6, schwerkraft: 0.6, bremse: 0.4, leben: 5, soft: 0.5 }),
  funken: partikel(scene, { anzahl: 60, farbe: 0xfff3b0, groesse: 0.05, schwerkraft: -5, bremse: 0.5, leben: 0.4, soft: 0.1, additiv: true }),
};

/* ===================================================================================
   Zustand
   =================================================================================== */
const S = {
  phase: 'menu',           // menu | rollen | fahrt1 | glatt | ketten | fahrt3 | ziel | ende
  zeit: 0, punkte: 0, posten: {},
  rollen: null, naechsteRollen: null,
  maxS: 0, fahrtPunkte: 0,
  eisZeit: 0, steckt: 0,
  gemessen: false, radarGeblitzt: false,
  anrufe: 0, anruf: null, anrufPlan: [],
  ketten: null,
  dani: 0,                  // Verletzungen
  notarztDa: false,
  polizeiDa: false,
  kunst: [], fotos: 0,
  cine: null,
  timer: [],
  autopilot: false,
  zielZeit: 0,
  wandCd: 0,
  kamera: { modus: 'menu', winkel: 0, ziel: null, blick: null, shake: 0 },
  t: 0,
};
const car = { x: 0, z: 0, th: 0, vx: 0, vz: 0, om: 0, lenk: 0, s: 0, idx: 0, d: 0, ketten: false, gas: 0, schlupf: 0, aL: 0, aQ: 0, radDreh: 0, zuck: 0 };

/* ---------- kleine Helfer ---------- */
function spaeter(sek, fn) { S.timer.push({ t: sek, fn }); }
function punkte(n, grund, wo = null) {
  S.punkte += n;
  const p = S.posten[grund] || (S.posten[grund] = { summe: 0, anzahl: 0 });
  p.summe += n; p.anzahl++;
  $('punkte').textContent = `🏆 ${Math.max(0, Math.round(S.punkte))}`;
  if (n === 0) return;
  const el = document.createElement('div');
  el.className = `punkte-pop${n < 0 ? ' minus' : ''}`;
  el.textContent = `${n > 0 ? '+' : ''}${n}`;
  let x = 80, y = 60;
  if (wo) { const v = bild(wo); if (v) { x = v.x; y = v.y; } } else { const r = $('punkte').getBoundingClientRect(); x = r.left + r.width / 2; y = r.bottom + 18; }
  el.style.left = `${x}px`; el.style.top = `${y}px`;
  $('labels').appendChild(el);
  setTimeout(() => el.remove(), 1400);
}
const tmpV = new THREE.Vector3();
function bild(v3) {
  tmpV.copy(v3).project(camera);
  if (tmpV.z > 1 || tmpV.z < -1) return null;
  return { x: (tmpV.x * 0.5 + 0.5) * innerWidth, y: (-tmpV.y * 0.5 + 0.5) * kit.viewport.height };
}
function banner(html, sek = 2.4) {
  const b = $('banner');
  b.innerHTML = html;
  b.hidden = false;
  clearTimeout(banner.t);
  banner.t = setTimeout(() => { b.hidden = true; }, sek * 1000);
}
function rotBlitz() { const r = $('rot'); r.classList.add('an'); requestAnimationFrame(() => setTimeout(() => r.classList.remove('an'), 120)); }
function weissBlitz() { const r = $('weiss'); r.classList.add('an'); requestAnimationFrame(() => setTimeout(() => r.classList.remove('an'), 80)); }
const zufallAus = (arr) => arr[Math.floor(Math.random() * arr.length)];
let sprechZaehler = 0;
const blasen = [];
function sprich(wer, text, sek = 3.2, figur = wer) {
  const el = document.createElement('div');
  el.className = 'blase';
  el.innerHTML = `<b></b><span></span>`;
  el.querySelector('b').textContent = wer;
  el.querySelector('span').textContent = text;
  $('labels').appendChild(el);
  const b = { el, figur, rest: sek, id: ++sprechZaehler };
  /* eine Blase pro Figur */
  for (const alt of blasen.filter((x) => x.figur === figur)) { alt.el.remove(); blasen.splice(blasen.indexOf(alt), 1); }
  blasen.push(b);
}
const namensSchilder = {};
for (const name of [...FREUNDE, 'Gregor', 'Polizist', 'Notarzt']) {
  const el = document.createElement('div');
  el.className = 'name';
  el.textContent = name === 'Polizist' ? '👮 Polizei' : name === 'Notarzt' ? '🚑 Notarzt' : name;
  el.hidden = true;
  $('labels').appendChild(el);
  namensSchilder[name] = el;
}

/* ---------- Figuren bewegen ---------- */
function stelle(name, x, z, blick = 0, pose = 'stehen') {
  const f = figuren[name];
  Object.assign(f, { x, z, ziel: null, blick, winkel: blick, pose, nachPose: pose, dann: null, sichtbar: true });
  f.p.pose = pose;
  f.p.root.visible = true;
  f.hint = road.naechsterGlobal(x, z).i;
}
function geheZu(name, x, z, { pose = 'stehen', blick = null, speed = 1.7, dann = null } = {}) {
  const f = figuren[name];
  f.ziel = { x, z };
  f.speed = speed;
  f.nachPose = pose;
  f.blick = blick;
  f.dann = dann;
  f.sichtbar = true;
  f.p.root.visible = true;
}
function verstecke(name) { const f = figuren[name]; f.sichtbar = false; f.p.root.visible = false; f.ziel = null; }
function alleAnsZiel() {
  for (const f of Object.values(figuren)) {
    if (!f.ziel) continue;
    f.x = f.ziel.x; f.z = f.ziel.z; f.ziel = null;
    f.pose = f.nachPose; f.p.pose = f.nachPose;
    if (f.blick != null) f.winkel = f.blick;
    const d = f.dann; f.dann = null; if (d) d();
  }
  for (const fz of fahrzeuge) if (fz.zielS != null) { fz.s = fz.zielS; fz.zielS = null; if (fz.dann) { const d = fz.dann; fz.dann = null; d(); } }
}
function figurenUpdate(dt) {
  for (const [name, f] of Object.entries(figuren)) {
    if (!f.sichtbar) { namensSchilder[name].hidden = true; continue; }
    if (f.ziel) {
      const dx = f.ziel.x - f.x, dz = f.ziel.z - f.z, d = Math.hypot(dx, dz);
      if (d < 0.08) {
        f.x = f.ziel.x; f.z = f.ziel.z; f.ziel = null;
        f.pose = f.nachPose;
        if (f.dann) { const fn = f.dann; f.dann = null; fn(); }
      } else {
        const st = Math.min(d, f.speed * dt);
        f.x += (dx / d) * st; f.z += (dz / d) * st;
        f.pose = 'gehen';
        f.winkel = drehZu(f.winkel, Math.atan2(dx, dz), dt * 8);
      }
    }
    if (!f.ziel && f.blick != null) f.winkel = drehZu(f.winkel, f.blick, dt * 6);
    f.p.pose = f.pose;
    const n = road.naechster(f.x, f.z, f.hint, 40);
    f.hint = n.i;
    f.p.root.position.set(f.x, welt.boden(f.x, f.z, f.hint), f.z);
    f.p.root.rotation.y = f.winkel;
    animiere(f.p, dt);
  }
}
function drehZu(a, b, k) {
  let d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
  return a + d * Math.min(1, k);
}

/* ---------- Fahrzeuge auf der Straße (Polizei, Notarzt) ---------- */
const fahrzeuge = [
  { obj: polizeiAuto, s: S_LASER + 4, d: -(HW + 1.7), zielS: null, speed: 0, dann: null, rueck: true },
  { obj: notarztWagen, s: 0, d: -1.9, zielS: null, speed: 0, dann: null, rueck: false },
];
const polizeiFz = fahrzeuge[0], notarztFz = fahrzeuge[1];
function fahrzeugeUpdate(dt) {
  for (const fz of fahrzeuge) {
    if (fz.zielS != null) {
      const rest = fz.zielS - fz.s;
      const v = Math.min(fz.vmax || 16, Math.max(1.5, Math.sqrt(Math.abs(rest) * 14)));
      fz.speed = v;
      const st = Math.min(Math.abs(rest), v * dt) * Math.sign(rest);
      fz.s += st;
      if (Math.abs(fz.zielS - fz.s) < 0.05) { fz.s = fz.zielS; fz.zielS = null; fz.speed = 0; if (fz.dann) { const d = fz.dann; fz.dann = null; d(); } }
    }
    const q = road.punkt(fz.s, fz.d);
    fz.obj.group.position.set(q.x, q.y, q.z);
    fz.obj.group.rotation.y = q.winkel + (fz.rueck ? Math.PI : 0);
    for (const r of fz.obj.raeder) r.spin.rotation.x += (fz.speed * dt) / r.radius;
    fz.obj.update(dt);
  }
}

/* ===================================================================================
   Kamera
   =================================================================================== */
const kam = { pos: new THREE.Vector3(), blick: new THREE.Vector3(), zielPos: new THREE.Vector3(), zielBlick: new THREE.Vector3(), init: false };
function carLokal(lx, ly, lz) {
  gls.group.updateMatrixWorld();
  return new THREE.Vector3(lx, ly, lz).applyMatrix4(gls.group.matrixWorld);
}
function kameraUpdate(dt) {
  const k = S.kamera;
  const cp = gls.group.position;
  let rate = 4;
  if (k.modus === 'menu') {
    k.winkel += dt * 0.12;
    const r = 9.5;
    kam.zielPos.set(cp.x + Math.sin(k.winkel) * r, cp.y + 2.6, cp.z + Math.cos(k.winkel) * r);
    kam.zielBlick.set(cp.x, cp.y + 1.1, cp.z);
    rate = 3;
  } else if (k.modus === 'fahrt') {
    const sp = Math.hypot(car.vx, car.vz);
    let dx = Math.sin(car.th), dz = Math.cos(car.th);
    if (sp > 3) { const vx = car.vx / sp, vz = car.vz / sp; dx = dx * 0.75 + vx * 0.25; dz = dz * 0.75 + vz * 0.25; const l = Math.hypot(dx, dz); dx /= l; dz /= l; }
    const hoch = !kit.viewport.landscape;
    const D = (hoch ? 10.5 : 7.6) + sp * 0.08, H = hoch ? 3.6 : 2.7;
    kam.zielPos.set(cp.x - dx * D, cp.y + H, cp.z - dz * D);
    kam.zielBlick.set(cp.x + dx * 6, cp.y + 1.1, cp.z + dz * 6);
    rate = 5;
  } else if (k.modus === 'kino' && k.ziel) {
    kam.zielPos.copy(k.ziel);
    kam.zielBlick.copy(k.blick);
    rate = k.rate || 2.5;
  }
  if (!kam.init) { kam.pos.copy(kam.zielPos); kam.blick.copy(kam.zielBlick); kam.init = true; }
  const f = 1 - Math.exp(-dt * rate);
  kam.pos.lerp(kam.zielPos, f);
  kam.blick.lerp(kam.zielBlick, 1 - Math.exp(-dt * rate * 1.5));
  /* nie unter den Boden */
  const boden = welt.boden(kam.pos.x, kam.pos.z, car.idx) + 0.8;
  if (kam.pos.y < boden) kam.pos.y = boden;
  camera.position.copy(kam.pos);
  if (k.shake > 0) {
    k.shake = Math.max(0, k.shake - dt * 2.5);
    camera.position.x += (Math.random() - 0.5) * k.shake * 0.4;
    camera.position.y += (Math.random() - 0.5) * k.shake * 0.4;
  }
  camera.lookAt(kam.blick);
}
function kino(pos, blick, rate = 2.5) { S.kamera.modus = 'kino'; S.kamera.ziel = pos; S.kamera.blick = blick; S.kamera.rate = rate; }

/* ===================================================================================
   Auto: Fahrphysik (einfach, aber ehrlich: Reibung Schnee/Eis/Ketten, Hangabtrieb)
   =================================================================================== */
function setzeAuto(s, d = 1.6) {
  const q = road.punkt(s, d);
  Object.assign(car, { x: q.x, z: q.z, th: q.winkel, vx: 0, vz: 0, om: 0, lenk: 0, s, d, idx: Math.round(s) });
  autoZeigen(0);
}
function fahrer() { return S.rollen ? S.rollen.fahrer : 'Alex'; }
function fahrPhysik(dt) {
  const ich = KOENNEN[fahrer()];
  let links = input.down('links'), rechts = input.down('rechts'), gas = input.down('hoch'), brems = input.down('runter');
  let lenkZiel = (links ? 1 : 0) - (rechts ? 1 : 0);
  if (S.autopilot) {
    const ap = autopilot();
    lenkZiel = ap.lenk; gas = ap.gas; brems = ap.brems;
  }
  if (S.phase === 'ziel') { gas = false; brems = true; lenkZiel = 0; }
  /* Dani zuckt am Lenkrad */
  if (fahrer() === 'Dani' && !S.autopilot) {
    car.zuck -= dt;
    if (car.zuck < -4 - Math.random() * 6) { car.zuck = 0.35; if (Math.random() < 0.5) sprich('Dani', zufallAus(['Huch!', 'Hoppla!', 'War das ein Reh?']), 1.6, 'auto'); }
    if (car.zuck > 0) lenkZiel += Math.sin(S.t * 30) * 0.8;
  }
  car.lenk += (lenkZiel - car.lenk) * Math.min(1, dt * ich.lenk);

  const fx0 = Math.sin(car.th), fz0 = Math.cos(car.th);
  const rx = -Math.cos(car.th), rz = Math.sin(car.th);
  let vl = car.vx * fx0 + car.vz * fz0, vq = car.vx * rx + car.vz * rz;
  const n = road.naechster(car.x, car.z, car.idx);
  car.idx = n.i; car.s = n.s;
  const eis = n.s >= S_EIS;
  const mu = eis ? (car.ketten ? 0.5 : 0.022) : (car.ketten ? 0.62 : 0.46);
  const vmax = car.ketten ? 15.5 : 23;
  const grade = road.steigung(n.s);
  const tx = road.TX[n.i], tz = road.TZ[n.i];
  const gx = -9.81 * grade * tx, gz = -9.81 * grade * tz;
  const gL = gx * fx0 + gz * fz0, gQ = gx * rx + gz * rz;

  let aL;
  if (gas && vl > -0.5) aL = 4.8 * Math.max(0, 1 - vl / vmax) + Math.max(0, -gL) * 0.9;
  else if (gas) aL = Math.min(9, -vl / dt);             // rollt rückwärts: Gas bremst erst
  else if (brems && vl > 0.4) aL = -Math.min(8.5, vl / dt);
  else if (brems) aL = vl > -5 ? -2.6 : 0;                 // rückwärts
  else if (Math.abs(vl) < 0.8) aL = -gL - vl / 0.25;       // Berganfahr-Hilfe: hält das Auto
  else aL = -Math.sign(vl) * 0.4;
  let aQ = -vq / 0.12 - gQ;
  const cap = mu * 9.81;
  const tot = Math.hypot(aL, aQ);
  let schlupf = 0;
  if (tot > cap) { const k = cap / tot; aL *= k; aQ *= k; schlupf = 1 - k; }
  car.aL = aL; car.aQ = aQ;
  car.vx += (fx0 * aL + rx * aQ + gx) * dt;
  car.vz += (fz0 * aL + rz * aQ + gz) * dt;
  const sp = Math.hypot(car.vx, car.vz);
  const drag = 1 - (0.03 + sp * 0.0018) * dt;
  car.vx *= drag; car.vz *= drag;
  vl = car.vx * fx0 + car.vz * fz0;

  /* Lenken */
  const dmax = 0.6 / (1 + Math.abs(vl) / 7);
  const delta = car.lenk * dmax;
  const grip = Math.min(1, mu / 0.46);
  const omZiel = (vl * Math.tan(delta)) / 3.1 * (eis && !car.ketten ? 0.35 : 1);
  car.om += (omZiel - car.om) * Math.min(1, dt * (1.2 + 9 * grip));
  /* auf Eis bricht das Heck aus */
  if (eis && !car.ketten) {
    const unruhe = Math.min(1.6, 0.5 + S.eisZeit * 0.12);
    car.om += (Math.sin(S.t * 1.7) + Math.sin(S.t * 3.1 + 1)) * unruhe * dt * Math.min(1, sp / 4);
    car.om += clamp(vq, -3, 3) * 0.12 * dt;
  }
  car.th += car.om * dt;
  car.x += car.vx * dt;
  car.z += car.vz * dt;

  /* Schneewände: das Auto bleibt auf der Straße */
  const m = road.naechster(car.x, car.z, car.idx);
  car.idx = m.i; car.s = m.s; car.d = m.d;
  const rw = Math.atan2(road.TX[m.i], road.TZ[m.i]);
  const lim = Math.max(1.0, HW - 1.05 - 1.4 * Math.abs(Math.sin(car.th - rw)));
  if (Math.abs(m.d) > lim) {
    const seite = Math.sign(m.d);
    const nx = -road.TZ[m.i] * seite, nz = road.TX[m.i] * seite;   // nach außen
    const zuviel = Math.abs(m.d) - lim;
    car.x -= nx * zuviel; car.z -= nz * zuviel;
    const vout = car.vx * nx + car.vz * nz;
    if (vout > 0) {
      car.vx -= nx * vout * 1.35; car.vz -= nz * vout * 1.35;
      car.vx *= 0.9; car.vz *= 0.9;
      /* Auto richtet sich an der Wand aus */
      const fwd = Math.sin(car.th) * road.TX[m.i] + Math.cos(car.th) * road.TZ[m.i];
      car.om += -seite * Math.sign(fwd || 1) * Math.min(1.2, vout * 0.25);
      if (vout > 1.6 && S.wandCd <= 0) {
        S.wandCd = 1.2;
        ton.rumms();
        S.kamera.shake = Math.min(1.5, vout * 0.3);
        const p = carLokal(seite > 0 ? -1.1 : 1.1, 0.6, 1.6);
        for (let i = 0; i < 26; i++) fx.staub.emit(p.x, p.y, p.z, (Math.random() - 0.5) * 4 + nx * -2, Math.random() * 3, (Math.random() - 0.5) * 4 + nz * -2, { g: 0.6 });
        punkte(-10, 'wand', p);
      }
    }
    car.d = seite * lim;
  }
  if (car.s < 3) { const q = road.punkt(3, car.d); car.x = q.x; car.z = q.z; car.vx = car.vz = 0; }
  car.schlupf = schlupf;
  car.gas = gas ? 1 : 0;
  return { vl, schlupf, eis, gas };
}
function autoZeigen(dt, vl = 0, schlupf = 0, gas = false) {
  const n = road.naechster(car.x, car.z, car.idx);
  const y = road.hoeheBei(n.s);
  const grade = road.steigung(n.s);
  const fwd = Math.sin(car.th) * road.TX[n.i] + Math.cos(car.th) * road.TZ[n.i];
  gls.group.position.set(car.x, y, car.z);
  gls.group.rotation.order = 'YXZ';
  gls.group.rotation.set(-Math.atan(grade * fwd), car.th, 0);
  gls.aufbau.rotation.z = lerp(gls.aufbau.rotation.z, clamp(-car.aQ * 0.006, -0.05, 0.05), Math.min(1, dt * 6));
  gls.aufbau.rotation.x = lerp(gls.aufbau.rotation.x, clamp(-car.aL * 0.004, -0.03, 0.03), Math.min(1, dt * 6));
  const dmax = 0.6 / (1 + Math.abs(vl) / 7);
  car.radDreh += (vl * dt) / 0.41 + (schlupf > 0.2 && gas ? dt * 25 * schlupf : 0);
  gls.raeder.forEach((r, i) => {
    r.spin.rotation.x = car.radDreh;
    if (i < 2) r.pivot.rotation.y = car.lenk * dmax;
  });
  /* Schnee spritzt, Abgas in der Kälte */
  const sp = Math.abs(vl);
  if (dt > 0 && (sp > 2 || schlupf > 0.3)) {
    const k = Math.min(1, sp / 15 + schlupf);
    if (Math.random() < k * 0.9) for (const sx of [0.87, -0.87]) {
      if (Math.random() < 0.5) continue;
      const p = carLokal(sx, 0.1, -1.9);
      fx.staub.emit(p.x, p.y, p.z, (Math.random() - 0.5) * 1.5 - Math.sin(car.th) * sp * 0.15, 0.5 + Math.random() * 1.2, (Math.random() - 0.5) * 1.5 - Math.cos(car.th) * sp * 0.15, { g: 0.22 + k * 0.2 });
    }
  }
  if (dt > 0 && Math.random() < 0.25) {
    const p = carLokal(0.55, 0.42, -2.75);
    fx.abgas.emit(p.x, p.y, p.z, (Math.random() - 0.5) * 0.4, 0.3, (Math.random() - 0.5) * 0.4, { g: 0.35 });
  }
}

/* Autopilot für Tests und das Menü */
function autopilot() {
  const vorS = car.s + 9;
  const z = road.punkt(vorS, 1.6);
  const want = Math.atan2(z.x - car.x, z.z - car.z);
  let err = ((want - car.th + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
  const kr = Math.abs(road.punkt(car.s + 28).winkel - road.punkt(car.s).winkel);
  const kurve = Math.min(Math.PI, kr > Math.PI ? Math.PI * 2 - kr : kr);
  const vz = car.ketten ? 12.5 : (kurve > 0.6 ? 8.5 : 17);
  const v = Math.hypot(car.vx, car.vz);
  return { lenk: clamp(err * 2.5, -1, 1), gas: v < vz, brems: v > vz + 2 };
}

/* ===================================================================================
   Anrufe von Wirt Gregor
   =================================================================================== */
const anrufText = $('anruf-text');
function gregorRuftAn(art) {
  if (S.anruf || S.phase === 'ende') return;
  S.anrufe++;
  S.anruf = { art, rest: 7, abgehoben: false };
  $('anruf').hidden = false;
  document.body.classList.add('anruf-an');
  $('anruf').classList.remove('spricht');
  anrufText.textContent = 'ruft an …';
  $('anruf-knoepfe').innerHTML = '<button type="button" class="ja" data-anruf="ja">📞 Abheben (J)</button><button type="button" class="nein" data-anruf="nein">✖ Ablehnen (N)</button>';
  ton.klingeln();
}
function anrufAntwort(ja) {
  const a = S.anruf;
  if (!a || a.abgehoben) return;
  if (!ja) {
    ton.klick();
    anrufEnde();
    kit.toast('📵 Gregor weggedrückt.');
    return;
  }
  a.abgehoben = true;
  a.rest = 6.5;
  ton.klick();
  const tipps = GREGOR[a.art];
  anrufText.textContent = `„${tipps[(S.anrufe * 3 + Math.floor(Math.random() * 2)) % tipps.length]}“`;
  $('anruf').classList.add('spricht');
  $('anruf-knoepfe').innerHTML = '<button type="button" class="auf" data-anruf="auf">Auflegen</button>';
  punkte(10, 'gregor');
  /* Handy am Steuer vor der Laserkontrolle */
  if ((S.phase === 'fahrt1' || S.phase === 'glatt') && car.s > S_LASER - 110 && car.s < S_LASER + 15) {
    spaeter(1.2, () => { punkte(-50, 'strafe', polizistKopf()); sprich('👮 Polizei', POLIZEI.handy, 3.2, 'Polizist'); ton.hupe(); });
  }
  const zeige = figurMitHandy();
  if (zeige) { figuren[zeige].p.arme[0].ell.add(handy); handy.visible = true; }
}
function figurMitHandy() {
  if (S.phase !== 'ketten') return null;
  return 'Gabor';
}
function anrufEnde(aufgelegt = false) {
  if (!S.anruf) return;
  if (aufgelegt && !S.anruf.abgehoben) kit.toast(`📵 ${zufallAus(GREGOR.aufgelegt)}`, 2400);
  S.anruf = null;
  $('anruf').hidden = true;
  document.body.classList.remove('anruf-an');
  handy.visible = false;
  if (handy.parent) handy.parent.remove(handy);
}
$('anruf').addEventListener('click', (e) => {
  const b = e.target.closest('[data-anruf]');
  if (!b) return;
  if (b.dataset.anruf === 'auf') { anrufEnde(); return; }
  anrufAntwort(b.dataset.anruf === 'ja');
});
function polizistKopf() { const f = figuren.Polizist; return new THREE.Vector3(f.x, f.p.root.position.y + 2.1, f.z); }

/* ===================================================================================
   Ablauf: Start, Rollen, Etappe 1
   =================================================================================== */
function setPhase(phase) {
  S.phase = phase;
  const spiel = !['menu', 'rollen', 'ende'].includes(phase);
  kit.setState(phase === 'ende' ? 'end' : spiel ? 'play' : 'menu');
  loop.setMaxFps(spiel ? 0 : 20);
  $('hud').hidden = !spiel;
  const fahren = phase === 'fahrt1' || phase === 'glatt' || phase === 'fahrt3';
  $('steuer-links').hidden = $('steuer-rechts').hidden = !fahren;
  $('tempo').hidden = !fahren;
  /* Knöpfe des Kettenaufziehens gehören nur in diese Phase – sonst lägen 📸 und Aktion über den Fahrknöpfen
     (z. B. wenn Gabor noch malt, während der GLS schon weiterfährt) */
  if (phase !== 'ketten') { $('foto-links').hidden = true; miniWeg(); }
  if (!fahren) ton.stopMotor();
}

function menuSzene() {
  setzeAuto(S_START, 1.4);
  car.ketten = false;
  gls.raeder.forEach((r) => r.kette.stufe(0));
  /* die vier stehen neben dem Auto */
  const pos = [[2.3, 0.6], [2.4, -0.9], [2.2, -2.2], [-2.3, -1.5]];
  FREUNDE.forEach((n, i) => { const p = carLokal(pos[i][0], 0, pos[i][1]); stelle(n, p.x, p.z, car.th + Math.PI / 2 * (pos[i][0] > 0 ? -1 : 1) + 0.4, i === 3 ? 'telefon' : 'stehen'); });
  /* Gregor oben vor der Hütte, Polizist bei der Laserkontrolle, Notarzt weg */
  const g = road.punkt(road.L - 20, -(HW + 3));
  stelle('Gregor', g.x, g.z, g.winkel + Math.PI / 2, 'winken');
  const po = road.punkt(S_LASER, -(HW + 0.2));
  stelle('Polizist', po.x, po.z, po.winkel + Math.PI, 'stehen');
  laser.visible = true;
  verstecke('Notarzt');
  Object.assign(polizeiFz, { s: S_LASER + 4, d: -(HW + 1.7), zielS: null, rueck: true });
  polizeiAuto.blaulicht = false;
  notarztWagen.group.visible = false;
  notarztWagen.blaulicht = false;
  S.kamera.modus = 'menu';
  welt.flocken.staerke = 0.35;
}

function zeigeRollen() {
  /* Fahrer, Ketten vorne, Ketten hinten zufällig auf Alex, Dani, Matze */
  const drei = ['Alex', 'Dani', 'Matze'];
  let r;
  if (S.naechsteRollen) { r = S.naechsteRollen; S.naechsteRollen = null; } else {
    for (let i = drei.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [drei[i], drei[j]] = [drei[j], drei[i]]; }
    r = { fahrer: drei[0], vorne: drei[1], hinten: drei[2] };
  }
  S.rollen = r;
  const box = $('rollen');
  box.innerHTML = '';
  const reihen = [['fahrer', r.fahrer], ['vorne', r.vorne], ['hinten', r.hinten], ['kunst', 'Gabor']];
  const karten = reihen.map(([rolle, name]) => {
    const d = document.createElement('div');
    d.className = 'rolle dreht';
    const c = document.createElement('canvas'); c.width = c.height = 128;
    c.getContext('2d').drawImage(portraet[name], 0, 0);
    d.appendChild(c);
    d.insertAdjacentHTML('beforeend', `<b></b><span class="job"></span><span class="skill"></span>`);
    d.querySelector('b').textContent = name;
    d.querySelector('.skill').textContent = name === 'Gabor' ? 'Hilft nie. Malt dafür mit Pipi Bilder in den Schnee.' : `${KOENNEN[name].text} ${KOENNEN[name].sterne.join(' · ')}`;
    box.appendChild(d);
    return { d, rolle };
  });
  const btn = document.querySelector('[data-action="abfahrt"]');
  btn.disabled = true;
  setPhase('rollen');
  kit.show('rollen');
  let n = 0;
  const titel = Object.values(ROLLEN).map((x) => x.titel);
  const iv = setInterval(() => {
    n++;
    karten.forEach(({ d, rolle }, i) => {
      const fertig = n > 6 + i * 3;
      d.querySelector('.job').textContent = fertig ? ROLLEN[rolle].titel : titel[(n + i) % titel.length];
      d.classList.toggle('dreht', !fertig);
    });
    sound.beep(500 + (n % 4) * 120, 0.04, 'square', 0.05);
    if (n > 6 + 3 * 3) { clearInterval(iv); sound.richtig(); btn.disabled = false; btn.focus({ preventScroll: true }); }
  }, 110);
}

function starten() {
  if (!renderer) return;
  zeigeRollen();
}
function abfahrt() {
  kit.show(null);
  document.activeElement?.blur?.();
  Object.assign(S, {
    zeit: 0, punkte: 0, posten: {}, maxS: S_START, fahrtPunkte: 0, eisZeit: 0, steckt: 0, gemessen: false, radarGeblitzt: false,
    anrufe: 0, anruf: null, ketten: null, dani: 0, notarztDa: false, polizeiDa: false, kunst: [], fotos: 0, cine: null, timer: [], wandCd: 0,
  });
  for (const k of S.kunstMeshes || []) scene.remove(k.mesh);
  S.kunstMeshes = [];
  for (const b of S.blutMeshes || []) scene.remove(b);
  S.blutMeshes = [];
  Object.values(figuren.Dani.p.verband).forEach((v) => { v.visible = false; });
  punkte(0, 'start');
  anrufEnde();
  menuSzene();
  for (const n of FREUNDE) verstecke(n);
  S.anrufPlan = [{ s: 260, art: 'fahrt' }, { s: S_LASER - 85, art: 'fahrt' }];
  $('etappe').textContent = `🚙 Etappe 1 · ${fahrer()} fährt`;
  setPhase('fahrt1');
  S.kamera.modus = 'fahrt';
  kam.init = false;
  ton.tuer();
  ton.startMotor();
  banner(`🚙 Auf nach Fiss!<small>${fahrer()} fährt. Gregor wartet mit den Kasspatzln.</small>`, 2.6);
}

/* ---------- Etappe 1 und 3: Fahren ---------- */
function fahrtUpdate(dt) {
  const r = fahrPhysik(dt);
  autoZeigen(dt, r.vl, r.schlupf, r.gas);
  const kmh = Math.round(Math.abs(r.vl) * 3.6);
  const tp = $('tempo');
  tp.textContent = `${kmh} km/h`;
  const zone50 = (S.phase !== 'fahrt3' && car.s > S_LASER - 130 && car.s < S_LASER + 20) || (S.phase === 'fahrt3') ;
  tp.classList.toggle('zu-schnell', zone50 && kmh > 52);
  ton.fahrt(dt, r.vl, r.gas ? 1 : 0, r.schlupf, car.ketten);
  if (S.wandCd > 0) S.wandCd -= dt;

  /* Punkte für die Strecke: 1 Punkt je 5 m Neuland */
  if (car.s > S.maxS) {
    const neu = Math.floor(car.s / 5) - Math.floor(S.maxS / 5);
    if (neu > 0) { S.fahrtPunkte += neu; punkte(neu, 'strecke'); }
    S.maxS = car.s;
  }
  /* Anrufe nach Strecke */
  if (S.anrufPlan.length && car.s > S.anrufPlan[0].s) gregorRuftAn(S.anrufPlan.shift().art);

  if (S.phase === 'fahrt1' || S.phase === 'glatt') {
    /* Laserkontrolle */
    const pol = figuren.Polizist;
    pol.pose = car.s > S_LASER - 140 && car.s < S_LASER + 5 ? 'messen' : 'stehen';
    if (!S.gemessen && car.s > S_LASER - 35) {
      S.gemessen = true;
      if (kmh > 53) {
        punkte(-50, 'strafe', polizistKopf());
        sprich('👮 Polizei', POLIZEI.laserZuSchnell(kmh), 3.6, 'Polizist');
        ton.hupe();
        banner(`🚓 Laserkontrolle!<small>${kmh} km/h statt 50 – Organmandat: −50 Punkte</small>`, 2.8);
      } else sprich('👮 Polizei', POLIZEI.laserOk, 2.6, 'Polizist');
    }
    /* Blitzeis */
    if (car.s >= S_EIS && S.phase === 'fahrt1') {
      S.phase = 'glatt';
      $('glatt').hidden = false;
      banner('❄️ Blitzeis!<small>Plötzlich ist alles spiegelglatt …</small>', 3);
      ton.rutschen();
      welt.flocken.staerke = 1;
    }
    if (S.phase === 'glatt') {
      S.eisZeit += dt;
      if (Math.random() < dt * 1.5) ton.rutschen();
      if (S.eisZeit > 2.5 && r.vl < 2.2) S.steckt += dt; else S.steckt = Math.max(0, S.steckt - dt * 0.5);
      if ((S.steckt > 1.3 || S.eisZeit > 10) && !S.cine) nixGehtMehr();
    }
  } else if (S.phase === 'fahrt3') {
    if (!S.radarGeblitzt && car.s > S_RADAR - 4 && car.s < S_RADAR + 30) {
      S.radarGeblitzt = true;
      if (kmh > 53) {
        weissBlitz(); ton.blitz();
        radar.blitz.material.emissiveIntensity = 4;
        spaeter(0.25, () => { radar.blitz.material.emissiveIntensity = 0; });
        punkte(-50, 'strafe', radar.group.position.clone().add(new THREE.Vector3(0, 2.5, 0)));
        banner(`📸 Geblitzt!<small>${kmh} km/h – mit Ketten sind nur 50 erlaubt: −50 Punkte</small>`, 2.8);
      }
    }
    if (car.s >= S_ZIEL) imZiel();
  }
}

/* ---------- Blitzeis: nichts geht mehr ---------- */
function nixGehtMehr() {
  S.cine = { typ: 'stecken' };
  banner('🛑 Nix geht mehr!<small>Alle raus – Schneeketten drauf!</small>', 2.6);
  ton.rutschen();
  spaeter(1.8, () => {
    $('blende').classList.add('an');
    spaeter(0.6, () => { kettenStart(); $('blende').classList.remove('an'); });
  });
}

/* ===================================================================================
   Schneeketten
   =================================================================================== */
const RAD_NAMEN = ['vorne links', 'vorne rechts', 'hinten links', 'hinten rechts'];
const RAD_LOKAL = [[0.87, 1.55], [-0.87, 1.55], [0.87, -1.55], [-0.87, -1.55]];
let parkS = 0;
const PARK_D = 1.3;
function kettenStart() {
  S.cine = null;
  setPhase('ketten');
  $('glatt').hidden = true;
  parkS = clamp(car.s, S_EIS + 12, S_EIS + 120);
  setzeAuto(parkS, PARK_D);
  car.ketten = false;
  const r = S.rollen;
  $('etappe').textContent = '⛓️ Schneeketten 0 / 4';
  /* Schritte: zwei Räder vorne (Monteur vorne), Vorfahren (Fahrer), zwei Räder hinten (Monteur hinten) */
  const schritte = [];
  for (const rad of [0, 1]) for (const typ of ['ueberwerfen', 'einhaken', 'spannen']) schritte.push({ typ, rad, wer: r.vorne });
  schritte.push({ typ: 'vorfahren', rad: -1, wer: r.fahrer });
  for (const rad of [2, 3]) for (const typ of ['ueberwerfen', 'einhaken', 'spannen']) schritte.push({ typ, rad, wer: r.hinten });
  S.ketten = { schritte, i: -1, step: null, fertig: 0, radPunkte: [0, 0, 0, 0], fehler: 0, gaborNaechstes: 5, gabor: null, kunstIdx: Math.floor(Math.random() * GABOR_BILDER.length), sprueche: 6 };
  /* alle steigen aus */
  const lok = { Alex: [2.2, 0.2], Dani: [2.3, -1.0], Matze: [2.2, -2.4], Gabor: [-2.1, -3.4] };
  for (const n of FREUNDE) {
    const st = carLokal(n === 'Gabor' ? -1.0 : 1.0, 0, n === 'Gabor' ? -0.9 : lok[n][1]);
    const ziel = carLokal(lok[n][0], 0, lok[n][1]);
    stelle(n, st.x, st.z, car.th, 'stehen');
    geheZu(n, ziel.x, ziel.z, { blick: car.th + (n === 'Gabor' ? -Math.PI / 2 : Math.PI / 2) * -1 });
  }
  ton.tuer();
  /* Kamera: Überblick */
  kino(carLokal(6.5, 3.2, 7.5), carLokal(0, 0.8, -0.5), 3);
  kam.init = false;
  banner(`⛓️ Schneeketten aufziehen!<small>Vorne: ${r.vorne} · Hinten: ${r.hinten} · Vorfahren: ${r.fahrer} · Gabor: schaut zu</small>`, 3.4);
  sprich('Gabor', SPRUECHE.Gabor[0], 3, 'Gabor');
  welt.flocken.staerke = 0.7;
  spaeter(2.6, naechsterSchritt);
}
function wirkungFuer(name) {
  const k = { ...KOENNEN[name] };
  if (name === 'Dani') k.zone = Math.max(0.075, k.zone * Math.pow(0.9, S.dani));
  return k;
}
function naechsterSchritt() {
  const K = S.ketten;
  if (!K) return;
  K.i++;
  hakenWeg();
  if (K.i >= K.schritte.length) { kettenKontrolle(); return; }
  const st = K.schritte[K.i];
  K.step = { ...st, zustand: 'hin', t: 0, f: 0, p: 0.5, phase: Math.random() * 6, fehl: 0, haken: 0, gut: 0 };
  /* Polizei kommt vor dem Vorfahren, Gregor ruft zwischendurch an */
  if (st.typ === 'vorfahren' && !S.polizeiDa) { K.i--; K.step = null; polizeiKommt(); return; }
  if (K.i === 3 || (st.typ === 'ueberwerfen' && st.rad === 3)) spaeter(1.5, () => gregorRuftAn('ketten'));
  const wer = st.wer;
  if (st.typ === 'vorfahren') {
    const tuer = carLokal(1.25, 0, 0.6);
    geheZu(wer, tuer.x, tuer.z, { speed: 2, dann: () => { verstecke(wer); ton.tuer(); K.step.zustand = 'bereit'; zeigeMini(); } });
    kino(carLokal(5.5, 2.6, 6.5), carLokal(0, 0.6, 0.3), 2.5);
  } else {
    const [wx, wz] = RAD_LOKAL[st.rad];
    const sx = Math.sign(wx);
    const platz = carLokal(wx + sx * 0.8, 0, wz + 0.1);
    const blick = car.th + (sx > 0 ? -Math.PI / 2 : Math.PI / 2);
    const pose = st.typ === 'spannen' ? 'kraft' : 'knien';
    const extra = wirkungFuer(wer).extra;
    geheZu(wer, platz.x, platz.z, { pose, blick, speed: wer === 'Matze' ? 1.2 : 1.9, dann: () => {
      K.step.zustand = 'warte'; K.step.t = -extra;
      if (wer === 'Matze' && Math.random() < 0.5) sprich('Matze', zufallAus(SPRUECHE.Matze), 2);
      else if (Math.random() < 0.25) sprich(wer, zufallAus(SPRUECHE[wer]), 2);
    } });
    /* andere Arbeiter zur Seite */
    radKamera(st.rad);
  }
  for (const n of ['Alex', 'Dani', 'Matze']) {
    if (n === wer || !figuren[n].sichtbar || figuren[n].ziel) continue;
    if (st.typ !== 'vorfahren' && figuren[n].pose !== 'stehen' && figuren[n].pose !== 'sitzen') {
      const p = carLokal(2.4, 0, n === 'Matze' ? -3.6 : n === 'Dani' ? -4.6 : 3.2);
      geheZu(n, p.x, p.z, { blick: car.th - Math.PI / 2 });
    }
  }
  if (S.rollen.fahrer !== wer && st.typ !== 'vorfahren' && !figuren[S.rollen.fahrer].sichtbar) {
    const p = carLokal(1.4, 0, 0.6); stelle(S.rollen.fahrer, p.x, p.z, car.th - Math.PI / 2, 'stehen'); ton.tuer();
  }
}
function radKamera(rad) {
  const [wx, wz] = RAD_LOKAL[rad];
  const sx = Math.sign(wx);
  /* Handy quer: das Minispiel-Feld deckt unten viel ab – etwas weiter weg und das Rad höher im Bild */
  const kurz = kit.viewport.height < 500, k = kurz ? 1.3 : 1;
  kino(carLokal(wx + sx * 3.1 * k, 1.55 * k, wz + (wz > 0 ? 2.1 : -2.1) * k), carLokal(wx + sx * 0.2, kurz ? 0.05 : 0.55, wz), 3);
}

/* ---------- Minispiel-Anzeige ---------- */
const mini = $('mini'), miniInfo = $('mini-info');
let aktionKnopf = null;
function zeigeMini() {
  const st = S.ketten.step;
  const k = wirkungFuer(st.wer);
  mini.hidden = false;
  miniInfo.textContent = ''; miniInfo.className = 'mini-info';
  const g = $('mini-bild').getContext('2d');
  g.clearRect(0, 0, 96, 96); g.drawImage(portraet[st.wer], 0, 0, 96, 96);
  const rad = st.rad >= 0 ? `Rad ${RAD_NAMEN[st.rad]}` : 'Ein Stück vorfahren';
  const T = {
    ueberwerfen: ['Kette überwerfen', 'Drück im grünen Bereich! (Leertaste oder Knopf)'],
    einhaken: ['Einhaken', 'Tippe die leuchtenden Haken an (oder Pfeiltaste)'],
    spannen: ['Spannen', 'Schnell hintereinander drücken!'],
    vorfahren: ['Vorfahren', 'Gas halten und im grünen Bereich loslassen'],
  }[st.typ];
  $('mini-titel').textContent = `${st.wer}: ${T[0]} · ${rad}`;
  $('mini-text').textContent = T[1];
  const bar = $('mini-bar');
  bar.hidden = st.typ === 'einhaken';
  $('mini-zone').hidden = st.typ === 'spannen';
  $('mini-fill').hidden = st.typ === 'ueberwerfen';
  $('mini-nadel').hidden = st.typ !== 'ueberwerfen';
  if (st.typ === 'ueberwerfen') neueZone(st, k);
  if (st.typ === 'vorfahren') { st.zc = 0.62; st.zw = k.gasZone * 2; setZone(st.zc, st.zw); }
  if (st.typ === 'spannen') { $('mini-zone').hidden = false; setZone(0.97, 0.06); }
  const box = $('aktion-rechts');
  box.innerHTML = '';
  const label = { ueberwerfen: '🫳', einhaken: '🪝', spannen: '💪', vorfahren: '⛽' }[st.typ];
  aktionKnopf = input.touchButtons(box, [{ action: 'aktion', label, title: T[0] }])[0];
  box.hidden = st.typ === 'einhaken';
}
function setZone(c, w) { const z = $('mini-zone'); z.style.left = `${(c - w / 2) * 100}%`; z.style.width = `${w * 100}%`; }
function neueZone(st, k) { st.zc = 0.25 + Math.random() * 0.5; st.zw = k.zone; setZone(st.zc, st.zw); }
function miniWeg() { mini.hidden = true; $('aktion-rechts').hidden = true; hakenWeg(); }
function info(text, gut) { miniInfo.textContent = text; miniInfo.className = `mini-info ${gut ? 'gut' : 'schlecht'}`; }

/* ---------- Haken (Einhaken) ---------- */
const HAKEN_TASTEN = ['←', '↑', '→'];
const HAKEN_CODE = { ArrowLeft: 0, KeyA: 0, ArrowUp: 1, KeyW: 1, ArrowRight: 2, KeyD: 2 };
let hakenEl = null;
function hakenZeigen(st, k) {
  hakenWeg();
  const n = st.haken;
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'haken';
  el.innerHTML = `<svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="38" pathLength="100" stroke-dasharray="100 100"/></svg><span>${HAKEN_TASTEN[n]}</span>`;
  el.setAttribute('aria-label', `Haken ${n + 1} – Taste ${HAKEN_TASTEN[n]}`);
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); hakenTreffer(n); });
  $('haken').appendChild(el);
  hakenEl = el;
  st.hakenT = k.haken;
  st.hakenMax = k.haken;
  /* Position am Rad: verschiedene Stellen rund um die Felge */
  const [wx, wz] = RAD_LOKAL[st.rad];
  const a = [-0.9, 0.9, 2.4][n];
  st.hakenPos = carLokal(wx + Math.sign(wx) * 0.18, 0.41 + Math.sin(a) * 0.3, wz + Math.cos(a) * 0.3);
}
function hakenWeg() { if (hakenEl) { hakenEl.remove(); hakenEl = null; } }
function hakenTreffer(n) {
  const st = S.ketten?.step;
  if (!st || st.typ !== 'einhaken' || st.zustand !== 'spiel' || S.cine) return;
  if (n !== st.haken) { hakenDaneben(st, 'Falscher Haken!'); return; }
  const schnell = st.hakenT > st.hakenMax / 2;
  st.gut += 8 + (schnell ? 1 : 0);
  ton.ratsch();
  const p = st.hakenPos;
  for (let i = 0; i < 8; i++) fx.funken.emit(p.x, p.y, p.z, (Math.random() - 0.5) * 2, Math.random() * 2, (Math.random() - 0.5) * 2);
  st.haken++;
  if (st.haken >= 3) {
    hakenWeg();
    const pts = Math.max(5, st.gut - st.fehl * 3);
    gls.raeder[st.rad].kette.stufe(2);
    schrittFertig(st, pts, 'Eingehakt!');
  } else hakenZeigen(st, wirkungFuer(st.wer));
}
function hakenDaneben(st, text) {
  st.fehl++;
  S.ketten.fehler++;
  info(`${text} Nochmal!`, false);
  ton.falsch();
  if (st.wer === 'Dani' && Math.random() < 0.55) { daniVerletzt('haken'); return; }
  hakenZeigen(st, wirkungFuer(st.wer));
}

/* ---------- ein Schritt fertig ---------- */
function schrittFertig(st, pts, text) {
  st.zustand = 'fertig';
  info(`✅ ${text} +${pts}`, true);
  ton.gut();
  const K = S.ketten;
  if (st.rad >= 0) K.radPunkte[st.rad] += pts;
  punkte(pts, 'ketten');
  if (st.typ === 'spannen') {
    K.fertig++;
    $('etappe').textContent = `⛓️ Schneeketten ${K.fertig} / 4`;
    ton.klirren();
  }
  /* Dani: Verletzung auch beim Gelingen – und mindestens einmal pro Runde */
  if (st.wer === 'Dani') {
    const letzter = !K.schritte.slice(K.i + 1).some((x) => x.wer === 'Dani');
    if ((st.typ === 'spannen' && Math.random() < 0.35) || (letzter && S.dani === 0) || st.typ === 'vorfahren') {
      spaeter(0.6, () => daniVerletzt(st.typ === 'vorfahren' ? 'fahrer' : 'spannen', true));
      return;
    }
  }
  spaeter(0.9, () => { miniWeg(); naechsterSchritt(); });
}

function kettenUpdate(dt) {
  const K = S.ketten;
  if (!K) return;
  autoZeigen(0);
  gabors(dt, K);
  const st = K.step;
  if (!st || S.cine) return;
  if (st.zustand === 'warte') { st.t += dt; if (st.t >= 0) { st.zustand = 'spiel'; st.t = 0; zeigeMini(); if (st.typ === 'einhaken') hakenZeigen(st, wirkungFuer(st.wer)); } return; }
  if (st.zustand === 'bereit') { st.zustand = 'spiel'; st.t = 0; return; }
  if (st.zustand !== 'spiel') return;
  st.t += dt;
  const k = wirkungFuer(st.wer);
  if (st.typ === 'ueberwerfen') {
    st.phase += dt * k.nadel * 2.6;
    st.p = 0.5 + 0.48 * Math.sin(st.phase);
    $('mini-nadel').style.left = `${st.p * 100}%`;
  } else if (st.typ === 'spannen') {
    st.f = Math.max(0, st.f - dt * 0.12);
    $('mini-fill').style.width = `${Math.min(1, st.f) * 100}%`;
  } else if (st.typ === 'einhaken') {
    st.hakenT -= dt;
    if (hakenEl) {
      const v = bild(st.hakenPos);
      if (v) { hakenEl.style.left = `${v.x}px`; hakenEl.style.top = `${v.y}px`; }
      hakenEl.querySelector('circle').setAttribute('stroke-dasharray', `${Math.max(0, st.hakenT / st.hakenMax) * 100} 100`);
    }
    if (st.hakenT <= 0) hakenDaneben(st, 'Zu langsam!');
  } else if (st.typ === 'vorfahren') {
    const halten = input.down('aktion') || input.down('hoch');
    if (halten) {
      st.f += dt * k.gasTempo;
      st.gedrueckt = true;
      ton.fahrt(dt, 1.5, 1, 0, false);
    }
    $('mini-fill').style.width = `${Math.min(1, st.f) * 100}%`;
    /* Auto rollt mit */
    const soll = parkS + st.f * 1.3;
    setzeAutoSanft(soll);
    if (st.f > st.zc + st.zw / 2 + 0.02) vorfahrenFehler(st, 'Zu weit! Die Ketten rutschen wieder runter.');
    else if (!halten && st.gedrueckt && st.f > 0.12) {
      st.gedrueckt = false;
      if (Math.abs(st.f - st.zc) <= st.zw / 2) {
        const pts = Math.round(25 - (Math.abs(st.f - st.zc) / (st.zw / 2)) * 8 - st.fehl * 4);
        parkS += st.f * 1.3;
        ton.stopMotor();
        schrittFertig(st, Math.max(8, pts), 'Passt genau!');
        if (st.wer !== 'Dani') spaeter(0.8, () => { const p = carLokal(1.4, 0, 0.6); stelle(st.wer, p.x, p.z, car.th - Math.PI / 2, 'stehen'); ton.tuer(); });
      } else vorfahrenFehler(st, 'Zu wenig! Nochmal.');
    }
  }
}
function setzeAutoSanft(s) {
  const q = road.punkt(s, PARK_D);
  car.radDreh += (Math.hypot(q.x - car.x, q.z - car.z)) / 0.41;
  car.x = q.x; car.z = q.z; car.th = q.winkel; car.s = s;
  autoZeigen(0);
}
function vorfahrenFehler(st, text) {
  st.fehl++; S.ketten.fehler++;
  info(text, false);
  ton.falsch();
  st.f = 0; st.gedrueckt = false;
  ton.startMotor();
  setzeAutoSanft(parkS);
}
/* Eingaben im Minispiel */
input.on('aktion', () => {
  if (S.cine?.skip) { cineSkip(); return; }
  const st = S.ketten?.step;
  if (S.phase !== 'ketten' || !st || st.zustand !== 'spiel' || S.cine) return;
  const k = wirkungFuer(st.wer);
  if (st.typ === 'ueberwerfen') {
    const off = Math.abs(st.p - st.zc);
    if (off <= st.zw / 2) {
      gls.raeder[st.rad].kette.stufe(1);
      ton.klirren();
      schrittFertig(st, Math.max(8, Math.round(25 - (off / (st.zw / 2)) * 9 - st.fehl * 4)), 'Kette liegt drauf!');
    } else {
      st.fehl++; S.ketten.fehler++;
      info('Daneben! Die Kette fliegt in den Schnee.', false);
      ton.falsch();
      if (st.wer === 'Dani' && Math.random() < 0.6) { daniVerletzt('werfen'); return; }
      neueZone(st, k);
    }
  } else if (st.typ === 'spannen') {
    st.f += k.kraft;
    ton.klick();
    figuren[st.wer].p.t += 0.2;
    if (st.f >= 1) {
      gls.raeder[st.rad].kette.stufe(3);
      schrittFertig(st, clamp(Math.round(25 - (st.t - 1.8) * 3), 8, 25), 'Kette gespannt!');
    }
  }
});

/* ---------- Dani verletzt sich, der Notarzt kommt ---------- */
function daniVerletzt(art, nachSchritt = false) {
  const K = S.ketten;
  S.dani++;
  const st = K.step;
  miniWeg();
  const dani = figuren.Dani;
  if (art === 'fahrer') {
    const p = carLokal(1.6, 0, 0.9);
    stelle('Dani', p.x, p.z, car.th - Math.PI / 2, 'aua');
    sprich('Dani', DANI_FAHRER_AUA, 2.6);
  } else {
    dani.pose = 'aua';
    sprich('Dani', DANI_AUA[(S.dani - 1) % DANI_AUA.length], 2.6);
  }
  ton.aua();
  rotBlitz();
  S.kamera.shake = 0.8;
  const hand = new THREE.Vector3(dani.x, dani.p.root.position.y + 1.2, dani.z);
  for (let i = 0; i < 50; i++) fx.blut.emit(hand.x, hand.y, hand.z, (Math.random() - 0.5) * 3, Math.random() * 3.5, (Math.random() - 0.5) * 3);
  blutFleck(dani.x, dani.z);
  banner(`🩸 Dani hat sich verletzt!<small>${S.dani}. Mal – der Notarzt ist unterwegs.</small>`, 2.4);
  const seite = Math.sign((dani.x - car.x) * Math.cos(car.th) - (dani.z - car.z) * Math.sin(car.th)) || 1;
  kino(new THREE.Vector3(dani.x, 0, dani.z).add(carRichtung(3.2, seite * 2.6)).setY(dani.p.root.position.y + 1.9), hand, 3);
  if (S.polizeiDa) spaeter(1.6, () => sprich('👮 Polizei', POLIZEI.dani, 2.4, 'Polizist'));
  S.cine = { typ: 'notarzt', skip: true, ende: () => {
    /* nach der Behandlung geht es weiter */
    figuren.Dani.pose = 'stehen';
    figuren.Dani.nachPose = 'stehen';
    if (nachSchritt) { miniWeg(); naechsterSchritt(); return; }
    if (st) {
      st.zustand = 'warte'; st.t = -0.3;
      const [wx, wz] = st.rad >= 0 ? RAD_LOKAL[st.rad] : [1, 0];
      if (st.rad >= 0) {
        const sx = Math.sign(wx);
        const platz = carLokal(wx + sx * 0.8, 0, wz + 0.1);
        geheZu('Dani', platz.x, platz.z, { pose: st.typ === 'spannen' ? 'kraft' : 'knien', blick: car.th + (sx > 0 ? -Math.PI / 2 : Math.PI / 2) });
        radKamera(st.rad);
      }
    }
  } };
  const verbaende = ['hand', 'kopf', 'arm', 'nase'];
  const ablauf = [];
  const ankunftS = parkS + 9;
  ablauf.push([1.6, () => {}]);
  if (!S.notarztDa) {
    ablauf.push([6.2, () => {
      notarztWagen.group.visible = true;
      notarztWagen.blaulicht = true;
      ton.sirene(true);
      Object.assign(notarztFz, { s: parkS - 90, d: -1.9, zielS: ankunftS, vmax: 22, rueck: false, dann: null });
      kino(carLokal(-3.0, 3.8, 17), carLokal(1.4, 0.8, 0), 2);
    }]);
  }
  ablauf.push([0.1, () => {
    S.notarztDa = true;
    ton.sirene(false);
    const w = road.punkt(ankunftS - 3.5, -3.2);
    stelle('Notarzt', w.x, w.z, car.th, 'stehen');
    const ziel = new THREE.Vector3(dani.x + Math.sin(car.th) * 0.9, 0, dani.z + Math.cos(car.th) * 0.9);
    geheZu('Notarzt', ziel.x, ziel.z, { pose: 'behandeln', blick: car.th + Math.PI, speed: 2.6 });
    figuren.Dani.pose = 'sitzen'; figuren.Dani.nachPose = 'sitzen';
    figuren.Dani.blick = car.th;
  }]);
  ablauf.push([2.6, () => {}]);
  ablauf.push([2.2, () => {
    figuren.Dani.p.verband[verbaende[Math.min(3, S.dani - 1)]].visible = true;
    sprich('🚑 Notarzt', NOTARZT[Math.min(NOTARZT.length - 1, S.dani - 1)], 3, 'Notarzt');
    punkte(-20, 'notarzt', new THREE.Vector3(dani.x, dani.p.root.position.y + 2, dani.z));
  }]);
  ablauf.push([1.2, () => {
    const w = road.punkt(ankunftS - 3.5, -3.2);
    geheZu('Notarzt', w.x, w.z, { blick: car.th + Math.PI / 2, speed: 2.4, dann: () => verstecke('Notarzt') });
    figuren.Dani.pose = 'stehen';
  }]);
  S.cine.ablauf = ablauf;
  S.cine.schritt = -1;
  S.cine.rest = 0;
  zeigeSkip(true);
}
function blutFleck(x, z) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(150,8,12,.9)';
  for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(32 + (Math.random() - 0.5) * 34, 32 + (Math.random() - 0.5) * 34, 3 + Math.random() * 8, 0, Math.PI * 2); g.fill(); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, welt.boden(x, z, car.idx) + 0.02, z);
  scene.add(m);
  S.blutMeshes.push(m);
}

/* ---------- Kino-Abläufe (überspringbar) ---------- */
function cineUpdate(dt) {
  const c = S.cine;
  if (!c || !c.ablauf) return;
  c.rest -= dt;
  while (c.rest <= 0 && c.ablauf) {
    c.schritt++;
    if (c.schritt >= c.ablauf.length) { cineFertig(); return; }
    const [dauer, fn] = c.ablauf[c.schritt];
    fn();
    c.rest += dauer;
  }
}
function cineSkip() {
  const c = S.cine;
  if (!c || !c.ablauf) return;
  for (let i = c.schritt + 1; i < c.ablauf.length; i++) c.ablauf[i][1]();
  alleAnsZiel();
  cineFertig();
}
function cineFertig() {
  const c = S.cine;
  S.cine = null;
  zeigeSkip(false);
  ton.sirene(false);
  if (c && c.ende) c.ende();
}
function zeigeSkip(an) { $('skip').hidden = !an; document.body.classList.toggle('kino', an); }
$('skip').addEventListener('click', () => cineSkip());

/* ---------- Polizei kommt ---------- */
function polizeiKommt() {
  miniWeg();
  S.polizeiDa = true;
  polizeiAuto.blaulicht = true;
  Object.assign(polizeiFz, { s: parkS - 80, d: PARK_D, zielS: parkS - 13, vmax: 22, rueck: false });
  verstecke('Polizist');
  laser.visible = false;
  S.cine = { typ: 'polizei', skip: true, ende: () => { polizeiAuto.blaulicht = true; naechsterSchritt(); } };
  S.cine.ablauf = [
    [0.1, () => { kino(carLokal(-2.5, 2.4, -6.5), carLokal(0, 1.2, -16), 2); banner('🚓 Die Polizei kommt!', 2); ton.hupe(); }],
    [5.0, () => {}],
    [0.1, () => {
      const t = road.punkt(parkS - 11.5, PARK_D + 1.3);
      stelle('Polizist', t.x, t.z, car.th, 'stehen');
      const z = road.punkt(parkS - 5.5, -0.7);
      geheZu('Polizist', z.x, z.z, { blick: car.th + 0.4, speed: 1.6 });
      kino(carLokal(3.5, 2.0, -3.0), carLokal(0, 1.3, -8), 2);
    }],
    [3.2, () => { sprich('👮 Polizei', POLIZEI.ankunft, 3.4, 'Polizist'); }],
    [2.6, () => { sprich('Gabor', SPRUECHE.Gabor[4], 2.4, 'Gabor'); }],
    [1.0, () => {}],
  ];
  S.cine.schritt = -1; S.cine.rest = 0;
  zeigeSkip(true);
}

/* ---------- Kettenkontrolle durch die Polizei ---------- */
function kettenKontrolle() {
  miniWeg();
  const K = S.ketten;
  const schnitt = K.radPunkte.reduce((a, b) => a + b, 0) / 4;
  const gut = schnitt >= 55;
  S.cine = { typ: 'kontrolle', skip: true, ende: etappe3 };
  S.cine.ablauf = [
    [0.1, () => {
      for (const n of ['Alex', 'Dani', 'Matze']) {
        if (!figuren[n].sichtbar) { const p = carLokal(1.4, 0, 0.6); stelle(n, p.x, p.z, car.th - Math.PI / 2); }
        figuren[n].pose = 'stehen';
      }
      const p = carLokal(1.6, 0, 2.4);
      geheZu('Polizist', p.x, p.z, { blick: car.th - Math.PI / 2 - 0.6, speed: 1.6, pose: 'zeigen' });
      kino(carLokal(4.8, 1.6, 4.2), carLokal(0.6, 0.5, 1.5), 2);
    }],
    [3.2, () => {
      sprich('👮 Polizei', gut ? POLIZEI.gut : POLIZEI.mittel, 3.2, 'Polizist');
      punkte(gut ? 50 : 20, 'kontrolle', polizistKopf());
      if (gut) ton.jubel();
      for (const n of ['Alex', 'Dani', 'Matze']) figuren[n].pose = gut ? 'jubeln' : 'stehen';
    }],
    [3.4, () => {
      if (S.kunst.length) {
        const k = S.kunstMeshes[S.kunstMeshes.length - 1];
        /* Gabor stellt sich stolz neben sein Werk, die Kamera schaut von der Straße darauf */
        const neben = road.punkt(k.s + 1.4, HW - 0.7);
        geheZu('Gabor', neben.x, neben.z, { blick: neben.winkel + Math.PI / 2, pose: 'jubeln', speed: 2 });
        const kp = road.punkt(k.s - 0.6, HW - 3.4);
        kino(new THREE.Vector3(kp.x, kp.y + 2.1, kp.z), k.mesh.position.clone().add(new THREE.Vector3(0, -0.1, 0)), 2.2);
        sprich('Gabor', `${SPRUECHE.GaborKunst} „${S.kunst[S.kunst.length - 1]}“`, 2.6, 'Gabor');
      }
    }],
    [S.kunst.length ? 2.6 : 0.1, () => { $('blende').classList.add('an'); }],
    [0.6, () => {}],
  ];
  S.cine.schritt = -1; S.cine.rest = 0;
  zeigeSkip(true);
}
/* Richtung relativ zum Auto: vorwärts f, links l */
function carRichtung(f, l) { return new THREE.Vector3(Math.sin(car.th) * f + Math.cos(car.th) * l, 0, Math.cos(car.th) * f - Math.sin(car.th) * l); }

/* ---------- Gabor malt ---------- */
function gabors(dt, K) {
  const gab = figuren.Gabor;
  if (K.gabor) {
    const g = K.gabor;
    g.t += dt;
    const prog = Math.min(1, g.t / g.dauer);
    if (g.zeichnen - prog < -0.02 || prog >= 1) { g.zeichnen = prog; zeichneKunst(g, prog); }
    /* Strahl */
    if (prog < 1 && g.t > 0.4) {
      const fwd = carRichtungSeite();
      const start = new THREE.Vector3(gab.x + fwd.x * 0.22, gab.p.root.position.y + 0.86, gab.z + fwd.z * 0.22);
      const ziel = g.mesh.position;
      for (let i = 0; i < 3; i++) {
        const t = 0.55 + Math.random() * 0.1;
        fx.pipi.emit(start.x, start.y, start.z, (ziel.x - start.x) / t + (Math.random() - 0.5) * 0.3, (ziel.y - start.y) / t + 4.4 * t, (ziel.z - start.z) / t + (Math.random() - 0.5) * 0.3, { l: t });
      }
    }
    if (prog >= 1 && !g.fertig) {
      g.fertig = true;
      gab.pose = 'stehen';
      $('foto-links').hidden = true;
      kit.toast(`🎨 Gabors Werk: „${g.titel}“${g.foto ? '' : ' – kein Foto gemacht!'}`, 2600);
      if (Math.random() < 0.5) sprich('Gabor', SPRUECHE.GaborKunst, 2, 'Gabor');
      /* Polizei schaut zu */
      if (S.polizeiDa && !S.cine && Math.random() < 0.6) {
        spaeter(0.6, () => { sprich('👮 Polizei', POLIZEI.kunst, 3.2, 'Polizist'); punkte(-40, 'strafe', polizistKopf()); ton.hupe(); });
      }
      K.gabor = null;
      K.gaborNaechstes = 15 + Math.random() * 9;
    }
    return;
  }
  K.gaborNaechstes -= dt;
  K.sprueche -= dt;
  if (K.sprueche < 0 && !S.cine) { K.sprueche = 11 + Math.random() * 8; sprich('Gabor', zufallAus(SPRUECHE.Gabor), 2.6, 'Gabor'); }
  if (K.gaborNaechstes > 0 || S.cine || gab.ziel) return;
  /* neues Bild in die Schneewand neben der Straße */
  const nr = S.kunst.length;
  const bildDef = GABOR_BILDER[(K.kunstIdx + nr) % GABOR_BILDER.length];
  const ks = parkS - 6 - nr * 2.5;
  /* genau auf die schräge Innenseite des Schneewalls legen (der Wall ist unterschiedlich hoch) */
  const U0 = 0.42;
  const wand = road.punkt(ks, HW + U0);
  const wandH = welt.wallHoehe(HW + U0, ks, 1);
  const neigung = Math.atan2(welt.wallHoehe(HW + 0.75, ks, 1) - welt.wallHoehe(HW + 0.05, ks, 1), 0.7);
  const c = document.createElement('canvas'); c.width = 256; c.height = 192;
  const tex = new THREE.CanvasTexture(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.2), new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, roughness: 0.6 }));
  m.position.set(wand.x + wand.tz * 0.05, wand.y + wandH + 0.05, wand.z - wand.tx * 0.05);
  m.rotation.order = 'YXZ';
  m.rotation.set(-(Math.PI / 2 - neigung), wand.winkel + Math.PI / 2, 0);   /* Vorderseite zur Straße */
  scene.add(m);
  S.kunstMeshes.push({ mesh: m, tex, canvas: c, s: ks });
  S.kunst.push(bildDef.titel);
  K.gabor = { t: 0, dauer: 5.5, zeichnen: 0, def: bildDef, titel: bildDef.titel, canvas: c, tex, mesh: m, foto: false, fertig: false };
  const stand = road.punkt(ks, HW - 0.55);
  geheZu('Gabor', stand.x, stand.z, { pose: 'pinkeln', blick: wand.winkel - Math.PI / 2, speed: 1.4, dann: () => { ton.pinkeln(5); } });
  if (Math.random() < 0.7) sprich('Gabor', SPRUECHE.Gabor[1], 2.4, 'Gabor');
  /* Foto-Knopf mit Vorschau */
  const box = $('foto-links');
  box.innerHTML = '';
  input.touchButtons(box, [{ action: 'foto', label: '📸', title: 'Foto von Gabors Kunst (F)' }]);
  box.hidden = false;
}
function carRichtungSeite() { const r = road.punkt(parkS); return { x: -r.tz, z: r.tx }; }
function zeichneKunst(g, prog) {
  const c = g.canvas, ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.strokeStyle = 'rgba(236,168,0,.95)';
  ctx.fillStyle = 'rgba(236,168,0,.95)';
  ctx.shadowColor = 'rgba(110,70,0,.6)'; ctx.shadowBlur = 5;
  ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (g.def.text) {
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, c.width * prog, c.height); ctx.clip();
    ctx.font = 'bold 54px "Comic Sans MS", "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
    g.def.text.split('\n').forEach((z, i) => ctx.fillText(z, 128, 80 + i * 64));
    ctx.restore();
  } else {
    const linien = g.linien || (g.linien = g.def.linien());
    const len = (l) => l.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0), 0);
    const gesamt = linien.reduce((a, l) => a + len(l), 0);
    let rest = gesamt * prog;
    const W = c.width, H = c.height, sx = (x) => 24 + x * (W - 48), sy = (y) => 10 + y * (H - 20);
    for (const l of linien) {
      if (rest <= 0) break;
      ctx.beginPath(); ctx.moveTo(sx(l[0][0]), sy(l[0][1]));
      for (let i = 1; i < l.length; i++) {
        const d = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]);
        if (rest < d) { const t = rest / d; ctx.lineTo(sx(lerp(l[i - 1][0], l[i][0], t)), sy(lerp(l[i - 1][1], l[i][1], t))); rest = 0; break; }
        ctx.lineTo(sx(l[i][0]), sy(l[i][1])); rest -= d;
      }
      ctx.stroke();
    }
  }
  g.tex.needsUpdate = true;
}
input.on('foto', () => {
  const g = S.ketten?.gabor;
  if (S.phase !== 'ketten' || !g || g.foto) return;
  g.foto = true;
  S.fotos++;
  weissBlitz();
  ton.foto();
  punkte(25, 'foto');
  kit.toast(`📸 Kunstfoto: „${g.titel}“ +25`, 1800);
  $('foto-links').hidden = true;
});

/* ===================================================================================
   Etappe 2 (mit Ketten) und Ziel
   =================================================================================== */
function etappe3() {
  $('blende').classList.add('an');
  S.ketten.step = null;
  /* malt Gabor noch, wird sein Bild fertig (ohne Foto-Knopf in der Fahrt) */
  const g = S.ketten.gabor;
  if (g) { zeichneKunst(g, 1); S.ketten.gabor = null; figuren.Gabor.pose = 'stehen'; }
  for (const n of FREUNDE) verstecke(n);
  verstecke('Notarzt');
  car.ketten = true;
  gls.raeder.forEach((r) => r.kette.stufe(3));
  setzeAuto(parkS, PARK_D);
  S.anrufPlan = [{ s: parkS + 70, art: 'ende' }];
  $('etappe').textContent = `⛓️ Etappe 2 · mit Ketten · ${fahrer()}`;
  setPhase('fahrt3');
  S.kamera.modus = 'fahrt';
  kam.init = false;
  notarztWagen.blaulicht = false;
  polizeiAuto.blaulicht = false;
  ton.startMotor();
  welt.flocken.staerke = 0.5;
  spaeter(0.3, () => $('blende').classList.remove('an'));
  banner('⛓️ Ketten drauf – weiter nach Fiss!<small>Mit Schneeketten sind höchstens 50 km/h erlaubt.</small>', 3);
  /* der Notarzt fährt sicherheitshalber hinterher */
  if (S.notarztDa) { notarztWagen.group.visible = true; Object.assign(notarztFz, { s: parkS - 25, d: PARK_D, zielS: null }); S.notarztFolgt = true; }
}
function imZiel() {
  anrufEnde();
  setPhase('ziel');
  kit.setState('play');
  $('hud').hidden = false;
  S.zielZeit = 0;
  ton.jubel();
  banner('🏔️ Geschafft! Gregors Hütte!', 3);
  for (const [i, n] of FREUNDE.entries()) {
    const st = carLokal(n === 'Gabor' || n === 'Matze' ? -1.0 : 1.0, 0, i % 2 ? -0.9 : 0.4);
    stelle(n, st.x, st.z, car.th);
    const z = carLokal(i < 2 ? 2.4 : -2.4, 0, 3.6 + (i % 2) * 1.3);
    geheZu(n, z.x, z.z, { pose: n === 'Gabor' ? 'stehen' : 'jubeln', blick: car.th });
  }
  ton.tuer();
  const g = road.punkt(Math.min(road.L - 6, car.s + 7), -1.6);
  geheZu('Gregor', g.x, g.z, { pose: 'winken', blick: car.th + Math.PI, speed: 1.6 });
  spaeter(1.5, () => sprich('Gregor', 'Servus Burschen! Endlich! I hab eh gsagt, Ketten braucht\'s ned!', 3.4, 'Gregor'));
  spaeter(4.6, beenden);
  /* von schräg hinten: Auto, Freunde, Gregor und seine Hütte im Bild */
  kino(carLokal(-2.2, 2.9, -6.5), carLokal(2.6, 1.3, 6.5), 1.6);
}
function beenden() {
  const sek = Math.round(S.zeit);
  const bonus = Math.max(0, Math.round((420 - sek) * 0.5));
  punkte(bonus, 'zeit');
  const total = Math.max(0, Math.round(S.punkte));
  const P = (k) => S.posten[k] || { summe: 0, anzahl: 0 };
  const zeilen = [
    ['🚙 Gefahrene Strecke', P('strecke').summe],
    ['⛓️ Schneeketten montiert', P('ketten').summe],
    [`👮 Kettenkontrolle`, P('kontrolle').summe],
    [`📸 Kunstfotos von Gabor (${S.fotos} von ${S.kunst.length})`, P('foto').summe],
    [`📞 Gregor abgehoben (${P('gregor').anzahl}×)`, P('gregor').summe],
    [`⏱️ Zeitbonus (${sek} s)`, bonus],
    [`💥 Schneewand gestreift (${P('wand').anzahl}×)`, P('wand').summe],
    [`🚓 Organmandate (${P('strafe').anzahl}×)`, P('strafe').summe],
    [`🚑 Notarzt für Dani (${S.dani}×)`, P('notarzt').summe],
  ];
  const ul = $('ergebnis');
  ul.innerHTML = '';
  for (const [t, v] of zeilen) {
    const li = document.createElement('li');
    li.innerHTML = '<span></span><span></span>';
    li.children[0].textContent = t; li.children[1].textContent = `${v > 0 ? '+' : ''}${v}`;
    ul.appendChild(li);
  }
  const li = document.createElement('li');
  li.className = 'summe';
  li.innerHTML = `<span>🏆 Punkte</span><span>${total}</span>`;
  ul.appendChild(li);
  $('ende-text').textContent = `${S.dani === 1 ? 'Dani hat nur einen Verband' : `Dani hat ${S.dani} Verbände`}, Gabor hat ${S.kunst.length} ${S.kunst.length === 1 ? 'Kunstwerk' : 'Kunstwerke'} hinterlassen – und die Kasspatzln sind kalt.`;
  storage.saveScore({ points: total, seconds: sek });
  rekordZeigen(total);
  sound.gewonnen();
  anrufEnde();
  setPhase('ende');
  for (const b of blasen) b.rest = 0;
  kit.show('ende');
  S.kamera.modus = 'kino';
}
async function rekordZeigen(neu) {
  try {
    const scores = await storage.getScores();
    const best = Math.max(neu || 0, ...scores.map((s) => s.points || 0));
    if (best > 0) $('rekord').textContent = `🏆 Dein Rekord: ${best} Punkte`;
  } catch { /* offline */ }
}

/* ===================================================================================
   Schleife
   =================================================================================== */
const loop = createLoop({ update, render });
function update(dt) {
  S.t += dt;
  const spiel = !['menu', 'rollen', 'ende'].includes(S.phase);
  if (spiel) S.zeit += dt;
  /* Zeitgeber */
  if (S.timer.length) {
    const fertig = [];
    for (const t of S.timer) { t.t -= dt; if (t.t <= 0) fertig.push(t); }
    if (fertig.length) { S.timer = S.timer.filter((t) => t.t > 0); fertig.forEach((t) => t.fn()); }
  }
  if (S.phase === 'fahrt1' || S.phase === 'glatt' || S.phase === 'fahrt3') {
    if (S.cine && S.cine.typ === 'stecken') { const r = fahrPhysik(dt); autoZeigen(dt, r.vl, r.schlupf, false); } else fahrtUpdate(dt);
    if (S.notarztFolgt && S.phase === 'fahrt3') { notarztFz.s = Math.max(notarztFz.s, car.s - 22); notarztFz.speed = Math.hypot(car.vx, car.vz); }
  } else if (S.phase === 'ziel') {
    const r = fahrPhysik(dt); autoZeigen(dt, r.vl, r.schlupf, false);
  } else if (S.phase === 'ketten') kettenUpdate(dt);
  else if (S.phase === 'menu' || S.phase === 'rollen') autoZeigen(dt * 0);
  cineUpdate(dt);
  /* Anruf läuft ab */
  if (S.anruf) { S.anruf.rest -= dt; if (S.anruf.rest <= 0) anrufEnde(true); }
  fahrzeugeUpdate(dt);
  figurenUpdate(dt);
  for (const f of Object.values(fx)) f.update(dt);
  welt.update(dt);
  if (welt.kamin && Math.random() < dt * 3) fx.rauch.emit(welt.kamin.x, welt.kamin.y, welt.kamin.z, 0.6 + Math.random() * 0.4, 0.8, (Math.random() - 0.5) * 0.3);
  kameraUpdate(dt);
  welt.schneeUpdate(dt, camera.position.x, camera.position.y, camera.position.z);
  welt.sonneFolgen(gls.group.position.x, gls.group.position.y, gls.group.position.z);
  if (spiel && quality) quality.frame(dt);
  overlayUpdate(dt);
}
/* Platz unter der oberen Reihe (Anzeigen links, Leiste rechts): Namen und Blasen bleiben darunter */
function obereReihe() {
  let unten = 0;
  for (const el of [$('hud'), document.querySelector('.gt-bar')]) {
    if (!el || el.hidden) continue;
    const r = el.getBoundingClientRect();
    if (r.height) unten = Math.max(unten, r.bottom);
  }
  return unten + 6;
}
const ueberlappt = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
function overlayUpdate(dt) {
  const oben = obereReihe();
  /* Namen nur beim Kettenaufziehen und im Ziel */
  const namen = S.phase === 'ketten' || S.phase === 'ziel';
  for (const [name, f] of Object.entries(figuren)) {
    const el = namensSchilder[name];
    if (!namen || !f.sichtbar) { el.hidden = true; continue; }
    const v = bild(new THREE.Vector3(f.x, f.p.root.position.y + PERSONEN[name].groesse + 0.25, f.z));
    if (!v) { el.hidden = true; continue; }
    el.hidden = false;
    el.style.left = `${v.x}px`; el.style.top = `${Math.max(v.y, oben + el.offsetHeight)}px`;
    const verb = name === 'Dani' && S.dani ? ` 🩹${S.dani > 1 ? '×' + S.dani : ''}` : '';
    if (el.dataset.t !== name + verb) { el.dataset.t = name + verb; el.textContent = (name === 'Polizist' ? '👮 Polizei' : name === 'Notarzt' ? '🚑 Notarzt' : name) + verb; }
  }
  /* Blasen weichen dem Banner, der Anruf-Karte, Hinweisen (Toast) und einander aus */
  const belegt = [];
  for (const e of [$('banner'), $('anruf'), ...document.querySelectorAll('.gt-toast.gt-show')]) {
    const r = e.hidden ? null : e.getBoundingClientRect();
    if (r && r.height) belegt.push(r);
  }
  for (let i = blasen.length - 1; i >= 0; i--) {
    const b = blasen[i];
    b.rest -= dt;
    if (b.rest <= 0) { b.el.remove(); blasen.splice(i, 1); continue; }
    let pos;
    if (b.figur === 'auto') pos = gls.group.position.clone().add(new THREE.Vector3(0, 2.6, 0));
    else if (figuren[b.figur]?.sichtbar) { const f = figuren[b.figur]; pos = new THREE.Vector3(f.x, f.p.root.position.y + PERSONEN[b.figur].groesse + 0.7, f.z); } else pos = gls.group.position.clone().add(new THREE.Vector3(0, 2.6, 0));
    const v = bild(pos);
    if (!v) { b.el.style.display = 'none'; continue; }
    b.el.style.display = '';
    const w = b.el.offsetWidth / 2 + 8, h = b.el.offsetHeight;
    const x = clamp(v.x, w, innerWidth - w);
    let y = clamp(v.y, oben + h + 4, kit.viewport.height - 20);
    for (let n = 0; n < 4; n++) {
      const r = { left: x - w, right: x + w, top: y - h, bottom: y + 8 };
      const im = belegt.find((o) => ueberlappt(r, o));
      if (!im) break;
      y = Math.min(im.bottom + h + 12, kit.viewport.height - 20);
    }
    belegt.push({ left: x - w, right: x + w, top: y - h, bottom: y + 8 });
    b.el.style.left = `${x}px`;
    b.el.style.top = `${y}px`;
  }
}
function render() {
  if (!renderer) return;
  renderer.render(scene, camera);
}

/* ---------- Größe ---------- */
kit.viewport.onResize((v) => {
  if (!renderer) return;
  renderer.setSize(v.width, v.height, false);
  camera.aspect = v.width / Math.max(1, v.height);
  camera.fov = camera.aspect < 1 ? 72 : 55;
  camera.updateProjectionMatrix();
  const pr = renderer.getPixelRatio();
  const scale = (v.height * pr) / (2 * Math.tan((camera.fov * Math.PI) / 360));
  for (const f of Object.values(fx)) f.mat.uniforms.scale.value = scale;
  welt.flocken.mat.uniforms.scale.value = scale;
  loop.renderOnce();
});

/* ---------- Eingaben ---------- */
input.touchButtons($('steuer-links'), [{ action: 'links', label: '◀', title: 'links lenken' }, { action: 'rechts', label: '▶', title: 'rechts lenken' }]);
input.touchButtons($('steuer-rechts'), [{ action: 'runter', label: '▼', title: 'Bremse' }, { action: 'hoch', label: '▲', title: 'Gas' }]);
addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'KeyF') { input.press('foto', 'key:F'); input.release('foto', 'key:F'); }
  if (e.code === 'KeyJ' || e.code === 'KeyY') anrufAntwort(true);
  if (e.code === 'KeyN') { if (S.anruf?.abgehoben) anrufEnde(); else anrufAntwort(false); }
  const h = HAKEN_CODE[e.code];
  if (h != null && S.phase === 'ketten' && S.ketten?.step?.typ === 'einhaken' && S.ketten.step.zustand === 'spiel') { e.preventDefault(); hakenTreffer(h); }
});
input.on('aktion', () => { if (S.phase === 'menu' && !document.querySelector('[data-screen="start"]').hidden) starten(); });
document.querySelector('[data-action="start"]').addEventListener('click', starten);
document.querySelector('[data-action="abfahrt"]').addEventListener('click', abfahrt);
document.querySelector('[data-action="nochmal"]').addEventListener('click', () => { menuSzene(); starten(); });

/* ---------- Zugang für den Durchspiel-Test (tools/spieltests/schneeketten.js) – ändert nichts am Spiel ---------- */
window.SPIEL = {
  loop,
  strecke: { laser: S_LASER, eis: S_EIS, radar: S_RADAR, ziel: S_ZIEL, laenge: road.L },
  state: () => ({
    phase: S.phase, punkte: Math.round(S.punkte), s: car.s, kmh: Math.round(Math.hypot(car.vx, car.vz) * 3.6), d: car.d,
    schritt: S.ketten?.step ? { typ: S.ketten.step.typ, rad: S.ketten.step.rad, wer: S.ketten.step.wer, zustand: S.ketten.step.zustand, haken: S.ketten.step.haken } : null,
    kettenFertig: S.ketten?.fertig || 0, dani: S.dani, kunst: S.kunst.length, fotos: S.fotos, cine: S.cine?.typ || null,
    rollen: S.rollen, anruf: S.anruf ? (S.anruf.abgehoben ? 'spricht' : 'klingelt') : null, posten: S.posten, ketten: car.ketten, polizei: S.polizeiDa,
    gabor: !!S.ketten?.gabor,
  }),
  set autopilot(v) { S.autopilot = v; },
  rollen(r) { S.naechsteRollen = r; },
  setzeAuto(s, d = 1.6) { setzeAuto(s, d); car.idx = Math.round(s); S.maxS = Math.max(S.maxS, s); },
  tempo(v) { car.vx = Math.sin(car.th) * v; car.vz = Math.cos(car.th) * v; },
  /* aktuellen Minispiel-Schritt lösen: gut = im grünen Bereich */
  loese() {
    const st = S.ketten?.step;
    if (!st || st.zustand !== 'spiel') return false;
    if (st.typ === 'ueberwerfen') { st.phase = Math.asin(clamp((st.zc - 0.5) / 0.48, -1, 1)); st.p = st.zc; input.press('aktion', 'test'); input.release('aktion', 'test'); return true; }
    if (st.typ === 'einhaken') { hakenTreffer(st.haken); return true; }
    if (st.typ === 'spannen') { st.f = 1 - 0.001; input.press('aktion', 'test'); input.release('aktion', 'test'); return true; }
    if (st.typ === 'vorfahren') { st.f = st.zc; st.gedrueckt = true; return true; }
    return false;
  },
  daneben() {
    const st = S.ketten?.step;
    if (!st || st.typ !== 'ueberwerfen' || st.zustand !== 'spiel') return false;
    st.p = st.zc > 0.5 ? 0.02 : 0.98; st.phase = Math.asin(clamp((st.p - 0.5) / 0.48, -1, 1));
    input.press('aktion', 'test'); input.release('aktion', 'test');
    return true;
  },
  skip: () => cineSkip(),
  anruf: (art = 'ketten') => gregorRuftAn(art),
  gaborJetzt() { if (S.ketten) S.ketten.gaborNaechstes = 0; },
  kamera: () => ({ x: camera.position.x, y: camera.position.y, z: camera.position.z }),
  kino: (von, nach) => kino(new THREE.Vector3(...von), new THREE.Vector3(...nach), 60),
  strassenPunkt: (s, d) => road.punkt(s, d),
  kunstwerke: () => (S.kunstMeshes || []).map((k) => ({ s: k.s, x: k.mesh.position.x, y: k.mesh.position.y, z: k.mesh.position.z, sichtbar: k.mesh.visible && !!k.mesh.parent })),
};

/* ---------- Start ---------- */
menuSzene();
setPhase('menu');
kit.show('start');
rekordZeigen(0);
loop.start();
