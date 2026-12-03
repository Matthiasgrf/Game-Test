/* Känguru-Training – Spiellogik (Regeln: docs/GAME_STANDARD.md).

   Echte Aufgaben aus dem Känguru-Wettbewerb der Mathematik, Klassenstufen 3 und 4 (2010–2026, aufgaben.js).
   Ein Känguru hüpft auf einem Pfad durchs Outback von Stein zu Stein; jeder Stein ist eine Aufgabe.
     Training:   12 Aufgaben (je 4 mit 3, 4 und 5 Punkten) aus allen Jahren, neue Aufgaben zuerst
     Wettbewerb: alle 24 Aufgaben eines Jahres in der Original-Reihenfolge
   Punkte wie beim echten Wettbewerb: Startpunkte = Anzahl der Aufgaben, richtig +3/4/5, falsch −¼ davon,
   auslassen 0. Es zählt nur die erste Antwort; danach darf man weiter probieren oder die Lösung ansehen.
   Kängurusprung = die meisten Aufgaben hintereinander auf Anhieb richtig (beim Wettbewerb gibt es dafür ein T-Shirt).
   Leiste, Pause, Ton, Drehen-Hinweis und Speicher kommen aus dem Kit. */
import { startKit, createLoop, fitCanvas } from '../shared/kit/kit.js';
import { AUFGABEN, JAHRE, BILD_BREITE } from './aufgaben.js';

const $ = (id) => document.getElementById(id);
const canvas = $('szene');
const ctx = canvas.getContext('2d');
const BUCHSTABEN = ['A', 'B', 'C', 'D', 'E'];
const KAENGURU_TAG = new Date(2027, 3, 8);   // Donnerstag, 8. April 2027

/* ---------- Kit ---------- */
const kit = startKit({
  key: 'kaenguru',
  orientation: 'any',
  saveKey: 'kaenguru_v1',
  pause: () => { S.pausiertSeit = performance.now(); loop.pause(); },
  resume: () => { S.start += performance.now() - S.pausiertSeit; loop.resume(); },
  pauseButtons: [{ label: '↩ Aufhören und zur Auswahl', action: () => zurAuswahl() }],
});
const { sound, storage } = kit;

/* Spielstand: welche Aufgaben schon dran waren (Training nimmt zuerst neue) und welche Jahre geschafft sind */
let stand = (() => {
  const s = storage.loadProgress();
  return { gesehen: Array.isArray(s?.gesehen) ? s.gesehen : [], jahre: s?.jahre && typeof s.jahre === 'object' ? s.jahre : {} };
})();

/* ---------- Zustand ---------- */
const S = {
  phase: 'menu',        // menu | hop | frage | ende | ansehen
  modus: 'training',    // training | wettbewerb
  jahr: null,
  runde: [],            // Aufgaben der Runde
  antworten: [],        // je Aufgabe { erste, status: richtig|falsch|ausgelassen, fertig }
  index: -1,            // aktuelle Aufgabe
  viertel: 0,           // Punkte in Vierteln (24 Punkte = 96)
  sprung: 0, besterSprung: 0,
  start: 0, pausiertSeit: 0,
  pos: 0,               // Känguru steht auf Knoten pos (0 = Start, 1…n Aufgaben, n+1 = Ziel)
  hop: null,            // { von, nach, t, hoehe }
  warte: 0,             // kurze Pause nach der Landung, bevor die Aufgabe aufgeht
  zeit: 0,
  schwebe: [],          // aufsteigende Punkte-Zahlen
  zoom: false,
};
let view = { width: 1, height: 1, dpr: 1 };
let L = null;           // Layout: Knoten, Radius, Horizont
let hintergrund = null; // vorgezeichnete Landschaft (Offscreen-Canvas)
let FONT = '';          // Schrift des Kits, für Texte auf der Canvas

