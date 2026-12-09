/* Rezept-Schreibküche – ein Rezept als Aufsatz schreiben (Deutsch, 3. Klasse). Regeln: docs/GAME_STANDARD.md.

   Ablauf: Das Spiel gibt ein Thema vor (z. B. Obstsalat). Mit Koch Krümel entsteht in 8 Schritten das Rezept
   auf dem Rezeptblatt: 1 Überschrift · 2 Zutaten · 3 Mengen · 4 Geräte · 5 Reihenfolge (Schreibplan mit
   Stichwörtern) · 6 Sätze (Satzanfang + Verb in der Wir-Form, Gegenwart) · 7 Schlusssatz · 8 eigener Tipp
   (selbst geschrieben, zählt nicht als Fehler). Am Ende steht das ganze Rezept zum Abschreiben ins Heft da.
   Zweite Spielart „Satz-Werkstatt“ (Arbeitsblatt „Sätze formulieren in Rezepten“): 12 Stichwort-Aufgaben werden
   zu Sätzen in der Wir-Form – Satzanfang (jeder höchstens 2×), Verb, dann die Satzbausteine der Reihe nach.
   Bestenliste: Fehlversuche (weniger ist besser), bei Gleichstand die Zeit; je Spielart eine eigene Liste
   (Rezept: ohne Variante, Werkstatt: Variante „werkstatt“). Spielstand: geschriebene Rezepte, beste Werkstatt. */
import { startKit, createLoop, fitCanvas } from '../shared/kit/kit.js';
import { REZEPTE, SATZANFAENGE, WERKSTATT, WERKSTATT_MAX } from './rezepte.js';

const $ = (id) => document.getElementById(id);
const canvas = $('szene');
const ctx = canvas.getContext('2d');

const STATIONEN = [
  { id: 'titel', name: 'Überschrift' },
  { id: 'zutaten', name: 'Zutaten' },
  { id: 'mengen', name: 'Mengen' },
  { id: 'geraete', name: 'Geräte' },
  { id: 'reihenfolge', name: 'Reihenfolge' },
  { id: 'saetze', name: 'Sätze schreiben' },
  { id: 'schluss', name: 'Schluss' },
  { id: 'tipp', name: 'Dein Tipp' },
];
const ALLE_ANFAENGE = [...SATZANFAENGE.anfang, ...SATZANFAENGE.mitte, ...SATZANFAENGE.ende];

/* ---------- Kit: Leiste, Pause, Ton, Drehen-Hinweis, Speicher ---------- */
const kit = startKit({
  key: 'rezept-schreibkueche',
  orientation: 'any',
  saveKey: 'rezept_schreibkueche_v1',
  pause: () => { S.pausiertSeit = performance.now(); loop.pause(); },
  resume: () => { S.start += performance.now() - S.pausiertSeit; loop.resume(); },
});
const { input, sound, storage } = kit;
const bewegungArm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Zustand ---------- */
const S = {
  phase: 'menu',      // menu | play | ende
  modus: 'rezept',    // rezept | werkstatt
  rezept: REZEPTE[0],
  station: 0,
  sub: 0,             // Teil-Aufgabe (Mengen: Zutat, Sätze: Schritt)
  fehler: 0,
  start: 0,
  pausiertSeit: 0,
  zeit: 0,
  fertig: false,      // aktuelle (Teil-)Aufgabe gelöst → Weiter
};
/* Was schon auf dem Rezeptblatt steht */
let R = neuesBlatt();
function neuesBlatt() {
  return { titel: null, zutaten: [], mengen: [], geraete: [], plan: [], saetze: [], schluss: null, tipp: null, jetzt: null, werk: [] };
}
let view = { width: 1, height: 1, dpr: 1 };

/* ---------- Spielstand: Rezeptbuch (id → Sterne) ---------- */
function ladeBuch() {
  const p = storage.loadProgress();
  return p && typeof p.buch === 'object' && p.buch ? p.buch : {};
}
function ladeWerkstatt() {
  const p = storage.loadProgress();
  return p && Number.isInteger(p.werkstatt) ? p.werkstatt : 0;
}
function themaWaehlen(ausser) {
  const buch = ladeBuch();
  const offen = REZEPTE.filter((r) => !buch[r.id] && r.id !== ausser);
  const pool = offen.length ? offen : REZEPTE.filter((r) => r.id !== ausser);
  S.rezept = pool[Math.floor(Math.random() * pool.length)];
  zeigeThema();
}
function zeigeThema() {
  const r = S.rezept;
  $('start-emoji').textContent = r.emoji;
  $('start-thema').textContent = r.thema;
  $('start-art').textContent = r.art;
  const buch = ladeBuch();
  const w = ladeWerkstatt();
  $('werk-info').textContent = w ? `Bestes Ergebnis: ${'⭐'.repeat(w)}` : `${WERKSTATT.length} Stichwort-Aufgaben vom Arbeitsblatt`;
  const n = REZEPTE.filter((x) => buch[x.id]).length;
  $('buch-info').textContent = n
    ? `📖 Dein Rezeptbuch: ${n} von ${REZEPTE.length} Rezepten geschrieben ${REZEPTE.filter((x) => buch[x.id]).map((x) => x.emoji).join('')}`
    : `📖 Im Spiel warten ${REZEPTE.length} Rezepte auf dich.`;
}

/* ---------- Szene: Küchentisch von oben ---------- */
const loop = createLoop({ update, render });
let tisch = null;   // vorgezeichneter Tisch (Holz, Deko) – nur bei Größenänderung neu

function update(dt) { S.zeit += dt; }

function render() {
  const { width: W, height: H } = view;
  ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  if (!tisch) tisch = tischMalen(W, H);
  ctx.drawImage(tisch, 0, 0, W, H);
  /* Dampf über der Tasse */
  const s = Math.min(W, H) * 0.11;
  const tx = W - s * 1.1, ty = H - s * 1.15;
  for (let i = 0; i < 3; i++) {
    const t = (S.zeit * 0.35 + i / 3) % 1;
    ctx.strokeStyle = `rgba(255,255,255,${0.55 * (1 - t)})`;
    ctx.lineWidth = s * 0.08;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let k = 0; k <= 8; k++) {
      const y = ty - s * 0.4 - t * s * 0.9 - k * s * 0.08;
      const x = tx + (i - 1) * s * 0.22 + Math.sin(k * 0.9 + S.zeit * 2 + i) * s * 0.07;
      if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    ctx.stroke();
  }
}

function tischMalen(W, H) {
  const c = document.createElement('canvas');
  c.width = Math.round(W * view.dpr); c.height = Math.round(H * view.dpr);
  const g = c.getContext('2d');
  g.scale(view.dpr, view.dpr);
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

  /* Holzbretter mit Maserung */
  const brett = Math.max(70, Math.min(W, H) / 5);
  const farben = ['#d9a066', '#cf9558', '#dda873', '#c98d50'];
  for (let y = 0, n = 0; y < H; y += brett, n++) {
    const v = g.createLinearGradient(0, y, 0, y + brett);
    const f = farben[n % farben.length];
    v.addColorStop(0, f); v.addColorStop(0.5, shade(f, 10)); v.addColorStop(1, shade(f, -14));
    g.fillStyle = v;
    g.fillRect(0, y, W, brett);
    g.strokeStyle = 'rgba(90,50,15,.18)';
    g.lineWidth = 1.2;
    for (let k = 0; k < 6; k++) {
      const yy = y + brett * (0.15 + 0.7 * rnd());
      g.beginPath();
      for (let x = -10; x <= W + 10; x += 30) g.lineTo(x, yy + Math.sin(x / (60 + 40 * rnd()) + k) * 3);
      g.stroke();
    }
    /* Astloch */
    const ax = rnd() * W, ay = y + brett * (0.3 + 0.4 * rnd());
    g.fillStyle = 'rgba(110,60,20,.35)';
    g.beginPath(); g.ellipse(ax, ay, 14, 6, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(70,35,10,.6)';
    g.fillRect(0, y + brett - 2, W, 2);
  }
  /* weiches Licht von oben */
  const licht = g.createRadialGradient(W * 0.5, H * 0.35, 0, W * 0.5, H * 0.4, Math.max(W, H) * 0.75);
  licht.addColorStop(0, 'rgba(255,240,210,.35)');
  licht.addColorStop(1, 'rgba(60,25,0,.35)');
  g.fillStyle = licht;
  g.fillRect(0, 0, W, H);

  const s = Math.min(W, H) * 0.11;
  /* Geschirrtuch (kariert) unten links */
  g.save();
  g.translate(s * 0.6, H - s * 0.5);
  g.rotate(-0.25);
  schatten(g, s);
  g.fillStyle = '#fff';
  g.fillRect(-s * 1.6, -s * 1.4, s * 3.2, s * 2.6);
  g.shadowColor = 'transparent';
  g.fillStyle = 'rgba(220,60,60,.55)';
  for (let i = 0; i < 8; i++) {
    g.fillRect(-s * 1.6 + i * s * 0.4, -s * 1.4, s * 0.2, s * 2.6);
    g.fillRect(-s * 1.6, -s * 1.4 + i * s * 0.33, s * 3.2, s * 0.16);
  }
  g.restore();
  /* Nudelholz oben links */
  g.save();
  g.translate(s * 0.9, H * 0.22);
  g.rotate(0.9);
  schatten(g, s);
  const holz = g.createLinearGradient(0, -s * 0.22, 0, s * 0.22);
  holz.addColorStop(0, '#f4d2a0'); holz.addColorStop(0.5, '#e2b072'); holz.addColorStop(1, '#b97a3e');
  g.fillStyle = holz;
  rund(g, -s * 1.1, -s * 0.22, s * 2.2, s * 0.44, s * 0.1); g.fill();
  g.fillStyle = '#a8662d';
  rund(g, -s * 1.6, -s * 0.09, s * 0.5, s * 0.18, s * 0.09); g.fill();
  rund(g, s * 1.1, -s * 0.09, s * 0.5, s * 0.18, s * 0.09); g.fill();
  g.restore();
  /* Mehlstaub */
  g.fillStyle = 'rgba(255,255,255,.35)';
  for (let i = 0; i < 40; i++) {
    g.beginPath();
    g.arc(s * 1.8 + rnd() * s * 1.5, H * 0.3 + rnd() * s, rnd() * 3 + 1, 0, Math.PI * 2);
    g.fill();
  }
  /* Tasse mit Kakao unten rechts */
  const tx = W - s * 1.1, ty = H - s * 1.15;
  schatten(g, s);
  g.fillStyle = '#4dabf7';
  g.beginPath(); g.arc(tx, ty, s * 0.5, 0, Math.PI * 2); g.fill();
  g.shadowColor = 'transparent';
  g.lineWidth = s * 0.12; g.strokeStyle = '#4dabf7';
  g.beginPath(); g.arc(tx + s * 0.58, ty, s * 0.17, -1.2, 1.2); g.stroke();
  const kakao = g.createRadialGradient(tx - s * 0.1, ty - s * 0.1, 0, tx, ty, s * 0.4);
  kakao.addColorStop(0, '#9c6644'); kakao.addColorStop(1, '#5e3a22');
  g.fillStyle = kakao;
  g.beginPath(); g.arc(tx, ty, s * 0.4, 0, Math.PI * 2); g.fill();
  /* Zutaten als Deko an den Rändern */
  const deko = [['🥚', 0.94, 0.16, 0.3], ['🍋', 0.06, 0.62, -0.4], ['🌿', 0.95, 0.55, 0.6], ['🍎', 0.5, 0.97, 0.2], ['🥄', 0.25, 0.04, 1.2], ['🧈', 0.75, 0.03, -0.2]];
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [e, x, y, r] of deko) {
    g.save();
    g.translate(x * W, y * H);
    g.rotate(r);
    g.font = `${s * 0.9}px serif`;
    schatten(g, s);
    g.fillText(e, 0, 0);
    g.restore();
  }
  return c;
}
function schatten(g, s) {
  g.shadowColor = 'rgba(50,20,0,.4)'; g.shadowBlur = s * 0.25; g.shadowOffsetX = s * 0.06; g.shadowOffsetY = s * 0.12;
}
function rund(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function shade(hex, p) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, v + p * 2.55)) | 0;
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