const punkteText = (v) => (v % 4 === 0 ? String(v / 4) : (v / 4).toLocaleString('de-DE', { minimumFractionDigits: 2 }));
const zeitText = (s) => (s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} min` : `${s} s`);
const sekunden = () => Math.max(1, Math.round((performance.now() - S.start) / 1000));

/* ---------- Runde zusammenstellen ---------- */
function mischen(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function trainingsRunde() {
  const gesehen = new Set(stand.gesehen);
  return ['A', 'B', 'C'].flatMap((g) => {
    let pool = AUFGABEN.filter((a) => a.nr[0] === g && !gesehen.has(a.id));
    if (pool.length < 4) {
      /* alle Aufgaben dieser Gruppe schon gesehen: von vorn beginnen */
      stand.gesehen = stand.gesehen.filter((id) => !id.includes(`-${g}`));
      pool = AUFGABEN.filter((a) => a.nr[0] === g);
    }
    return mischen(pool.slice()).slice(0, 4);
  });
}

function starten(modus, jahr = null) {
  S.modus = modus;
  S.jahr = jahr;
  S.runde = modus === 'wettbewerb' ? AUFGABEN.filter((a) => a.jahr === jahr) : trainingsRunde();
  S.antworten = S.runde.map(() => ({ erste: null, status: null, fertig: false }));
  S.index = -1;
  S.viertel = S.runde.length * 4;        // Startpunkte = Anzahl der Aufgaben (24 bzw. 12)
  S.sprung = 0; S.besterSprung = 0;
  S.pos = 0; S.hop = null; S.warte = 0; S.schwebe = [];
  S.start = performance.now();
  layout();
  zeigeHud();
  kit.show(null);
  setPhase('hop');
  huepfen(1);
}

/* ---------- Ablauf ---------- */
function setPhase(phase) {
  S.phase = phase;
  kit.setState(phase === 'menu' ? 'menu' : phase === 'ende' || phase === 'ansehen' ? 'end' : 'play');
  /* Szene läuft nur beim Hüpfen flüssig, sonst langsam im Hintergrund (Akku) */
  loop.setMaxFps(phase === 'hop' ? 0 : 15);
  $('hud').hidden = phase === 'menu';
  document.documentElement.classList.toggle('kg-frage', phase === 'frage' || phase === 'ansehen');
}

function huepfen(nach) {
  const streak = Math.min(S.sprung, 10);
  S.hop = { von: S.pos, nach, t: 0, hoehe: 0.9 + streak * 0.14 };
  sound.beep(420 + streak * 30, 0.08, 'triangle', 0.12);
}

function gelandet() {
  S.pos = S.hop.nach;
  S.hop = null;
  sound.beep(260, 0.06, 'sine', 0.1);
  if (S.pos > S.runde.length) return beenden();
  S.warte = 0.25;
}

function frageZeigen(i, ansehen = false) {
  S.index = i;
  const a = S.runde[i];
  const ant = S.antworten[i];
  $('kopf-nr').textContent = a.nr;
  $('kopf-nr').dataset.g = a.nr[0];
  $('kopf-punkte').textContent = `${a.punkte} Punkte`;
  $('kopf-jahr').textContent = `Känguru ${a.jahr}`;
  $('kopf-zaehler').textContent = `Aufgabe ${i + 1} von ${S.runde.length}`;
  bildZeigen(a);
  $('antworten').innerHTML = '';
  BUCHSTABEN.forEach((b) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gt-option';
    btn.dataset.b = b;
    btn.textContent = b;
    btn.setAttribute('aria-label', `Antwort ${b}`);
    btn.addEventListener('click', () => antworten(b));
    $('antworten').appendChild(btn);
  });
  zeigeKnoepfe(ansehen ? 'ansehen' : 'offen');
  $('rueckmeldung').textContent = '';
  if (ansehen) {
    loesungMarkieren(a, ant.erste);
    $('rueckmeldung').textContent = ant.status === 'richtig' ? `✅ Richtig gelöst: (${a.loesung}).`
      : ant.status === 'falsch' ? `Richtig ist (${a.loesung}). Du hattest zuerst (${ant.erste}).`
        : `Ausgelassen. Richtig ist (${a.loesung}).`;
  }
  /* nächstes Bild schon laden */
  const next = S.runde[i + 1];
  if (next && !ansehen) { const im = new Image(); im.src = next.bild; }
  setPhase(ansehen ? 'ansehen' : 'frage');
  kit.show('frage');
  bildGroesse();
  const scr = document.querySelector('.kg-karte');
  if (scr) scr.scrollTop = 0;
}

function bildZeigen(a) {
  const img = $('bild');
  S.zoom = false;
  $('bildrahmen').classList.remove('kg-gross');
  $('lupe').setAttribute('aria-pressed', 'false');
  img.alt = `Aufgabe ${a.nr} aus dem Känguru-Wettbewerb ${a.jahr} (Klassenstufen 3 und 4)`;
  img.dataset.w = a.w;
  img.width = a.w; img.height = a.h;   // Platz reservieren, bevor das Bild geladen ist
  bildGroesse();
  img.src = a.bild;
  $('tipp-quer').hidden = !(kit.viewport.touch && !kit.viewport.landscape && kit.viewport.width < 520);
}

/* Gleiche Schriftgröße in allen Aufgaben: Breite im Verhältnis zur vollen Textbreite der Vorlage */
function bildGroesse() {
  const img = $('bild');
  const w = Number(img.dataset.w || BILD_BREITE);
  let prozent = (w / BILD_BREITE) * (S.zoom ? 200 : 100);
  /* Niedriger Bildschirm (Handy quer): Bild so weit verkleinern, dass Kopf, Bild und Antworten zusammen passen */
  const vp = kit.viewport;
  if (!S.zoom && vp.height < 560) {
    const rahmen = $('bildrahmen').clientWidth - 16;
    const hoehe = Math.max(90, vp.height - 285);
    const h = Number(img.height) || 300;
    if (rahmen > 0) prozent = Math.max(prozent * 0.7, Math.min(prozent, (hoehe * w / h) / rahmen * 100));
  }
  img.style.width = `${prozent.toFixed(2)}%`;
  img.style.height = 'auto';
}

function zoomen() {
  S.zoom = !S.zoom;
  $('bildrahmen').classList.toggle('kg-gross', S.zoom);
  $('lupe').setAttribute('aria-label', S.zoom ? 'Aufgabe kleiner zeigen' : 'Aufgabe größer zeigen');
  $('lupe').setAttribute('aria-pressed', String(S.zoom));
  bildGroesse();
}

function zeigeKnoepfe(zustand) {
  /* offen: noch keine Antwort · falsch: erste Antwort falsch · fertig: gelöst/gezeigt · ansehen: vom Ergebnis aus */
  const q = (a) => document.querySelector(`[data-screen="frage"] [data-action="${a}"]`);
  q('auslassen').hidden = zustand !== 'offen';
  q('loesung').hidden = zustand !== 'falsch';
  q('weiter').hidden = zustand !== 'fertig';
  q('zum-ergebnis').hidden = zustand !== 'ansehen';
  if (zustand === 'ansehen' || zustand === 'fertig') $('antworten').querySelectorAll('button').forEach((b) => { b.disabled = true; });
}

function loesungMarkieren(a, erste) {
  $('antworten').querySelectorAll('button').forEach((b) => {
    if (b.dataset.b === a.loesung) b.classList.add('kg-loesung');
    else if (b.dataset.b === erste) b.classList.add('gt-bad');
    if (b.dataset.b === erste) b.classList.add('kg-meine');
    b.disabled = true;
  });
}

function antworten(b) {
  if (S.phase !== 'frage') return;
  const a = S.runde[S.index];
  const ant = S.antworten[S.index];
  if (ant.fertig) return;
  const btn = $('antworten').querySelector(`[data-b="${b}"]`);
  if (btn.disabled) return;
  const richtig = b === a.loesung;
  if (ant.erste === null) {
    /* Die erste Antwort zählt – wie beim echten Wettbewerb */
    ant.erste = b;
    if (richtig) {
      ant.status = 'richtig';
      S.viertel += a.punkte * 4;
      S.sprung++;
      S.besterSprung = Math.max(S.besterSprung, S.sprung);
      schwebe(`+${a.punkte}`, '#2f9e44');
    } else {
      ant.status = 'falsch';
      S.viertel = Math.max(0, S.viertel - a.punkte);
      S.sprung = 0;
      schwebe(`−${punkteText(a.punkte)}`, '#e03131');
    }
    merken(a);
    zeigeHud();
  }
  if (richtig) {
    btn.classList.add('gt-good');
    ant.fertig = true;
    const erstes = ant.erste === b;
    $('rueckmeldung').textContent = erstes
      ? `✅ Richtig! +${a.punkte} Punkte.${S.sprung >= 3 ? ` 🔥 ${S.sprung} hintereinander!` : ''}`
      : `✅ Jetzt stimmt es: (${b}). Punkte gibt es nur für die erste Antwort.`;
    sound.richtig();
    zeigeKnoepfe('fertig');
    document.querySelector('[data-action="weiter"]').focus({ preventScroll: true });
  } else {
    btn.classList.add('gt-bad');
    btn.disabled = true;
    $('rueckmeldung').textContent = ant.erste === b
      ? `🤔 Leider nicht. Das kostet ${punkteText(a.punkte)} ${a.punkte === 4 ? 'Punkt' : 'Punkte'}. Versuch es noch einmal!`
      : '🤔 Auch nicht. Versuch es noch einmal!';
    sound.falsch();
    zeigeKnoepfe('falsch');
  }
}

function auslassen() {
  if (S.phase !== 'frage') return;
  const a = S.runde[S.index];
  const ant = S.antworten[S.index];
  if (ant.erste !== null || ant.fertig) return;
  ant.status = 'ausgelassen';
  ant.fertig = true;
  S.sprung = 0;
  merken(a);
  zeigeHud();
  loesungMarkieren(a, null);
  $('rueckmeldung').textContent = `👍 Kein Problem – auslassen kostet nichts. Richtig wäre (${a.loesung}).`;
  schwebe('0', '#868e96');
  zeigeKnoepfe('fertig');
  document.querySelector('[data-action="weiter"]').focus({ preventScroll: true });
}

function loesungZeigen() {
  if (S.phase !== 'frage') return;
  const a = S.runde[S.index];
  const ant = S.antworten[S.index];
  ant.fertig = true;
  loesungMarkieren(a, ant.erste);
  $('rueckmeldung').textContent = `💡 Richtig ist (${a.loesung}). Schau dir die Aufgabe nochmal in Ruhe an.`;
  zeigeKnoepfe('fertig');
  document.querySelector('[data-action="weiter"]').focus({ preventScroll: true });
}

function weiter() {
  if (S.phase !== 'frage') return;
  kit.show(null);
  setPhase('hop');
  huepfen(S.pos + 1);
}

function merken(a) {
  if (!stand.gesehen.includes(a.id)) stand.gesehen.push(a.id);
  storage.saveProgress(stand);
}

function beenden() {
  const sek = sekunden();
  const n = S.runde.length;
  const max = n * 4 + S.runde.reduce((s, a) => s + a.punkte * 4, 0);
  const zahl = (st) => S.antworten.filter((x) => x.status === st).length;
  if (S.modus === 'wettbewerb') { stand.jahre[S.jahr] = true; storage.saveProgress(stand); }
  const variante = S.modus;
  /* Ergebnis für die Bestenliste: Punkte in Hundertsteln (games.json pointsDecimals 2), bei Gleichstand die Zeit */
  storage.saveScore({ points: S.viertel * 25, seconds: sek, variant: variante });
  const r = zahl('richtig');
  $('ende-emoji').textContent = r >= n * 0.75 ? '🏆🦘' : r >= n / 2 ? '🥳🦘' : '🦘👍';
  $('ende-titel').textContent = r >= n * 0.75 ? 'Super gemacht!' : 'Geschafft!';
  $('ende-text').textContent = S.modus === 'wettbewerb'
    ? `Du hast alle ${n} Aufgaben vom Känguru ${S.jahr} bearbeitet.`
    : `Du hast ${n} Aufgaben aus verschiedenen Jahren bearbeitet.`;
  $('ende-punkte').textContent = `🦘 ${punkteText(S.viertel)} Punkte`;
  $('ende-zaehlung').textContent = `✅ ${r} richtig · ❌ ${zahl('falsch')} falsch · 🤷 ${zahl('ausgelassen')} ausgelassen`;
  $('ende-sprung').textContent = S.besterSprung > 0
    ? `🔥 Dein weitester Kängurusprung: ${S.besterSprung} ${S.besterSprung === 1 ? 'Aufgabe' : 'Aufgaben'} hintereinander richtig.`
    : '🔥 Beim nächsten Mal schaffst du bestimmt einen Kängurusprung!';
  $('ergebnis').textContent = `Punkte: ${punkteText(S.viertel)} von ${punkteText(max)} · Zeit: ${zeitText(sek)}`;
  bogenZeigen();
  rekordZeigen($('rekord-ende'), variante, S.viertel * 25);
  sound.gewonnen();
  setPhase('ende');
  kit.show('ende');
}

function bogenZeigen() {
  const bogen = $('bogen');
  bogen.innerHTML = '';
  S.runde.forEach((a, i) => {
    const ant = S.antworten[i];
    const b = document.createElement('button');
    b.type = 'button';
    b.className = ant.status === 'richtig' ? 'kg-r' : ant.status === 'falsch' ? 'kg-f' : 'kg-l';
    const nr = S.modus === 'wettbewerb' ? a.nr : `${a.nr}·${String(a.jahr).slice(2)}`;
    b.innerHTML = `${nr}<b>${ant.status === 'richtig' ? '✓' : ant.status === 'falsch' ? '✗' : '–'}</b>`;
    b.setAttribute('aria-label', `Aufgabe ${a.nr} (${a.jahr}) ansehen`);
    b.addEventListener('click', () => frageZeigen(i, true));
    bogen.appendChild(b);
  });
}

async function rekordZeigen(el, variante, jetzt = null) {
  el.textContent = '';
  try {
    const liste = await storage.getScores({ variant: variante });
    if (!liste.length) return;
    const best = Math.max(...liste.map((s) => s.points));
    const name = variante === 'wettbewerb' ? 'Wettbewerb' : 'Training';
    el.textContent = jetzt !== null && jetzt >= best ? `⭐ Neuer Rekord im ${name}!` : `⭐ Dein Rekord im ${name}: ${punkteText(best / 25)} Punkte`;
  } catch { /* ohne Verbindung kein Rekord */ }
}

function zurAuswahl() {
  Object.assign(S, { runde: [], antworten: [], hop: null, warte: 0, pos: 0, index: -1, sprung: 0, schwebe: [] });
  layout();
  setPhase('menu');
  kit.show('start');
  startBildschirm();
}

function startBildschirm() {
  const tage = Math.ceil((KAENGURU_TAG - new Date(new Date().toDateString())) / 86400000);
  const cd = $('countdown');
  cd.hidden = tage < 0 || tage > 200;
  cd.textContent = tage === 0 ? '🎉 Heute ist Känguru-Tag! Viel Erfolg!' : `🗓️ Noch ${tage} ${tage === 1 ? 'Tag' : 'Tage'} bis zum Känguru-Tag am 8. April 2027`;
  rekordZeigen($('rekord-start'), 'training');
}

function jahrAuswahl() {
  const box = $('jahre');
  box.innerHTML = '';
  for (const j of JAHRE) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'gt-btn gt-alt';
    b.dataset.jahr = j;
    b.textContent = stand.jahre[j] ? `✓ ${j}` : String(j);
    b.addEventListener('click', () => starten('wettbewerb', j));
    box.appendChild(b);
  }
  kit.show('jahr');
}

function zeigeHud() {
  const n = S.runde.length;
  const fertig = S.antworten.filter((a) => a.fertig).length;
  $('hud-punkte').textContent = `🦘 ${punkteText(S.viertel)}`;
  $('hud-aufgabe').textContent = `📝 ${fertig}/${n}`;
  $('hud-sprung').textContent = `🔥 ${S.sprung}`;
}

function schwebe(text, farbe) {
  const k = L && L.knoten[S.pos];
  if (k) S.schwebe.push({ text, farbe, x: k.x, y: k.y - L.r * 2.6, t: 0 });
}

/* ---------- Layout: Pfad mit Start, n Steinen und Ziel, Schlangenlinie über den Boden ---------- */
function layout() {
  const { width: W, height: H } = view;
  const n = Math.max(S.runde.length, 12);
  const knotenZahl = n + 2;
  const oben = Math.max(H * 0.3, 92);
  const unten = H - Math.max(26, H * 0.05);
  const links = 26, rechts = W - 26;
  const bw = rechts - links, bh = unten - oben;
  /* Zeilenzahl so wählen, dass die Steine möglichst weit auseinanderliegen */
  let best = null;
  for (let rows = 1; rows <= 8; rows++) {
    const cols = Math.ceil(knotenZahl / rows);
    if (cols < 2) break;
    const abstand = Math.min(bw / cols, bh / rows * 1.15);
    if (!best || abstand > best.abstand) best = { rows, cols, abstand };
  }
  const { rows, cols, abstand } = best;
  const cw = bw / cols, ch = bh / rows;
  const knoten = [];
  for (let k = 0; k < knotenZahl; k++) {
    const row = Math.floor(k / cols);
    let col = k % cols;
    if (row % 2) col = cols - 1 - col;
    /* leicht versetzt, damit der Pfad natürlich wirkt */
    const wobble = Math.sin(k * 1.7) * ch * 0.12;
    knoten.push({ x: links + cw * (col + 0.5), y: oben + ch * (row + 0.5) + wobble });
  }
  const r = Math.max(15, Math.min(42, abstand * 0.27));
  const horizont = Math.min(oben - r * 0.6, H * 0.42);
  L = { knoten, r, horizont, n: S.runde.length || 12 };
  hintergrund = null;
}

/* ---------- Schleife ---------- */
const loop = createLoop({ update, render });

function update(dt) {
  S.zeit += dt;
  if (S.hop) {
    const dauer = 0.62 + Math.min(S.sprung, 10) * 0.02;
    S.hop.t += dt / dauer;
    if (S.hop.t >= 1) gelandet();
  } else if (S.phase === 'hop' && S.warte > 0) {
    S.warte -= dt;
    if (S.warte <= 0) frageZeigen(S.pos - 1);
  }
  for (const s of S.schwebe) s.t += dt;
  S.schwebe = S.schwebe.filter((s) => s.t < 1.6);
}

/* ---------- Zeichnen ---------- */
function render() {
  const { width: W, height: H, dpr } = view;
  if (!L) layout();
  if (!FONT) FONT = getComputedStyle(document.body).fontFamily || 'sans-serif';
  if (!hintergrund) hintergrund = landschaft();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(hintergrund, 0, 0);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  /* Wolken ziehen langsam */
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 0.29 + S.zeit * 0.01 * (1 + i * 0.35)) % 1.3 - 0.15) * W;
    wolke(cx, L.horizont * (0.22 + 0.17 * i), Math.min(W, H) * (0.045 + 0.012 * i));
  }

  pfad();
  const n = S.runde.length || L.n;
  for (let k = 1; k <= n; k++) stein(k);
  /* Schild neben dem Startstein, damit das Känguru frei steht (zur Seite ohne Pfad) */
  const k0 = L.knoten[0], k1 = L.knoten[1];
  const seite = k1 && k1.x < k0.x ? 1 : -1;
  const sx = Math.min(view.width - L.r * 1.15, Math.max(L.r * 1.15, k0.x + seite * L.r * 1.6));
  startSchild({ x: sx, y: k0.y - L.r * 0.2 });
  zielFahne(L.knoten[L.knoten.length - 1]);

  /* Känguru */
  let x, y, sprungHoehe = 0, neigung = 0, richtung = 1, quetsch = 1;
  if (S.hop) {
    const a = L.knoten[S.hop.von], b = L.knoten[S.hop.nach] || a;
    const t = easeInOut(S.hop.t);
    x = a.x + (b.x - a.x) * t;
    y = a.y + (b.y - a.y) * t;
    sprungHoehe = Math.sin(Math.PI * S.hop.t) * L.r * 2.2 * S.hop.hoehe;
    neigung = (S.hop.t < 0.5 ? -0.28 : 0.18) * Math.sin(Math.PI * S.hop.t);
    richtung = b.x >= a.x ? 1 : -1;
    quetsch = 1 + 0.08 * Math.sin(Math.PI * S.hop.t);
  } else {
    const k = L.knoten[Math.min(S.pos, L.knoten.length - 1)];
    x = k.x; y = k.y;
    const nxt = L.knoten[Math.min(S.pos + 1, L.knoten.length - 1)];
    richtung = nxt.x >= x - 1 ? 1 : -1;
    quetsch = 1 - 0.03 * Math.sin(S.zeit * 3);   // atmet
  }
  kaenguru(x, y - L.r * 0.15, Math.max(36, L.r * 2.3), sprungHoehe, neigung, richtung, quetsch);

  /* Punkte schweben nach oben */
  for (const s of S.schwebe) {
    ctx.globalAlpha = Math.max(0, 1 - s.t / 1.6);
    ctx.font = `900 ${Math.round(L.r * 1.1 + 6)}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = '#fff'; ctx.lineJoin = 'round';
    ctx.strokeText(s.text, s.x, s.y - s.t * L.r * 2);
    ctx.fillStyle = s.farbe;
    ctx.fillText(s.text, s.x, s.y - s.t * L.r * 2);
    ctx.globalAlpha = 1;
  }
}

const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/* Feste Landschaft einmal je Größe vorzeichnen: Himmel, Sonne, roter Fels, Hügel, Boden, Bäume */
function landschaft() {
  const { width: W, height: H, dpr } = view;
  const c = document.createElement('canvas');
  c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
  const g = c.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const hz = L.horizont;
  const rnd = zufall(7);

  const sky = g.createLinearGradient(0, 0, 0, hz);
  sky.addColorStop(0, '#5bb6ee'); sky.addColorStop(0.6, '#a8dcf7'); sky.addColorStop(1, '#ffe0b0');
  g.fillStyle = sky; g.fillRect(0, 0, W, hz + 2);

  const sx = W * 0.84, sy = hz * 0.42, sr = Math.min(W, H) * 0.05;
  const glow = g.createRadialGradient(sx, sy, 0, sx, sy, sr * 5);
  glow.addColorStop(0, 'rgba(255,240,170,.95)'); glow.addColorStop(0.2, 'rgba(255,220,120,.55)'); glow.addColorStop(1, 'rgba(255,220,120,0)');
  g.fillStyle = glow; g.fillRect(0, 0, W, hz);
  g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();

  /* ferne Hügel */
  g.fillStyle = '#c99a86';
  g.beginPath(); g.moveTo(0, hz);
  for (let x = 0; x <= W; x += W / 30) g.lineTo(x, hz - (Math.sin(x / W * 7 + 1) * 0.5 + 0.6) * hz * 0.08);
  g.lineTo(W, hz); g.fill();

  /* großer roter Fels */
  const fw = Math.min(W * 0.42, hz * 2.2), fh = Math.min(hz * 0.34, fw * 0.28), fx = W * 0.3 - fw / 2;
  const fels = g.createLinearGradient(0, hz - fh, 0, hz);
  fels.addColorStop(0, '#e2733a'); fels.addColorStop(1, '#a9441d');
  g.fillStyle = fels;
  g.beginPath();
  g.moveTo(fx, hz);
  g.bezierCurveTo(fx + fw * 0.04, hz - fh * 0.9, fx + fw * 0.15, hz - fh, fx + fw * 0.35, hz - fh);
  g.lineTo(fx + fw * 0.7, hz - fh * 0.97);
  g.bezierCurveTo(fx + fw * 0.88, hz - fh * 0.95, fx + fw * 0.97, hz - fh * 0.6, fx + fw, hz);
  g.closePath(); g.fill();
  g.strokeStyle = 'rgba(120,40,15,.35)'; g.lineWidth = Math.max(1, fw * 0.006);
  for (let i = 1; i < 9; i++) {
    const x = fx + fw * (0.08 + i * 0.1);
    g.beginPath(); g.moveTo(x, hz - fh * 0.92); g.quadraticCurveTo(x + fw * 0.02, hz - fh * 0.5, x - fw * 0.01, hz); g.stroke();
  }
  g.fillStyle = 'rgba(255,220,170,.25)';
  g.beginPath(); g.ellipse(fx + fw * 0.4, hz - fh * 0.85, fw * 0.25, fh * 0.1, 0, 0, Math.PI * 2); g.fill();

  /* Boden: warmes Ocker mit Verlauf und Sprenkeln */
  const boden = g.createLinearGradient(0, hz, 0, H);
  boden.addColorStop(0, '#e9b071'); boden.addColorStop(0.5, '#dc934f'); boden.addColorStop(1, '#c47838');
  g.fillStyle = boden; g.fillRect(0, hz, W, H - hz);
  for (let i = 0; i < 260; i++) {
    const x = rnd() * W, y = hz + rnd() ** 0.8 * (H - hz);
    const s = (0.6 + rnd() * 1.6) * (0.5 + (y - hz) / (H - hz));
    g.fillStyle = rnd() < 0.5 ? 'rgba(150,80,30,.25)' : 'rgba(255,230,190,.3)';
    g.beginPath(); g.ellipse(x, y, s * 1.6, s * 0.8, 0, 0, Math.PI * 2); g.fill();
  }

  /* Eukalyptus-Bäume am Rand und Büsche */
  const unit = Math.min(W, H);
  baum(g, W * 0.06, hz + unit * 0.03, unit * 0.16);
  baum(g, W * 0.95, hz + unit * 0.05, unit * 0.2);
  baum(g, W * 0.62, hz + unit * 0.01, unit * 0.1);
  for (let i = 0; i < 18; i++) busch(g, rnd() * W, hz + rnd() * (H - hz), unit * (0.018 + rnd() * 0.02), rnd);
  return c;
}