/* ---------- Rezeptblatt ---------- */
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const zutatText = (z) => `${z.m} ${z.z}`;

function blattHtml(fuerEnde = false) {
  const r = S.rezept;
  const leer = (t) => `<li class="rs-leer">${t}</li>`;
  const jetzt = (k) => (!fuerEnde && R.jetzt === k ? ' rs-jetzt' : '');
  const zut = r.zutaten.filter((z) => R.zutaten.includes(z.z)).map((z) => {
    const offen = r.mengen.some((m) => m.z === z.z) && !R.mengen.includes(z.z);
    return `<li data-k="z:${esc(z.z)}"><span class="${jetzt(`m:${z.z}`)}">${offen ? '❓ ' : `${esc(z.m)} `}${esc(z.z)}</span></li>`;
  }).join('');
  const ger = r.geraete.filter((g) => R.geraete.includes(g.z)).map((g) => `<li data-k="g:${esc(g.z)}">${esc(g.z)}</li>`).join('');
  const schritte = R.plan.map((i, k) => (R.saetze[k]
    ? `<li data-k="s:${k}">${esc(R.saetze[k])}</li>`
    : `<li data-k="p:${k}" class="rs-stich${jetzt(`s:${k}`)}">${esc(r.schritte[i].stich)}</li>`)).join('');
  return `
    <h2 data-k="titel">${R.titel ? esc(R.titel) : '<span class="rs-leer">Überschrift …</span>'}</h2>
    <h3>🛒 Zutaten${R.zutaten.length === r.zutaten.length && R.mengen.length === r.mengen.length ? '<span class="rs-haken">✓</span>' : ''}</h3>
    <ul>${zut || leer('…')}</ul>
    <h3>🥄 Das brauchen wir${R.geraete.length === r.geraete.length ? '<span class="rs-haken">✓</span>' : ''}</h3>
    <ul>${ger || leer('…')}</ul>
    <h3>👩‍🍳 So geht es${R.saetze.length === r.schritte.length ? '<span class="rs-haken">✓</span>' : ''}</h3>
    <ol>${schritte || leer('…')}</ol>
    <p data-k="schluss">${R.schluss ? esc(R.schluss) : '<span class="rs-leer">Schlusssatz …</span>'}</p>
    ${R.tipp ? `<p data-k="tipp"><b>Tipp:</b> ${esc(R.tipp)}</p>` : ''}`;
}

/* Satz-Werkstatt: die 12 Sätze – fertige als Satz, offene als Stichwörter */
function werkBlattHtml(fuerEnde = false) {
  const zeilen = WERKSTATT.map((w, k) => (R.werk[k]
    ? `<li data-k="w:${k}">${esc(R.werk[k].satz)}</li>`
    : `<li data-k="w:${k}" class="rs-stich"><span class="${!fuerEnde && k === S.sub ? 'rs-jetzt' : ''}">${esc(w.stich)}</span></li>`)).join('');
  return `
    <h2>Sätze für Rezepte</h2>
    <h3>✏️ Meine Rezeptsätze${R.werk.length === WERKSTATT.length ? '<span class="rs-haken">✓</span>' : ''}</h3>
    <ol>${zeilen}</ol>`;
}

function zeigeBlatt(neu) {
  const blatt = $('blatt');
  blatt.innerHTML = S.modus === 'werkstatt' ? werkBlattHtml() : blattHtml();
  const el = neu && blatt.querySelector(`[data-k="${CSS.escape(neu)}"]`);
  const ziel = el || blatt.querySelector('.rs-jetzt');
  if (el && !bewegungArm) el.classList.add('rs-neu');
  /* nur im Blatt scrollen, nie die Seite */
  if (ziel) {
    const oben = ziel.offsetTop - blatt.clientHeight * 0.4;
    blatt.scrollTop = Math.max(0, oben);
  }
  return el;
}