function zufall(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

function baum(g, x, y, h) {
  g.fillStyle = 'rgba(90,40,10,.22)';
  g.beginPath(); g.ellipse(x + h * 0.1, y, h * 0.35, h * 0.07, 0, 0, Math.PI * 2); g.fill();
  const st = g.createLinearGradient(x - h * 0.05, 0, x + h * 0.05, 0);
  st.addColorStop(0, '#f1ede4'); st.addColorStop(1, '#b9ae9c');
  g.strokeStyle = st; g.lineCap = 'round';
  g.lineWidth = h * 0.07;
  g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - h * 0.08, y - h * 0.4, x + h * 0.02, y - h * 0.7); g.stroke();
  g.lineWidth = h * 0.035;
  g.beginPath(); g.moveTo(x - h * 0.03, y - h * 0.45); g.quadraticCurveTo(x - h * 0.2, y - h * 0.6, x - h * 0.25, y - h * 0.72); g.stroke();
  g.beginPath(); g.moveTo(x, y - h * 0.55); g.quadraticCurveTo(x + h * 0.15, y - h * 0.65, x + h * 0.22, y - h * 0.8); g.stroke();
  for (const [dx, dy, r, c] of [[-0.25, -0.78, 0.17, '#5c8a3a'], [0.22, -0.84, 0.18, '#5c8a3a'], [0, -0.92, 0.22, '#6f9e45'],
    [-0.12, -1.0, 0.16, '#86b356'], [0.12, -1.02, 0.15, '#86b356']]) {
    const gr = g.createRadialGradient(x + dx * h - r * h * 0.3, y + dy * h - r * h * 0.4, 0, x + dx * h, y + dy * h, r * h);
    gr.addColorStop(0, '#a7cf72'); gr.addColorStop(1, c);
    g.fillStyle = gr;
    g.beginPath(); g.ellipse(x + dx * h, y + dy * h, r * h * 1.2, r * h * 0.8, 0, 0, Math.PI * 2); g.fill();
  }
}