/* Emoji fliegt vom Knopf auf das Rezeptblatt */
function fliegen(emoji, von, zu) {
  if (bewegungArm || !von || !zu || !emoji) return;
  const a = von.getBoundingClientRect(), b = zu.getBoundingClientRect();
  const f = document.body.appendChild(Object.assign(document.createElement('span'), { className: 'rs-flug', textContent: emoji }));
  f.style.left = `${a.left + 8}px`; f.style.top = `${a.top + a.height / 2 - 18}px`;
  const dx = b.left + 4 - a.left - 8, dy = b.top - a.top - a.height / 2 + 18;
  const anim = f.animate([
    { transform: 'translate(0,0) scale(1)' },
    { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 60}px) scale(1.4)`, offset: 0.5 },
    { transform: `translate(${dx}px, ${dy}px) scale(.6)`, opacity: 0.2 },
  ], { duration: 650, easing: 'ease-in-out' });
  anim.onfinish = () => f.remove();
}

/* ---------- Aufgaben-Tafel ---------- */
const optionen = $('optionen');
const weiterBtn = document.querySelector('[data-action="weiter"]');

function aufgabe({ auftrag, merke = '' }) {
  const werk = S.modus === 'werkstatt';
  $('schritt-name').textContent = werk
    ? `Satz-Werkstatt · Satz ${S.sub + 1} von ${WERKSTATT.length}`
    : `Schritt ${S.station + 1} von ${STATIONEN.length} · ${STATIONEN[S.station].name}`;
  $('auftrag').textContent = auftrag;
  $('merke').textContent = merke;
  $('merke').hidden = !merke;
  $('rueckmeldung').textContent = '';
  optionen.innerHTML = '';
  weiterBtn.hidden = true;
  S.fertig = false;
  $('fortschritt').textContent = werk ? `✏️ ${S.sub + 1} / ${WERKSTATT.length}` : `${S.rezept.emoji} ${S.station + 1} / ${STATIONEN.length}`;
  $('aufgabe').scrollTop = 0;
}
function knopf(text, emoji, onClick, parent = optionen) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'gt-option';
  b.innerHTML = emoji ? `<b aria-hidden="true">${emoji}</b><span>${esc(text)}</span>` : esc(text);
  b.dataset.wert = text;
  b.addEventListener('click', () => onClick(b));
  parent.appendChild(b);
  return b;
}
function raster(klein = false) {
  const d = document.createElement('div');
  d.className = `rs-raster${klein ? ' rs-klein' : ''}`;
  optionen.appendChild(d);
  return d;
}
function koch(art) {
  const k = $('koch');
  k.classList.remove('rs-hops', 'rs-wackel');
  void k.offsetWidth;
  k.classList.add(art);
}
function falsch(button, text) {
  S.fehler++;
  if (button) { button.classList.add('gt-bad'); button.disabled = true; }
  $('rueckmeldung').textContent = `🤔 ${text}`;
  sound.falsch();
  koch('rs-wackel');
}
function gut(text) {
  $('rueckmeldung').textContent = text;
  sound.richtig();
  koch('rs-hops');
}
/* (Teil-)Aufgabe gelöst: Weiter-Knopf zeigen */
function geschafft(text) {
  gut(`✅ ${text}`);
  S.fertig = true;
  optionen.querySelectorAll('button').forEach((b) => { b.disabled = true; });
  weiterBtn.hidden = false;
  weiterBtn.focus({ preventScroll: true, focusVisible: false });
  /* Weiter-Knopf sichtbar machen – nur die Tafel scrollt, nie die Seite */
  const a = $('aufgabe');
  a.scrollTop = a.scrollHeight;
}
const mischen = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function ersterFokus() { optionen.querySelector('button:not(:disabled), textarea')?.focus({ preventScroll: true, focusVisible: false }); }

/* ---------- Stationen ---------- */
const STATION = {
  titel() {
    const r = S.rezept;
    aufgabe({ auftrag: `Welche Überschrift passt zu deinem Rezept „${r.thema}“?`, merke: '💡 Die Überschrift ist kurz. Sie sagt, was du kochst oder backst.' });
    R.jetzt = 'titel';
    zeigeBlatt();
    for (const [text, warum] of mischen([[r.titel.r, null], ...r.titel.f])) {
      knopf(text, '', (b) => {
        if (warum) return falsch(b, `${warum} Versuch es noch einmal!`);
        b.classList.add('gt-good');
        R.titel = text;
        zeigeBlatt('titel');
        geschafft('Genau! Kurz und klar – so weiß jeder, was es gibt.');
      });
    }
  },

  zutaten() {
    const r = S.rezept;
    aufgabe({ auftrag: `Was brauchst du für ${r.thema}? Tippe alle Zutaten an.`, merke: '💡 Bei den Zutaten steht alles, was du essen kannst – mit der Menge davor.' });
    R.jetzt = null;
    zeigeBlatt();
    const zahl = document.createElement('p');
    zahl.className = 'rs-zahl';
    const zaehlen = () => { zahl.textContent = `${R.zutaten.length} von ${r.zutaten.length} Zutaten gefunden`; };
    const box = raster();
    for (const z of mischen([...r.zutaten.map((x) => ({ ...x, ok: true })), ...r.falscheZutaten])) {
      knopf(z.z, z.e, (b) => {
        if (!z.ok) return falsch(b, `${z.z}? Das passt nicht zu ${r.thema}. Such weiter!`);
        b.classList.add('rs-fertig'); b.disabled = true;
        R.zutaten.push(z.z);
        fliegen(z.e, b, zeigeBlatt(`z:${z.z}`));
        zaehlen();
        if (R.zutaten.length === r.zutaten.length) geschafft('Super! Alle Zutaten stehen auf deinem Rezept.');
        else { gut('👍 Richtig!'); }
      }, box);
    }
    optionen.appendChild(zahl);
    zaehlen();
  },

  mengen() {
    const r = S.rezept;
    const m = r.mengen[S.sub];
    aufgabe({ auftrag: `Welche Menge passt zu „${m.z}“? (${S.sub + 1} von ${r.mengen.length})`, merke: '💡 Die Menge steht vor der Zutat. Gramm (g) zeigt die Waage, Milliliter (ml) der Messbecher.' });
    R.jetzt = `m:${m.z}`;
    zeigeBlatt();
    const box = raster(true);
    for (const o of mischen([m.r, ...m.f])) {
      knopf(`${o} ${m.z}`, '', (b) => {
        if (o !== m.r) return falsch(b, `„${o} ${m.z}“ – das geht doch nicht! Versuch es noch einmal.`);
        b.classList.add('gt-good');
        R.mengen.push(m.z);
        R.jetzt = null;
        zeigeBlatt(`z:${m.z}`);
        geschafft(m.e);
      }, box);
    }
  },

  geraete() {
    const r = S.rezept;
    aufgabe({ auftrag: 'Welche Küchengeräte brauchst du? Tippe alle an.', merke: '💡 Unter „Das brauchen wir“ stehen die Sachen, mit denen du arbeitest.' });
    R.jetzt = null;
    zeigeBlatt();
    const zahl = document.createElement('p');
    zahl.className = 'rs-zahl';
    const zaehlen = () => { zahl.textContent = `${R.geraete.length} von ${r.geraete.length} Geräten gefunden`; };
    const box = raster();
    for (const g of mischen([...r.geraete.map((x) => ({ ...x, ok: true })), ...r.falscheGeraete])) {
      knopf(g.z, g.e, (b) => {
        if (!g.ok) return falsch(b, `${g.z}? Das brauchst du zum Kochen nicht. Such weiter!`);
        b.classList.add('rs-fertig'); b.disabled = true;
        R.geraete.push(g.z);
        fliegen(g.e, b, zeigeBlatt(`g:${g.z}`));
        zaehlen();
        if (R.geraete.length === r.geraete.length) geschafft('Prima! Jetzt hast du alles beisammen.');
        else gut('👍 Richtig!');
      }, box);
    }
    optionen.appendChild(zahl);
    zaehlen();
  },

  reihenfolge() {
    const r = S.rezept;
    aufgabe({ auftrag: 'Was machst du zuerst, was danach? Tippe die Schritte der Reihe nach an.', merke: '💡 Das ist dein Schreibplan: kurze Stichwörter in der richtigen Reihenfolge.' });
    R.jetzt = null;
    zeigeBlatt();
    const vorher = (i) => r.schritte[i].nach ?? (i ? [i - 1] : []);
    for (const i of mischen(r.schritte.map((_, i) => i))) {
      knopf(r.schritte[i].stich, '', (b) => {
        if (!vorher(i).every((n) => R.plan.includes(n))) return falsch(null, 'Das kommt noch nicht dran. Was musst du vorher machen?');
        R.plan.push(i);
        b.classList.add('rs-fertig'); b.disabled = true;
        b.textContent = `${R.plan.length}. ${r.schritte[i].stich}`;
        zeigeBlatt(`p:${R.plan.length - 1}`);
        if (R.plan.length === r.schritte.length) geschafft('Toll! Dein Schreibplan ist fertig. Jetzt werden daraus Sätze.');
        else gut('👍 Richtig!');
      });
    }
  },

  saetze() {
    const r = S.rezept;
    const k = S.sub;
    const n = r.schritte.length;
    const schritt = r.schritte[R.plan[k]];
    const stelle = k === 0 ? 'anfang' : k === n - 1 ? 'ende' : 'mitte';
    aufgabe({
      auftrag: `Mach aus dem Stichwort „${schritt.stich}“ einen Satz. (${k + 1} von ${n})`,
      merke: '💡 Nimm jedes Mal einen anderen Satzanfang. Ein Rezept steht in der Gegenwart und in der Wir-Form: Zuerst waschen wir …',
    });
    R.jetzt = `s:${k}`;
    zeigeBlatt();
    const benutzt = R.saetze.map((s) => ALLE_ANFAENGE.find((a) => s.startsWith(`${a} `)));
    let anfang = null, verb = null;

    const satz = document.createElement('p');
    satz.className = 'rs-satz';
    satz.setAttribute('aria-live', 'polite');
    const zeigeSatz = () => {
      satz.innerHTML = `<span class="rs-luecke${anfang ? ' rs-voll' : ' rs-aktiv'}">${anfang ? esc(anfang) : '?'}</span> `
        + `<span class="rs-luecke${verb ? ' rs-voll' : anfang ? ' rs-aktiv' : ''}">${verb ? esc(verb) : '?'}</span> ${esc(schritt.rest)}.`;
    };
    optionen.appendChild(satz);
    zeigeSatz();

    const fertig = () => {
      if (!anfang || !verb) return;
      R.saetze[k] = `${anfang} ${verb} ${schritt.rest}.`;
      R.jetzt = null;
      zeigeBlatt(`s:${k}`);
      geschafft(k === n - 1 ? 'Wunderbar! Alle Schritte sind jetzt richtige Sätze.' : 'Schöner Satz! Er steht jetzt auf deinem Rezept.');
    };

    const l1 = Object.assign(document.createElement('p'), { className: 'rs-label', textContent: '1. Satzanfang' });
    optionen.appendChild(l1);
    const box1 = raster(true);
    for (const a of ALLE_ANFAENGE) {
      const b = knopf(a, '', () => {
        const art = SATZANFAENGE.anfang.includes(a) ? 'anfang' : SATZANFAENGE.ende.includes(a) ? 'ende' : 'mitte';
        if (art !== stelle) {
          return falsch(b, stelle === 'anfang' ? 'Das ist der erste Schritt. Mit welchem Wort fängst du an?'
            : stelle === 'ende' ? 'Das ist der letzte Schritt. Welches Wort passt zum Schluss?'
              : `„${a}“ passt hier nicht. Nimm ein Wort für die Mitte, zum Beispiel „Dann“.`);
        }
        anfang = a;
        b.classList.add('gt-good');
        box1.querySelectorAll('button').forEach((x) => { x.disabled = true; });
        /* Satzanfang steht im Satz – die Auswahl macht Platz für die Verben */
        box1.hidden = true; l1.hidden = true;
        l2.hidden = false; box2.hidden = false;
        zeigeSatz();
        gut('👍 Guter Satzanfang! Jetzt das Verb.');
        box2.querySelector('button:not(:disabled)')?.focus({ preventScroll: true, focusVisible: false });
      }, box1);
      if (benutzt.includes(a)) { b.disabled = true; b.title = 'schon benutzt'; b.style.textDecoration = 'line-through'; }
    }

    const l2 = Object.assign(document.createElement('p'), { className: 'rs-label', textContent: '2. Verb (Tunwort) für „wir“' });
    optionen.appendChild(l2);
    const box2 = raster(true);
    for (const v of mischen([schritt.v, ...schritt.f])) {
      const b = knopf(v, '', () => {
        if (v === schritt.f[0]) return falsch(b, `„${v}“ passt zu „du“. Ein Rezept schreiben wir in der Wir-Form: Wir …`);
        if (v !== schritt.v) return falsch(b, `„${v}“ ist Vergangenheit. Ein Rezept schreiben wir in der Gegenwart.`);
        verb = v;
        b.classList.add('gt-good');
        box2.querySelectorAll('button').forEach((x) => { x.disabled = true; });
        zeigeSatz();
        fertig();
      }, box2);
    }
    l2.hidden = true; box2.hidden = true;
  },

  schluss() {
    const r = S.rezept;
    aufgabe({ auftrag: 'Welcher Schlusssatz passt zu deinem Rezept?', merke: '💡 Am Schluss wünschst du „Guten Appetit!“ oder gibst einen letzten Hinweis.' });
    R.jetzt = 'schluss';
    zeigeBlatt();
    for (const [text, warum] of mischen([[r.schluss.r, null], ...r.schluss.f])) {
      knopf(text, '', (b) => {
        if (warum) return falsch(b, `${warum} Versuch es noch einmal!`);
        b.classList.add('gt-good');
        R.schluss = text;
        R.jetzt = null;
        zeigeBlatt('schluss');
        geschafft('Ein toller Schluss!');
      });
    }
  },

  tipp() {
    const r = S.rezept;
    aufgabe({ auftrag: 'Jetzt bist du dran: Schreib selbst einen Tipp für dein Rezept – in der Wir-Form.', merke: `💡 Zum Beispiel: „${r.tipp}“` });
    R.jetzt = null;
    zeigeBlatt();
    const feld = document.createElement('textarea');
    feld.className = 'rs-text';
    feld.id = 'tipp-text';
    feld.maxLength = 160;
    feld.rows = 2;
    feld.setAttribute('aria-label', 'Dein Tipp');
    feld.placeholder = 'Mein Tipp: …';
    feld.autocapitalize = 'sentences';
    feld.spellcheck = false;
    optionen.appendChild(feld);
    const liste = document.createElement('ul');
    liste.className = 'rs-pruefliste';
    optionen.appendChild(liste);
    const reihe = document.createElement('div');
    reihe.className = 'gt-row';
    const ok = Object.assign(document.createElement('button'), { type: 'button', className: 'gt-btn', textContent: '✓ Fertig' });
    ok.dataset.action = 'tipp-fertig';
    const beispiel = Object.assign(document.createElement('button'), { type: 'button', className: 'gt-btn gt-alt', textContent: '📋 Beispiel nehmen' });
    beispiel.dataset.action = 'tipp-beispiel';
    reihe.append(ok, beispiel);
    optionen.appendChild(reihe);

    const pruefen = () => {
      const t = feld.value.trim();
      const punkte = [
        [/^[A-ZÄÖÜ]/.test(t), 'Großer Anfangsbuchstabe'],
        [t.split(/\s+/).filter((w) => /[a-zäöüß]/i.test(w)).length >= 4, 'Mindestens 4 Wörter'],
        [/[.!]$/.test(t), 'Punkt oder Ausrufezeichen am Ende'],
      ];
      liste.innerHTML = punkte.map(([j, text]) => `<li class="${j ? 'rs-ok' : ''}">${j ? '✅' : '⬜'} ${text}</li>`).join('');
      return punkte.every(([j]) => j);
    };
    const fertig = (text) => {
      R.tipp = text;
      zeigeBlatt('tipp');
      feld.disabled = true;
      sound.richtig();
      koch('rs-hops');
      beenden();
    };
    feld.addEventListener('input', () => { pruefen(); $('rueckmeldung').textContent = ''; });
    ok.addEventListener('click', () => {
      if (pruefen()) return fertig(feld.value.trim().replace(/\s+/g, ' '));
      const t = feld.value.trim();
      $('rueckmeldung').textContent = !t ? '✏️ Schreib zuerst deinen Tipp in das Feld.'
        : '✏️ Fast! Schau auf die Liste: Was fehlt noch?';
    });
    beispiel.addEventListener('click', () => { feld.value = r.tipp; pruefen(); feld.focus({ preventScroll: true }); });
    pruefen();
  },
};

/* ---------- Satz-Werkstatt: ein Satz aus Stichwörtern ---------- */
function werkSatz() {
  const k = S.sub;
  const n = WERKSTATT.length;
  const w = WERKSTATT[k];
  const stelle = k === 0 ? 'anfang' : k === n - 1 ? 'ende' : 'mitte';
  aufgabe({
    auftrag: 'Bau aus den Stichwörtern einen Satz in der Wir-Form.',
    merke: `💡 Jeden Satzanfang höchstens ${WERKSTATT_MAX}×. Danach kommt gleich das Verb: Zuerst stellen wir …`,
  });
  R.jetzt = null;
  zeigeBlatt();
  let anfang = null, verb = null;
  const teile = [];

  const karte = document.createElement('p');
  karte.className = 'rs-stichkarte';
  karte.innerHTML = `<small>Stichwörter</small>${esc(w.stich)}`;
  const satz = document.createElement('p');
  satz.className = 'rs-satz';
  satz.setAttribute('aria-live', 'polite');
  const zeigeSatz = () => {
    const luecke = (wert, aktiv) => `<span class="rs-luecke${wert ? ' rs-voll' : aktiv ? ' rs-aktiv' : ''}">${wert ? esc(wert) : '?'}</span>`;
    const rest = teile.length ? ` ${teile.map((t) => `<span class="rs-baustein">${esc(t)}</span>`).join(' ')}` : '';
    const offen = teile.length < w.mitte.length + (w.ende ? 1 : 0);
    satz.innerHTML = `${luecke(anfang, true)} ${luecke(verb, !!anfang)} wir${rest} <span class="rs-nw">${offen ? luecke(null, !!verb) : ''}.</span>`;
  };
  const label = Object.assign(document.createElement('p'), { className: 'rs-label' });
  const box = document.createElement('div');
  optionen.append(karte, satz, label, box);
  zeigeSatz();
  const neuesRaster = (text, klein) => {
    label.textContent = text;
    box.innerHTML = '';
    box.className = `rs-raster${klein ? ' rs-klein' : ''}`;
    return box;
  };

  /* 1. Satzanfang – jeder höchstens WERKSTATT_MAX-mal */
  const schritt1 = () => {
    neuesRaster('1. Satzanfang', true);
    for (const a of ALLE_ANFAENGE) {
      const frei = WERKSTATT_MAX - R.werk.filter((x) => x.anfang === a).length;
      const b = knopf(a, '', () => {
        const art = SATZANFAENGE.anfang.includes(a) ? 'anfang' : SATZANFAENGE.ende.includes(a) ? 'ende' : 'mitte';
        if (art !== stelle) {
          return falsch(b, stelle === 'anfang' ? 'Das ist der erste Satz. Mit welchem Wort fängst du an?'
            : stelle === 'ende' ? 'Das ist der letzte Satz. Welches Wort passt zum Schluss?'
              : `„${a}“ passt hier nicht. Nimm ein Wort für die Mitte, zum Beispiel „Dann“.`);
        }
        anfang = a;
        zeigeSatz();
        gut('👍 Guter Satzanfang! Jetzt das Verb.');
        schritt2();
      }, box);
      b.insertAdjacentHTML('beforeend', ` <small class="rs-rest" aria-label="noch ${Math.max(0, frei)}-mal">${'●'.repeat(Math.max(0, frei))}${'○'.repeat(WERKSTATT_MAX - Math.max(0, frei))}</small>`);
      if (frei <= 0) { b.disabled = true; b.title = 'schon 2× benutzt'; b.classList.add('rs-verbraucht'); }
    }
  };

  /* 2. Verb in der Wir-Form (bei geteilten Verben auch die Grundform zur Auswahl) */
  const schritt2 = () => {
    neuesRaster('2. Verb (Tunwort) für „wir“', true);
    for (const v of mischen([w.v, ...w.f, ...(w.inf ? [w.inf] : [])])) {
      const b = knopf(v, '', () => {
        if (v === w.inf) return falsch(b, `„${v}“ ist die Grundform. Im Satz wird das Verb geteilt: wir ${w.v} … ${w.ende}.`);
        if (v === w.f[0]) return falsch(b, `„${v}“ passt zu „du“. Wir schreiben in der Wir-Form: wir …`);
        if (v !== w.v) return falsch(b, `„${v}“ ist Vergangenheit. Ein Rezept schreiben wir in der Gegenwart.`);
        verb = v;
        zeigeSatz();
        gut('👍 Richtiges Verb! Jetzt die Satzteile der Reihe nach.');
        schritt3();
      }, box);
    }
    ersterFokus();
  };

  /* 3. Satzbausteine der Reihe nach – der Ende-Baustein kommt zuletzt, Stichwort-Formen passen nicht */
  const schritt3 = () => {
    neuesRaster('3. Satzteile – tippe sie der Reihe nach an', false);
    const alle = mischen([
      ...w.mitte.map((t) => ({ t })),
      ...(w.ende ? [{ t: w.ende, ende: true }] : []),
      ...(w.falle || []).map(([t, h]) => ({ t, h })),
    ]);
    for (const x of alle) {
      const b = knopf(x.t, '', () => {
        if (x.h) return falsch(b, x.h);
        if (x.ende && teile.length < w.mitte.length) {
          S.fehler++;
          $('rueckmeldung').textContent = `🤔 „${x.t}“ kommt ganz ans Ende des Satzes.${w.inf ? ` Das Verb hat zwei Teile: wir ${w.v} … ${w.ende}.` : ''}`;
          sound.falsch();
          koch('rs-wackel');
          return;
        }
        teile.push(x.t);
        b.classList.add('rs-fertig'); b.disabled = true;
        zeigeSatz();
        if (teile.length < w.mitte.length + (w.ende ? 1 : 0)) return gut('👍 Richtig!');
        R.werk[k] = { anfang, satz: `${anfang} ${verb} wir ${teile.join(' ')}.` };
        zeigeBlatt(`w:${k}`);
        geschafft(k === n - 1 ? 'Wunderbar! Alle Stichwörter sind jetzt schöne Sätze.' : 'Schöner Satz! Er steht jetzt auf deinem Blatt.');
      }, box);
    }
    ersterFokus();
  };
  schritt1();
}

/* ---------- Ablauf ---------- */
function setPhase(phase) {
  S.phase = phase;
  kit.setState(phase === 'menu' ? 'menu' : phase === 'ende' ? 'end' : 'play');
  /* Die Szene bewegt sich nur wenig (Dampf) – wenige Bilder genügen, spart Akku */
  loop.setMaxFps(phase === 'play' ? 24 : 12);
  $('hud').hidden = phase !== 'play';
  $('arbeit').hidden = phase !== 'play';
}

function starten(modus = 'rezept') {
  R = neuesBlatt();
  Object.assign(S, { modus, station: 0, sub: 0, fehler: 0, start: performance.now() });
  kit.show(null);
  setPhase('play');
  station();
}

function station() {
  if (S.modus === 'werkstatt') werkSatz();
  else STATION[STATIONEN[S.station].id]();
  ersterFokus();
}

function weiter() {
  if (!S.fertig) return;
  if (S.modus === 'werkstatt') {
    if (S.sub < WERKSTATT.length - 1) { S.sub++; return station(); }
    return beenden();
  }
  const id = STATIONEN[S.station].id;
  if (id === 'mengen' && S.sub < S.rezept.mengen.length - 1) { S.sub++; return station(); }
  if (id === 'saetze' && S.sub < S.rezept.schritte.length - 1) { S.sub++; return station(); }
  S.station++;
  S.sub = 0;
  station();
}

async function beenden() {
  const sekunden = Math.round((performance.now() - S.start) / 1000);
  const werk = S.modus === 'werkstatt';
  const sterne = werk ? (S.fehler <= 2 ? 3 : S.fehler <= 6 ? 2 : 1) : (S.fehler <= 1 ? 3 : S.fehler <= 4 ? 2 : 1);
  const lob = sterne === 3 ? (werk ? 'Wie ein echter Rezept-Profi!' : 'Wie ein echter Profi-Koch!') : sterne === 2 ? 'Sehr gut gemacht!' : 'Geschafft! Beim nächsten Mal klappt es noch besser.';
  $('ende-sterne').textContent = '⭐'.repeat(sterne);
  $('ende-titel').textContent = werk ? 'Alle 12 Sätze sind fertig!' : 'Dein Rezept ist fertig!';
  $('ende-text').textContent = werk ? `Satz-Werkstatt: ${lob}` : `${S.rezept.art} „${R.titel}“: ${lob}`;
  $('ende-heft').textContent = werk ? '✍️ Schreib deine Sätze jetzt schön in dein Heft ab!' : '✍️ Schreib dein Rezept jetzt schön in dein Heft ab!';
  $('ergebnis').textContent = `Fehlversuche: ${S.fehler} · Zeit: ${sekunden} s`;
  $('ende-blatt').innerHTML = werk ? werkBlattHtml(true) : blattHtml(true);
  /* Ergebnis für die Bestenliste (weniger Fehlversuche sind besser, bei Gleichstand zählt die Zeit) */
  const variant = werk ? 'werkstatt' : '';
  storage.saveScore({ points: S.fehler, seconds: sekunden, ...(werk ? { variant } : {}) });
  /* Rezeptbuch: bestes Ergebnis je Thema, Werkstatt: beste Sterne */
  const buch = ladeBuch();
  let werkstatt = ladeWerkstatt();
  if (werk) werkstatt = Math.max(werkstatt, sterne);
  else buch[S.rezept.id] = Math.max(buch[S.rezept.id] || 0, sterne);
  storage.saveProgress({ buch, ...(werkstatt ? { werkstatt } : {}) });
  sound.gewonnen();
  setPhase('ende');
  kit.show('ende');
  $('rekord').textContent = '';
  try {
    const alle = await storage.getScores({ variant });
    const best = alle.reduce((b, x) => (b == null || x.points < b ? x.points : b), null);
    if (best != null) $('rekord').textContent = `🏅 Dein Rekord: ${best} Fehlversuche`;
  } catch { /* ohne Verbindung */ }
}

/* Vorlesen (wenn das Gerät es kann) */
function vorlesen() {
  if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(`${$('auftrag').textContent} ${$('merke').textContent.replace('💡', '')}`);
  u.lang = 'de-DE';
  u.rate = 0.9;
  const stimme = speechSynthesis.getVoices().find((v) => v.lang?.startsWith('de'));
  if (stimme) u.voice = stimme;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

/* ---------- Eingaben ---------- */
input.on('aktion', () => {
  if (S.phase === 'menu') starten('rezept');
  else if (S.phase === 'play' && S.fertig) weiter();
});
document.querySelector('[data-action="start"]').addEventListener('click', () => starten('rezept'));
document.querySelector('[data-action="werkstatt"]').addEventListener('click', () => starten('werkstatt'));
document.querySelector('[data-action="anderes"]').addEventListener('click', () => themaWaehlen(S.rezept.id));
weiterBtn.addEventListener('click', weiter);
document.querySelector('[data-action="nochmal"]').addEventListener('click', () => {
  if (S.modus === 'rezept') themaWaehlen(S.rezept.id);
  starten(S.modus);
});
document.querySelector('[data-action="menue"]').addEventListener('click', () => { themaWaehlen(S.rezept.id); setPhase('menu'); kit.show('start'); });
const vorleseBtn = document.querySelector('[data-action="vorlesen"]');
vorleseBtn.hidden = !('speechSynthesis' in window);
vorleseBtn.addEventListener('click', vorlesen);

/* Größe und Drehung: Canvas scharf halten, Tisch neu malen */
kit.viewport.onResize(() => { view = fitCanvas(canvas); tisch = null; loop.renderOnce(); });

/* Zugang für den Durchspiel-Test (tools/spieltests/rezept-schreibkueche.js) – ändert nichts am Spiel */
window.SPIEL = {
  rezepte: REZEPTE,
  satzanfaenge: SATZANFAENGE,
  werkstatt: WERKSTATT,
  werkstattMax: WERKSTATT_MAX,
  loop,
  rezept: () => S.rezept,
  state: () => ({ modus: S.modus, werk: R.werk.map((x) => x.satz), phase: S.phase, station: STATIONEN[S.station]?.id, nr: S.station, sub: S.sub, fehler: S.fehler, fertig: S.fertig, plan: [...R.plan], saetze: [...R.saetze], titel: R.titel }),
  /* Thema festlegen (vor dem Start) */
  thema(id) { S.rezept = REZEPTE.find((r) => r.id === id); zeigeThema(); },
};

themaWaehlen();
setPhase('menu');
kit.show('start');
loop.start();