function busch(g, x, y, s, rnd) {
  g.fillStyle = 'rgba(90,40,10,.18)';
  g.beginPath(); g.ellipse(x, y, s * 1.4, s * 0.35, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = rnd() < 0.5 ? '#9aa64a' : '#b5b25a';
  g.lineWidth = Math.max(1, s * 0.12); g.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.28;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * s * 0.6, y + Math.sin(a) * s * 0.8, x + Math.cos(a) * s * 1.3, y + Math.sin(a) * s * 1.2); g.stroke();
  }
}

function wolke(x, y, s) {
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  ctx.beginPath();
  ctx.ellipse(x, y, s * 1.5, s * 0.55, 0, 0, Math.PI * 2);
  ctx.ellipse(x - s * 0.6, y + s * 0.1, s * 0.8, s * 0.45, 0, 0, Math.PI * 2);
  ctx.ellipse(x + s * 0.7, y + s * 0.12, s * 0.9, s * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
}

/* Sandiger Weg durch alle Knoten (Catmull-Rom-Kurve) */
function pfad() {
  const P = L.knoten;
  const spur = () => {
    ctx.beginPath(); ctx.moveTo(P[0].x, P[0].y);
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
      ctx.bezierCurveTo(p1.x + (p2.x - p0.x) / 6, p1.y + (p2.y - p0.y) / 6, p2.x - (p3.x - p1.x) / 6, p2.y - (p3.y - p1.y) / 6, p2.x, p2.y);
    }
  };
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  spur(); ctx.strokeStyle = 'rgba(140,70,25,.35)'; ctx.lineWidth = L.r * 1.25; ctx.stroke();
  spur(); ctx.strokeStyle = '#f6d6a3'; ctx.lineWidth = L.r * 0.95; ctx.stroke();
  ctx.setLineDash([L.r * 0.15, L.r * 0.5]);
  spur(); ctx.strokeStyle = 'rgba(160,95,40,.35)'; ctx.lineWidth = L.r * 0.12; ctx.stroke();
  ctx.setLineDash([]);
}

const FARBE = { A: ['#a9e34b', '#2f9e44', '#1f6e2f'], B: ['#ffe066', '#f08c00', '#a85f00'], C: ['#ffa8a8', '#e03131', '#9b1c1c'] };

function stein(k) {
  const p = L.knoten[k];
  const a = S.runde[k - 1];
  const r = L.r;
  const gruppe = a ? a.nr[0] : 'ABC'[Math.floor((k - 1) / (L.n / 3))] || 'C';
  const [hell, mittel, dunkel] = FARBE[gruppe];
  const ant = S.antworten[k - 1];
  const aktiv = S.phase !== 'menu' && !S.hop && S.pos === k && S.phase !== 'ende';
  /* Schatten, Seite, Oberseite mit Licht von oben links */
  ctx.fillStyle = 'rgba(90,40,10,.3)';
  ctx.beginPath(); ctx.ellipse(p.x + r * 0.1, p.y + r * 0.32, r * 1.08, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = dunkel;
  ctx.beginPath(); ctx.ellipse(p.x, p.y + r * 0.16, r, r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
  const top = ctx.createRadialGradient(p.x - r * 0.35, p.y - r * 0.3, r * 0.1, p.x, p.y, r * 1.05);
  top.addColorStop(0, hell); top.addColorStop(1, mittel);
  ctx.fillStyle = top;
  ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
  if (aktiv) {
    ctx.strokeStyle = `rgba(255,255,255,${0.6 + 0.4 * Math.sin(S.zeit * 5)})`;
    ctx.lineWidth = Math.max(3, r * 0.14);
    ctx.beginPath(); ctx.ellipse(p.x, p.y, r * 1.18, r * 0.74, 0, 0, Math.PI * 2); ctx.stroke();
  }
  /* Nummer */
  ctx.font = `900 ${Math.round(r * 0.62)}px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(2, r * 0.12); ctx.strokeStyle = 'rgba(0,0,0,.35)';
  const label = a ? a.nr : '';
  ctx.strokeText(label, p.x, p.y + r * 0.02);
  ctx.fillStyle = '#fff';
  ctx.fillText(label, p.x, p.y + r * 0.02);
  /* Ergebnis-Abzeichen */
  if (ant && ant.status) {
    const bx = p.x + r * 0.85, by = p.y - r * 0.55, br = Math.max(9, r * 0.38);
    ctx.fillStyle = ant.status === 'richtig' ? '#2fb457' : ant.status === 'falsch' ? '#e45a5a' : '#8a96a3';
    ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, br * 0.25);
    ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = `900 ${Math.round(br * 1.25)}px ${FONT}`;
    ctx.fillText(ant.status === 'richtig' ? '✓' : ant.status === 'falsch' ? '✗' : '–', bx, by + br * 0.06);
  }
  ctx.textBaseline = 'alphabetic';
}

function startSchild(p) {
  const r = L.r;
  ctx.fillStyle = 'rgba(90,40,10,.3)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y + r * 0.3, r * 0.8, r * 0.3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8d5a2b';
  ctx.fillRect(p.x - r * 0.08, p.y - r * 1.5, r * 0.16, r * 1.8);
  const b = ctx.createLinearGradient(0, p.y - r * 1.9, 0, p.y - r * 1.1);
  b.addColorStop(0, '#c98a4b'); b.addColorStop(1, '#9a6131');
  ctx.fillStyle = b;
  rundRechteck(p.x - r * 1.05, p.y - r * 1.95, r * 2.1, r * 0.8, r * 0.18);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `900 ${Math.round(r * 0.5)}px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('START', p.x, p.y - r * 1.55);
  ctx.textBaseline = 'alphabetic';
}

function zielFahne(p) {
  const r = L.r;
  ctx.fillStyle = 'rgba(90,40,10,.3)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y + r * 0.3, r * 0.9, r * 0.32, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f1f3f5';
  ctx.fillRect(p.x - r * 0.06, p.y - r * 2.4, r * 0.12, r * 2.6);
  const wehen = Math.sin(S.zeit * 4) * r * 0.12;
  const fw = r * 1.3, fh = r * 0.85, fx = p.x + r * 0.06, fy = p.y - r * 2.4;
  const n = 4;
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) {
    ctx.fillStyle = (i + j) % 2 ? '#212529' : '#fff';
    const x0 = fx + (fw / n) * i, y0 = fy + (fh / 3) * j + wehen * (i / n);
    ctx.fillRect(x0, y0, fw / n + 0.5, fh / 3 + 0.5);
  }
  ctx.font = `${Math.round(r * 1.1)}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('🏆', p.x - r * 0.2, p.y + r * 0.2);
}

function rundRechteck(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/* Das Känguru: x/y = Fußpunkt am Boden, s = Größe (etwa Körperhöhe), h = Sprunghöhe über dem Boden */
function kaenguru(x, y, s, h, neigung, richtung, quetsch) {
  /* Schatten wird kleiner, je höher das Känguru springt */
  const sh = Math.max(0.35, 1 - h / (s * 1.6));
  ctx.fillStyle = `rgba(80,35,10,${0.32 * sh})`;
  ctx.beginPath(); ctx.ellipse(x, y + s * 0.02, s * 0.42 * sh, s * 0.1 * sh, 0, 0, Math.PI * 2); ctx.fill();

  ctx.save();
  ctx.translate(x, y - h);
  ctx.scale(richtung, 1);
  ctx.rotate(neigung);
  ctx.scale(1 / quetsch, quetsch);
  const fell = ctx.createLinearGradient(-s * 0.3, -s, s * 0.3, 0);
  fell.addColorStop(0, '#e19a5a'); fell.addColorStop(1, '#a95b2a');
  const dunkel = '#8e4a22';
  const bauch = '#f6d7ae';
  const ell = (cx, cy, rx, ry, rot, fill) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(cx * s, cy * s, rx * s, ry * s, rot, 0, Math.PI * 2); ctx.fill(); };
  const imSprung = h > 1;

  /* Schwanz */
  ctx.fillStyle = dunkel;
  ctx.beginPath();
  ctx.moveTo(-0.12 * s, -0.32 * s);
  ctx.quadraticCurveTo(-0.45 * s, imSprung ? -0.3 * s : -0.12 * s, -0.68 * s, imSprung ? -0.28 * s : -0.02 * s);
  ctx.quadraticCurveTo(-0.42 * s, imSprung ? -0.2 * s : -0.04 * s, -0.1 * s, -0.18 * s);
  ctx.closePath(); ctx.fill();
  /* Hinterbein und langer Fuß */
  ell(-0.06, -0.26, 0.2, 0.15, -0.3, dunkel);
  if (imSprung) ell(-0.06, -0.07, 0.22, 0.045, 0.45, dunkel);
  else ell(0.05, -0.035, 0.22, 0.045, 0, dunkel);
  /* Körper, leicht nach vorn geneigt */
  ell(0.02, -0.5, 0.2, 0.31, -0.35, fell);
  ell(0.09, -0.47, 0.1, 0.21, -0.35, bauch);
  /* kleines Känguru im Beutel */
  ell(0.13, -0.42, 0.05, 0.045, 0, '#c97a3f');
  ell(0.15, -0.43, 0.012, 0.012, 0, '#222');
  ctx.strokeStyle = 'rgba(120,60,25,.5)'; ctx.lineWidth = s * 0.012;
  ctx.beginPath(); ctx.ellipse(0.12 * s, -0.38 * s, 0.075 * s, 0.03 * s, -0.2, 0, Math.PI); ctx.stroke();
  /* Arm */
  ell(0.2, -0.57, 0.08, 0.03, 0.7, dunkel);
  /* Kopf mit Schnauze, Ohren, Auge */
  ell(0.12, -1.03, 0.04, 0.12, -0.35, dunkel);
  ell(0.12, -1.02, 0.018, 0.08, -0.35, '#f2a9a0');
  ell(0.2, -1.04, 0.04, 0.12, 0.12, fell);
  ell(0.2, -1.03, 0.018, 0.08, 0.12, '#f2a9a0');
  ell(0.2, -0.86, 0.13, 0.11, 0, fell);
  ell(0.31, -0.83, 0.09, 0.065, 0.15, fell);
  ell(0.3, -0.8, 0.06, 0.035, 0.15, bauch);
  ell(0.39, -0.855, 0.024, 0.02, 0, '#3b2418');
  ell(0.235, -0.885, 0.028, 0.032, 0, '#1b1b1b');
  ell(0.243, -0.897, 0.01, 0.01, 0, '#fff');
  /* Lächeln */
  ctx.strokeStyle = '#3b2418'; ctx.lineWidth = s * 0.012; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0.33 * s, -0.81 * s, 0.035 * s, 0.3, 1.6); ctx.stroke();
  ctx.restore();
}

/* ---------- Eingaben ---------- */
document.querySelector('[data-action="training"]').addEventListener('click', () => starten('training'));
document.querySelector('[data-action="wettbewerb"]').addEventListener('click', jahrAuswahl);
document.querySelector('[data-action="zurueck"]').addEventListener('click', () => kit.show('start'));
document.querySelector('[data-action="auslassen"]').addEventListener('click', auslassen);
document.querySelector('[data-action="loesung"]').addEventListener('click', loesungZeigen);
document.querySelector('[data-action="weiter"]').addEventListener('click', weiter);
document.querySelector('[data-action="zum-ergebnis"]').addEventListener('click', () => { setPhase('ende'); kit.show('ende'); });
document.querySelector('[data-action="nochmal"]').addEventListener('click', zurAuswahl);
$('lupe').addEventListener('click', (e) => { e.stopPropagation(); zoomen(); });
$('bild').addEventListener('click', zoomen);
$('bild').addEventListener('error', () => { $('rueckmeldung').textContent = '📶 Das Bild der Aufgabe lädt nicht – bitte Internet prüfen.'; });
/* Tasten A–E beantworten die Aufgabe (zusätzlich zu Maus und Touch) */
addEventListener('keydown', (e) => {
  if (S.phase !== 'frage' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  const b = e.key.toUpperCase();
  if (BUCHSTABEN.includes(b)) { e.preventDefault(); antworten(b); }
});

/* Größe und Drehung: Canvas scharf halten, Pfad neu anordnen */
kit.viewport.onResize(() => {
  view = fitCanvas(canvas);
  layout();
  loop.renderOnce();
  if (S.phase === 'frage' || S.phase === 'ansehen') bildGroesse();
  if (S.phase === 'frage' || S.phase === 'ansehen') $('tipp-quer').hidden = !(kit.viewport.touch && !kit.viewport.landscape && kit.viewport.width < 520);
});

/* Zugang für den Durchspiel-Test (tools/spieltests/kaenguru.js) – ändert nichts am Spiel */
window.SPIEL = {
  aufgaben: AUFGABEN,
  jahre: JAHRE,
  loop,
  runde: () => S.runde.map((a) => ({ id: a.id, nr: a.nr, punkte: a.punkte, loesung: a.loesung, jahr: a.jahr })),
  state: () => ({ phase: S.phase, modus: S.modus, index: S.index, pos: S.pos, viertel: S.viertel, sprung: S.sprung,
    besterSprung: S.besterSprung, fertig: S.antworten.filter((a) => a.fertig).length, zoom: S.zoom }),
  stand: () => JSON.parse(JSON.stringify(stand)),
  /* Testbild: Känguru mitten im Sprung anhalten */
  sprungBild(t = 0.5) { if (S.hop) S.hop.t = t; loop.renderOnce(); },
};

startBildschirm();
setPhase('menu');
kit.show('start');
loop.start();
