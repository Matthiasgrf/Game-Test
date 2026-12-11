/* 10000 – Würfelspiel mit 6 Würfeln für 1 bis 6 Spieler. Regeln: docs/GAME_STANDARD.md, Inhalt: readme.md

   Ablauf: Start (Anzahl, Namen, echte Würfel oder Würfel in der App, Hausregeln) → Block. Wer dran ist,
   ist markiert. Echte Würfel: „Punkte eintragen“ → Zahlenfeld (oder „Niete“). Würfel in der App: würfeln,
   Würfel mit Punkten antippen (rauslegen), weiterwürfeln oder aufschreiben; ohne Punkte im Wurf = Niete,
   die Punkte des Zuges sind weg. Hat jemand 10000, sind alle anderen noch einmal dran, dann Rangliste.
   Nichts wird gespeichert außer den Hausregeln auf diesem Gerät (kein Spielstand, keine Bestenliste). */
import { startKit } from '../shared/kit/kit.js';

const ZIEL = 10000;
const FARBEN = ['var(--p0)', 'var(--p1)', 'var(--p2)', 'var(--p3)', 'var(--p4)', 'var(--p5)'];
const MAX_SPIELER = 6;

/* ---------- Würfel als SVG (Augen mit Licht, Fläche mit Verlauf) ---------- */
const AUGEN = {
  1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[27, 27], [50, 50], [73, 73]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]],
  6: [[29, 25], [71, 25], [29, 50], [71, 50], [29, 75], [71, 75]],
};
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <radialGradient id="zt-auge" cx="38%" cy="35%" r="70%"><stop offset="0" stop-color="#5a6275"/><stop offset=".55" stop-color="#1c2232"/><stop offset="1" stop-color="#0c0f18"/></radialGradient>
  <radialGradient id="zt-eins" cx="38%" cy="35%" r="70%"><stop offset="0" stop-color="#ff8a8a"/><stop offset=".6" stop-color="#d0262f"/><stop offset="1" stop-color="#8c1219"/></radialGradient>
  <linearGradient id="zt-flaeche" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e2ddd3"/></linearGradient>
</defs></svg>`);
function wuerfelSvg(n, mitFlaeche = false) {
  const flaeche = mitFlaeche ? '<rect x="5" y="5" width="90" height="90" rx="20" fill="url(#zt-flaeche)" stroke="#a89f8c" stroke-width="4"/>' : '';
  const r = n === 1 ? 12 : 9.5;
  const farbe = n === 1 ? 'url(#zt-eins)' : 'url(#zt-auge)';
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${flaeche}${(AUGEN[n] || []).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${farbe}"/>`).join('')}</svg>`;
}

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduziert = matchMedia('(prefers-reduced-motion: reduce)');
const zahl = (n) => String(n);

/* ---------- Kit: Leiste, Pause, Ton ---------- */
let autoPause = false;
const kit = startKit({
  key: 'zehntausend',
  orientation: 'any',
  /* Es läuft keine Zeit. Geht das Handy zwischen zwei Würfen aus, ist beim Zurückkommen sofort der Block da. */
  pause: () => { autoPause = document.hidden; },
  resume: () => { autoPause = false; },
  pauseButtons: [
    { label: '📜 Punkte-Tabelle', action: () => zeigeTabelle() },
    { label: '🔄 Neues Spiel', action: () => kit.show('neu') },
  ],
});
const { input, sound, storage } = kit;

/* ---------- Hausregeln (nur auf diesem Gerät gemerkt) ---------- */
const STANDARD_REGELN = { einstieg: 0, strasse: 2000, paare: 1500 };
const R = { ...STANDARD_REGELN };
for (const k of Object.keys(R)) {
  const v = Number(storage.setting(`regel-${k}`, R[k]));
  if (Number.isFinite(v)) R[k] = v;
}

/* Punkte für rausgelegte Würfel (alle müssen zählen, sonst -1) */
function wertung(w) {
  if (!w.length) return 0;
  const c = [0, 0, 0, 0, 0, 0, 0];
  w.forEach((x) => c[x]++);
  if (w.length === 6) {
    if (c.slice(1).every((n) => n === 1)) return R.strasse;
    if (R.paare && c.slice(1).filter((n) => n === 2).length === 3) return R.paare;
  }
  let s = 0;
  for (let f = 1; f <= 6; f++) {
    const n = c[f];
    if (n >= 3) s += (f === 1 ? 1000 : f * 100) * 2 ** (n - 3);
    else if (f === 1) s += 100 * n;
    else if (f === 5) s += 50 * n;
    else if (n > 0) return -1;
  }
  return s;
}
/* Welche Würfel eines Wurfs bringen Punkte? (leer = Niete) */
function wertende(w) {
  const c = [0, 0, 0, 0, 0, 0, 0];
  w.forEach((x) => c[x]++);
  if (w.length === 6 && (c.slice(1).every((n) => n === 1) || (R.paare && c.slice(1).filter((n) => n === 2).length === 3))) return w.map((_, i) => i);
  return w.map((x, i) => (x === 1 || x === 5 || c[x] >= 3 ? i : -1)).filter((i) => i >= 0);
}

/* ---------- Zustand ---------- */
const S = {
  phase: 'menu',              // menu | play | fertig
  anzahl: 2,
  namen: ['', '', '', '', '', ''],
  modus: 'app',               // echt | app
  spieler: [],                // [{ name, farbe }]
  zuege: [],                  // Punkte je Zug der Reihe nach (Spieler = Index % Anzahl), 0 = Niete
  zug: null,                  // laufender Zug in der App
  rollt: false,
  neu: -1,                    // zuletzt eingetragener Zug (kurze Animation)
  tasten: null,               // offenes Zahlenfeld { i (Zug-Index), text }
  rowH: 42,
};
const neuerZug = () => ({ wurf: 0, wuerfel: [], lage: [], auswahl: new Set(), raus: [], punkte: 0, niete: false });

/* ---------- Rechnen: alles aus der Liste der Züge ---------- */
function auswertung() {
  const n = S.spieler.length;
  const sp = S.spieler.map(() => ({ zuege: [], gesamt: 0, drin: R.einstieg === 0 }));
  let zielIndex = -1;
  S.zuege.forEach((v, i) => {
    const s = sp[i % n];
    const drinVor = s.drin;
    let zaehlt = v;
    if (!s.drin) { if (v > 0 && v >= R.einstieg) s.drin = true; else zaehlt = 0; }
    s.gesamt += zaehlt;
    s.zuege.push({ i, v, zaehlt, drinVor, gesamt: s.gesamt });
    if (zielIndex < 0 && s.gesamt >= ZIEL) zielIndex = i;
  });
  const fertig = zielIndex >= 0 && S.zuege.length >= zielIndex + n;
  return { sp, zielIndex, fertig };
}
const dran = () => S.zuege.length % S.spieler.length;
const runde = () => Math.floor(S.zuege.length / S.spieler.length) + 1;
const dot = (p) => `<span class="dot" style="background:${S.spieler[p].farbe}"></span>`;
/* War der Spieler vor diesem Zug schon drin? (Einstieg) */
function drinVorZug(i) {
  const a = auswertung();
  const s = a.sp[i % S.spieler.length];
  const z = s.zuege.find((x) => x.i === i);
  return z ? z.drinVor : s.drin;
}

/* ---------- Startfenster ---------- */
function startFenster() {
  document.querySelectorAll('#anzahl [data-n]').forEach((b) => {
    const an = Number(b.dataset.n) === S.anzahl;
    b.classList.toggle('an', an);
    b.setAttribute('aria-pressed', an);
  });
  document.querySelectorAll('#modus [data-modus]').forEach((b) => {
    const an = b.dataset.modus === S.modus;
    b.classList.toggle('an', an);
    b.setAttribute('aria-pressed', an);
  });
  document.querySelectorAll('.regel-wahl').forEach((g) => g.querySelectorAll('[data-wert]').forEach((b) => {
    const an = Number(b.dataset.wert) === R[g.dataset.regel];
    b.classList.toggle('an', an);
    b.setAttribute('aria-pressed', an);
  }));
  $('spieler-wahl').hidden = S.modus === 'zaehler';
  $('regeln-kurz').textContent = `· ${R.einstieg ? `Einstieg ${R.einstieg}` : 'ohne Einstieg'} · Straße ${R.strasse} · 3 Paare ${R.paare || '–'}`;
  const box = $('namen');
  box.querySelectorAll('input').forEach((f, i) => { S.namen[i] = f.value; });
  box.innerHTML = '';
  for (let i = 0; i < S.anzahl; i++) {
    const label = document.createElement('label');
    label.innerHTML = `<span class="dot" style="background:${FARBEN[i]}"></span>`;
    const f = document.createElement('input');
    Object.assign(f, { type: 'text', value: S.namen[i], placeholder: `Spieler ${i + 1}`, maxLength: 14, autocomplete: 'off', spellcheck: false });
    f.setAttribute('aria-label', `Name von Spieler ${i + 1}`);
    f.setAttribute('autocapitalize', 'words');
    f.setAttribute('enterkeyhint', i < S.anzahl - 1 ? 'next' : 'go');
    f.dataset.i = i;
    f.addEventListener('input', () => { S.namen[i] = f.value; });
    f.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const next = box.querySelector(`input[data-i="${i + 1}"]`);
      if (next) next.focus(); else { f.blur(); starten(); }
    });
    label.appendChild(f);
    box.appendChild(label);
  }
}

/* ---------- Block ---------- */
let letzteAnzahl = -1;
function zeichneBlock(a) {
  const n = S.spieler.length;
  const spielt = S.phase === 'play';
  const d = dran();
  const best = Math.max(...a.sp.map((s) => s.gesamt));
  $('block').style.setProperty('--n', n);
  $('block-kopf').innerHTML = `<div class="nr">Runde</div>${S.spieler.map((s, p) => {
    const g = a.sp[p].gesamt;
    const schloss = R.einstieg && !a.sp[p].drin ? `<span class="schloss">🔒 ab ${R.einstieg}</span>` : '<span class="balken"><i></i></span>';
    const cls = ['kopf', spielt && p === d && n > 1 ? 'dran' : '', n > 1 && g > 0 && g === best ? 'vorne' : ''].join(' ');
    return `<div class="${cls}" style="--farbe:${s.farbe};--stand:${Math.min(100, (g / ZIEL) * 100).toFixed(1)}%">
      <span class="wer">${esc(s.name)}</span><span class="summe">${zahl(g)}</span>${schloss}</div>`;
  }).join('')}`;

  const zeilen = spielt ? runde() : Math.ceil(S.zuege.length / n);
  const echt = S.modus === 'echt';
  let html = '';
  for (let r = 0; r < zeilen; r++) {
    html += `<div class="zeile"><div class="nr">${r + 1}</div>`;
    for (let p = 0; p < n; p++) {
      const i = r * n + p;
      const z = a.sp[p].zuege[r];
      const tag = echt ? 'button type="button"' : 'div';
      const ende = echt ? 'button' : 'div';
      const name = S.spieler[p].name;
      if (z) {
        const klein = z.v === 0 ? '<small class="minus">✗ Niete</small>'
          : z.zaehlt === 0 ? `<small class="minus">✗ unter ${R.einstieg}</small>` : `<small>+${zahl(z.v)}</small>`;
        const label = `${name}, Runde ${r + 1}: ${z.v === 0 ? 'Niete' : `${z.v} Punkte`}, zusammen ${z.gesamt}`;
        html += `<${tag} class="eintrag${S.neu === i ? ' neu' : ''}" data-i="${i}" aria-label="${esc(label)}"><b>${zahl(z.gesamt)}</b>${klein}</${ende}>`;
      } else if (spielt && i === S.zuege.length) {
        const live = !echt && S.zug && !S.zug.niete && S.zug.punkte + auswahlPunkte() > 0 ? S.zug.punkte + Math.max(0, auswahlPunkte()) : 0;
        const inhalt = live ? `<b>${zahl(a.sp[p].gesamt + live)}?</b><small>+${zahl(live)}</small>` : '<b></b>';
        html += `<${tag} class="eintrag dran${live ? ' vorschau' : ''}" data-i="${i}" data-dran="1" aria-label="${esc(`${name} ist dran${echt ? ': Punkte eintragen' : ''}`)}">${inhalt}</${ende}>`;
      } else html += '<div class="eintrag"></div>';
    }
    html += '</div>';
  }
  const liste = $('block-liste');
  liste.innerHTML = html;
  if (S.zuege.length !== letzteAnzahl) { liste.scrollTop = liste.scrollHeight; letzteAnzahl = S.zuege.length; }
  S.neu = -1;
}

/* ---------- Würfeltisch ---------- */
function auswahlWuerfel() { return [...S.zug.auswahl].map((i) => S.zug.wuerfel[i]); }
function auswahlPunkte() { return S.zug && S.zug.auswahl.size ? wertung(auswahlWuerfel()) : 0; }

function zeichneTisch(a) {
  const z = S.zug;
  const spielt = S.phase === 'play';
  const p = dran();
  const sel = auswahlPunkte();
  const zugSumme = z.punkte + Math.max(0, sel);
  $('zug-punkte').innerHTML = `<small>Zug</small>${zahl(zugSumme)}`;

  /* Würfel im Wurf-Feld: nur die, die noch nicht rausgelegt sind */
  const feld = $('wurf-feld');
  const anzahl = z.wurf ? z.wuerfel.length : 6 - z.raus.reduce((s, g) => s + g.w.length, 0) || 6;
  while (feld.children.length < anzahl) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'wuerfel offen';
    const i = feld.children.length;
    b.addEventListener('click', () => antippen(i));
    feld.appendChild(b);
  }
  while (feld.children.length > anzahl) feld.lastChild.remove();
  const wertet = new Set(z.wurf && !z.niete ? wertende(z.wuerfel) : []);
  [...feld.children].forEach((b, i) => {
    const w = z.wurf ? z.wuerfel[i] : 0;
    if (!S.rollt) b.innerHTML = w ? wuerfelSvg(w) : '';
    b.classList.toggle('offen', !w);
    b.classList.toggle('raus', !!w && z.auswahl.has(i));
    b.classList.toggle('wertet', !!w && wertet.has(i) && !S.rollt);
    const l = z.lage[i] || [0, 0, 0];
    b.style.setProperty('--dx', `${l[0]}px`);
    b.style.setProperty('--dy', `${l[1]}px`);
    b.style.setProperty('--rot', `${l[2]}deg`);
    b.setAttribute('aria-label', w ? `Würfel ${i + 1}: ${w}${z.auswahl.has(i) ? ', rausgelegt' : ''}` : `Würfel ${i + 1}: noch nicht gewürfelt`);
    b.setAttribute('aria-pressed', z.auswahl.has(i));
  });

  /* Rausgelegt in diesem Zug */
  $('rausgelegt').innerHTML = z.raus.map((g) => (g.feuer ? `<span class="gruppe feuer" title="Alle 6 Würfel waren draußen">🔥<span>${g.p}</span></span>`
    : `<span class="gruppe">${g.w.map((w) => wuerfelSvg(w, true)).join('')}<span>+${g.p}</span></span>`)).join('');

  /* Hinweis und Knöpfe */
  const hinweis = $('hinweis');
  const drin = a.sp[p]?.drin;
  let text = '';
  let art = '';
  const bleiben = z.wuerfel.length - z.auswahl.size;
  const nochNoetig = !drin && R.einstieg ? R.einstieg - zugSumme : 0;
  if (!spielt) text = '';
  else if (S.rollt) text = 'Die Würfel rollen …';
  else if (!z.wurf) text = z.punkte ? `🔥 Alle 6 Würfel wieder frei! ${z.punkte} im Zug.` : `${esc(S.spieler[p].name)}: Würfeln!`;
  else if (!z.auswahl.size) text = 'Tippe Würfel mit Punkten an (1, 5 oder 3 gleiche).';
  else if (sel < 0) {
    const c = [0, 0, 0, 0, 0, 0, 0];
    auswahlWuerfel().forEach((w) => c[w]++);
    const ohne = [2, 3, 4, 6].find((f) => c[f] > 0 && c[f] < 3);
    text = ohne ? `Die ${ohne} bringt so keine Punkte. Tippe sie nochmal an.` : 'So bringen die Würfel keine Punkte.';
    art = 'falsch';
  } else if (nochNoetig > 0) { text = `+${sel}. Zum Einstieg fehlen noch ${nochNoetig}.`; art = 'gut'; }
  else { text = `+${sel} rausgelegt. Weiter oder aufschreiben?`; art = 'gut'; }
  hinweis.textContent = text;
  hinweis.className = `hinweis ${art}`;

  const gueltig = z.wurf > 0 && z.auswahl.size > 0 && sel > 0;
  const darfWuerfeln = spielt && !S.rollt && !z.niete && (!z.wurf || gueltig);
  const btn = $('wuerfeln');
  btn.disabled = !darfWuerfeln;
  btn.firstChild.textContent = z.wurf ? '🎲 Weiter' : '🎲 Würfeln';
  const naechste = z.wurf ? (bleiben || 6) : anzahl;
  $('wuerfeln-text').textContent = `${naechste} ${naechste === 1 ? 'Würfel' : 'Würfel'}${z.wurf && !bleiben ? ' 🔥' : ''}`;
  const schreiben = $('schreiben');
  schreiben.disabled = !(spielt && !S.rollt && gueltig && nochNoetig <= 0);
  $('schreiben-text').textContent = gueltig ? `${zugSumme} Punkte` : z.wurf ? 'erst rauslegen' : 'erst würfeln';
  $('alle').disabled = !(spielt && z.wurf && !S.rollt && !z.niete);

  /* Niete */
  const niete = $('niete');
  if (z.niete && niete.hidden) {
    const next = S.spieler[dran()].name;
    $('niete-text').textContent = `Niete! Kein Würfel bringt Punkte.${z.verloren ? ` ${S.spieler[z.wer].name} verliert ${z.verloren} Punkte.` : ''}`;
    $('niete-weiter').textContent = S.spieler.length > 1 ? `🎲 ${next} ist dran` : '🎲 Nächster Zug';
  }
  niete.hidden = !z.niete;
}

/* ---------- Anzeigen ---------- */
function zeichne() {
  if (S.phase === 'menu') return;
  if (S.phase === 'zaehler') { zeichneZaehler(); return; }
  const a = auswertung();
  zeichneBlock(a);
  if (S.modus === 'app') zeichneTisch(a);
  const spielt = S.phase === 'play';
  const d = dran();
  const status = $('status');
  if (S.phase === 'fertig') status.innerHTML = '<button type="button" id="zum-ergebnis">🏆 Ergebnis</button>';
  else {
    const letzte = a.zielIndex >= 0 && S.spieler.length > 1;
    const eng = kit.viewport.width < 520;
    const vorne = letzte ? (eng ? '🏁 ' : '🏁 Letzte Runde · ') : eng ? '' : `Runde ${runde()} · `;
    status.innerHTML = S.spieler.length > 1 ? `${vorne}${dot(d)}${esc(S.spieler[d].name)}` : `Runde ${runde()}`;
  }
  $('zum-ergebnis')?.addEventListener('click', zeigeErgebnis);
  const mitten = S.modus === 'app' && S.zug && S.zug.wurf > 0 && !S.zug.niete;
  $('zurueck').disabled = !S.zuege.length || mitten || S.rollt;
  if (S.modus === 'echt') {
    $('leiste').hidden = !spielt;
    $('eintragen-knopf').innerHTML = `✏️ Punkte eintragen<small>${S.spieler.length > 1 ? `${esc(S.spieler[d].name)} ist dran` : `Runde ${runde()}`}</small>`;
  }
}

/* ---------- Größe ---------- */
function layout() {
  if ($('spiel').hidden) return;
  const H = kit.viewport.height;
  const quer = matchMedia('(min-aspect-ratio: 6/5)').matches;
  S.rowH = quer && H < 500 ? 36 : 42;
  $('block').style.setProperty('--row-h', `${S.rowH}px`);
  $('block').classList.toggle('schmal', $('block').clientWidth / S.spieler.length < 70);
  if (S.modus !== 'app') return;
  const feld = $('wurf-feld');
  const tisch = $('tisch');
  const breite = tisch.clientWidth - 30;
  const gap = 10;
  const eineReihe = Math.floor((breite - 5 * gap) / 6);
  let reihen = 1;
  let size = Math.min(MAX_W, eineReihe);
  if (eineReihe < 48) { reihen = 2; size = Math.min(MAX_W, Math.floor((breite - 2 * gap) / 3)); }
  if (quer) {
    /* Tisch rechts: Höhe ist fest, Würfel passen sich an */
    const hoehe = tisch.clientHeight - 40 - 34 - 58 - 4 * 6 - 18 - 24;
    const eins = Math.min(size, hoehe);
    const zwei = Math.min(MAX_W, Math.floor((breite - 2 * gap) / 3), Math.floor((hoehe - 12) / 2));
    /* 2 Reihen à 3, wenn die Würfel so deutlich größer werden (oder in einer Reihe nicht passen) */
    if (zwei > eins * 1.15) { reihen = 2; size = zwei; } else size = eins;
    size = Math.max(44, size);
    feld.style.height = '';
  } else feld.style.height = `${reihen * size + (reihen - 1) * 12 + 30}px`;
  feld.style.maxWidth = reihen === 2 ? `${3 * size + 2 * gap + 4}px` : '';
  feld.style.margin = '0 auto';
  feld.style.width = '100%';
  document.documentElement.style.setProperty('--wsize', `${size}px`);
}
const MAX_W = 100;   // größte Würfel (Tablet, Computer)
kit.viewport.onResize(() => layout());

/* ---------- Ablauf ---------- */
function setPhase(phase) {
  S.phase = phase;
  kit.setState(phase === 'menu' ? 'menu' : phase === 'fertig' ? 'end' : 'play');
  $('hud').hidden = phase === 'menu';
  $('spiel').hidden = phase === 'menu' || phase === 'zaehler';
  $('zaehler').hidden = phase !== 'zaehler';
  $('zurueck').hidden = phase === 'zaehler';
  $('spiel').classList.toggle('echt', S.modus === 'echt');
  $('tisch').hidden = phase === 'menu' || S.modus !== 'app';
  $('leiste').hidden = phase !== 'play' || S.modus !== 'echt';
  wachBleiben(phase === 'play' || phase === 'zaehler');
}

function starten() {
  if (S.modus === 'zaehler') { zaehlerStarten(); return; }
  $('namen').querySelectorAll('input').forEach((f, i) => { S.namen[i] = f.value; });
  S.spieler = Array.from({ length: S.anzahl }, (_, i) => ({ name: S.namen[i].trim() || `Spieler ${i + 1}`, farbe: FARBEN[i] }));
  neuesSpiel();
}

function neuesSpiel() {
  if (S.modus === 'zaehler') { zaehlerStarten(); return; }
  clearTimeout(endeTimer);
  S.zuege = [];
  S.zug = neuerZug();
  S.rollt = false;
  letzteAnzahl = -1;
  kit.show(null);
  setPhase('play');
  layout();
  zeichne();
  if (S.spieler.length > 1) kit.toast(`🎲 ${S.spieler[0].name} fängt an`);
}

/* Zug ins Ergebnis schreiben (Punkte oder 0 = Niete), dann ist der Nächste dran */
function zugFertig(v, { toast = true } = {}) {
  const p = dran();
  const vorher = auswertung();
  S.zuege.push(v);
  S.neu = S.zuege.length - 1;
  const a = auswertung();
  const next = S.spieler.length > 1 && !a.fertig ? ` – ${S.spieler[dran()].name} ist dran` : '';
  if (v > 0 && a.sp[p].zuege.at(-1).zaehlt > 0) {
    sound.melody([[740, 0.06], [988, 0.1]], 'sine', 0.14);
    if (!vorher.sp[p].drin && a.sp[p].drin && R.einstieg) kit.toast(`🔓 ${S.spieler[p].name} ist drin!${next}`, 1700);
    else if (toast) kit.toast(`✍️ ${S.spieler[p].name}: +${v}${next}`, 1500);
  } else {
    sound.beep(260, 0.16, 'triangle', 0.14);
    if (toast) kit.toast(`💥 ${v ? `Unter ${R.einstieg}` : 'Niete'}${next}`, 1500);
  }
  if (vorher.zielIndex < 0 && a.zielIndex >= 0 && !a.fertig) {
    kit.toast(`🏁 ${S.spieler[p].name} hat ${a.sp[p].gesamt}! Alle anderen sind noch einmal dran.`, 2600);
    sound.melody([[660, 0.08], [880, 0.08], [1175, 0.16]]);
  }
  pruefeEnde();
  zeichne();
}

function rueckgaengig() {
  if (!S.zuege.length || S.rollt) return;
  const i = S.zuege.length - 1;
  S.zuege.pop();
  S.zug = neuerZug();
  clearTimeout(endeTimer);
  if (S.phase === 'fertig') { kit.show(null); setPhase('play'); }
  sound.beep(500, 0.07, 'triangle', 0.1);
  kit.toast(`↶ ${S.spieler[i % S.spieler.length].name}: Runde ${Math.floor(i / S.spieler.length) + 1} zurückgenommen`, 1500);
  pruefeEnde();
  zeichne();
}

let endeTimer = 0;
function pruefeEnde() {
  const { fertig } = auswertung();
  if (fertig && S.phase === 'play') {
    setPhase('fertig');
    endeTimer = setTimeout(zeigeErgebnis, 800);
  } else if (!fertig && S.phase === 'fertig') {
    clearTimeout(endeTimer);
    kit.show(null);
    setPhase('play');
  }
}

const toastWeg = () => document.querySelector('.gt-toast')?.classList.remove('gt-show');
function zeigeErgebnis() {
  if (S.phase !== 'fertig') return;
  toastWeg();
  const a = auswertung();
  const liste = S.spieler.map((s, p) => ({ p, s, g: a.sp[p].gesamt, z: a.sp[p].zuege })).sort((x, y) => y.g - x.g);
  const medaille = ['🥇', '🥈', '🥉', '4.', '5.', '6.'];
  let platz = 0;
  $('rangliste').innerHTML = liste.map((e, i) => {
    if (i === 0 || e.g < liste[i - 1].g) platz = i;
    const nieten = e.z.filter((z) => z.v === 0).length;
    const bester = Math.max(0, ...e.z.map((z) => z.zaehlt));
    return `<li class="${platz === 0 ? 'sieger' : ''}"><span class="platz">${S.spieler.length > 1 ? medaille[platz] : '🎲'}</span>
      <span class="wer">${dot(e.p)}${esc(e.s.name)}<small>${e.z.length} Züge · bester Zug ${bester} · ${nieten} ${nieten === 1 ? 'Niete' : 'Nieten'}</small></span>
      <span class="pkt">${e.g}</span></li>`;
  }).join('');
  const sieger = liste.filter((e) => e.g === liste[0].g);
  if (S.spieler.length === 1) {
    $('ende-titel').textContent = 'Geschafft!';
    $('ende-text').textContent = `${liste[0].g} Punkte in ${liste[0].z.length} Zügen. Super!`;
  } else if (sieger.length > 1) {
    $('ende-titel').textContent = 'Unentschieden!';
    $('ende-text').textContent = `${sieger.map((e) => e.s.name).join(' und ')} haben je ${liste[0].g} Punkte.`;
  } else {
    $('ende-titel').textContent = `${liste[0].s.name} gewinnt!`;
    $('ende-text').textContent = `Mit ${liste[0].g} Punkten. Glückwunsch!`;
  }
  sound.gewonnen();
  konfetti();
  kit.show('ende');
}

function konfetti() {
  if (reduziert.matches) return;
  const box = document.createElement('div');
  box.className = 'konfetti';
  const farben = ['#ff8a1f', '#ffd43b', '#4dabf7', '#51cf66', '#f06595', '#fff'];
  for (let i = 0; i < 44; i++) {
    const c = document.createElement('i');
    c.style.left = `${Math.random() * 100}%`;
    c.style.background = farben[i % farben.length];
    c.style.animationDelay = `${Math.random() * 0.9}s`;
    c.style.animationDuration = `${2 + Math.random() * 1.4}s`;
    box.appendChild(c);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 4000);
}

/* ---------- Echte Würfel: Zahlenfeld ---------- */
function oeffneTasten(i) {
  if (S.modus !== 'echt') return;
  if (i > S.zuege.length || (i === S.zuege.length && S.phase !== 'play')) return;
  const n = S.spieler.length;
  const p = i % n;
  const alt = S.zuege[i];
  S.tasten = { i, text: alt ? String(alt) : '' };
  const neu = i === S.zuege.length;
  $('tasten-titel').innerHTML = `${n > 1 ? `${dot(p)}${esc(S.spieler[p].name)} · ` : ''}${neu ? `Runde ${Math.floor(i / n) + 1}` : `Runde ${Math.floor(i / n) + 1} ändern`}`;
  toastWeg();
  tastenZeichnen();
  kit.show('tasten');
  $('tasten-ok').focus({ preventScroll: true, focusVisible: false });
}
function tastenPruefen() {
  const t = S.tasten;
  const v = Number(t.text || 0);
  if (!t.text || v === 0) return { v, ok: false, text: 'Punkte eintippen – oder Niete.' };
  if (v % 50) return { v, ok: false, text: 'Punkte gibt es immer in 50er-Schritten.', falsch: true };
  if (R.einstieg && !drinVorZug(t.i) && v < R.einstieg) return { v, ok: false, text: `Zum Einstieg braucht man mindestens ${R.einstieg}.`, falsch: true };
  return { v, ok: true, text: t.i === S.zuege.length ? '' : `vorher: ${S.zuege[t.i] || 'Niete'}` };
}
function tastenZeichnen() {
  const r = tastenPruefen();
  const anz = $('anzeige');
  anz.textContent = S.tasten.text || '0';
  anz.classList.toggle('leer', !S.tasten.text);
  const h = $('tasten-hinweis');
  h.textContent = r.text;
  h.classList.toggle('falsch', !!r.falsch);
  $('tasten-ok').disabled = !r.ok;
  $('tasten-ok').textContent = r.ok ? `✓ ${r.v} eintragen` : '✓ Eintragen';
}
function taste(k) {
  const t = S.tasten;
  if (!t) return;
  if (k === '⌫') t.text = t.text.slice(0, -1);
  else if (t.text.length < 5) t.text = (t.text + k).replace(/^0+/, '').slice(0, 5);
  sound.beep(600, 0.03, 'square', 0.04);
  tastenZeichnen();
}
function tastenEintragen(v) {
  const t = S.tasten;
  if (!t) return;
  S.tasten = null;
  kit.show(null);
  if (t.i === S.zuege.length) { zugFertig(v); return; }
  if (S.zuege[t.i] === v) return;
  S.zuege[t.i] = v;
  S.neu = t.i;
  sound.melody([[740, 0.06], [988, 0.1]], 'sine', 0.12);
  kit.toast('✏️ Geändert', 1100);
  pruefeEnde();
  zeichne();
}
function tastenBauen() {
  const box = $('tasten');
  for (const k of ['7', '8', '9', '4', '5', '6', '1', '2', '3', '⌫', '0', '00']) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'gt-option';
    b.textContent = k;
    b.dataset.taste = k;
    if (k === '⌫') b.setAttribute('aria-label', 'Löschen');
    b.addEventListener('click', () => taste(k));
    box.appendChild(b);
  }
  $('tasten-ok').addEventListener('click', () => { const r = tastenPruefen(); if (r.ok) tastenEintragen(r.v); });
  document.querySelector('[data-action="tasten-niete"]').addEventListener('click', () => tastenEintragen(0));
  document.querySelector('[data-action="abbrechen"]').addEventListener('click', () => { S.tasten = null; kit.show(null); });
  document.addEventListener('keydown', (e) => {
    if (!S.tasten || $('tasten').closest('[data-screen]').hidden) return;
    if (/^[0-9]$/.test(e.key)) { e.preventDefault(); taste(e.key); }
    else if (e.key === 'Backspace') { e.preventDefault(); taste('⌫'); }
    else if (e.key === 'Enter') { e.preventDefault(); const r = tastenPruefen(); if (r.ok) tastenEintragen(r.v); }
  });
}

/* ---------- Würfel in der App ---------- */
function lage() { return [Math.round((Math.random() - 0.5) * 8), Math.round((Math.random() - 0.5) * 10), Math.round((Math.random() - 0.5) * 26)]; }

function antippen(i) {
  const z = S.zug;
  if (S.phase !== 'play' || !z.wurf || S.rollt || z.niete || kit.paused) return;
  if (z.auswahl.has(i)) z.auswahl.delete(i); else z.auswahl.add(i);
  sound.beep(z.auswahl.has(i) ? 700 : 520, 0.05, 'triangle', 0.1);
  zeichne();
}

function alleRaus() {
  const z = S.zug;
  if (S.phase !== 'play' || !z.wurf || S.rollt || z.niete) return;
  z.auswahl = new Set(wertende(z.wuerfel));
  sound.beep(760, 0.06, 'triangle', 0.1);
  zeichne();
}

let rollTimer = 0;
const testWuerfe = [];
function wuerfeln() {
  const z = S.zug;
  if (S.modus !== 'app' || S.phase !== 'play' || S.rollt || z.niete || kit.paused) return;
  let anzahl = 6;
  if (z.wurf) {
    const sel = auswahlPunkte();
    if (!z.auswahl.size || sel <= 0) { kit.toast('Erst Würfel mit Punkten rauslegen 👆', 1500); return; }
    z.raus.push({ w: auswahlWuerfel().sort(), p: sel });
    z.punkte += sel;
    anzahl = z.wuerfel.length - z.auswahl.size;
    if (!anzahl) {   /* alle 6 rausgelegt: mit allen 6 weiter */
      anzahl = 6;
      z.raus = [{ w: [], p: z.punkte, feuer: true }];
      kit.toast(`🔥 Alle 6 Würfel wieder frei! ${z.punkte} im Zug.`, 1800);
      sound.melody([[660, 0.07], [880, 0.07], [1100, 0.12]], 'triangle', 0.12);
    }
  } else anzahl = 6 - z.raus.reduce((s, g) => s + g.w.length, 0) || 6;
  z.wurf++;
  z.auswahl = new Set();
  const vorgabe = testWuerfe.shift();   // nur im Durchspiel-Test
  const ziel = Array.from({ length: anzahl }, (_, i) => vorgabe?.[i] || 1 + Math.floor(Math.random() * 6));
  z.wuerfel = ziel.map(() => 0);
  z.lage = ziel.map(() => lage());
  for (let k = 0; k < 6; k++) sound.beep(180 + Math.random() * 260, 0.035, 'square', 0.05, k * 0.065);
  const fertig = () => {
    clearInterval(rollTimer);
    S.rollt = false;
    z.wuerfel = ziel;
    nachWurf();
  };
  if (reduziert.matches) return fertig();
  S.rollt = true;
  zeichne();
  const knoepfe = [...$('wurf-feld').children];
  knoepfe.forEach((b) => {
    b.classList.remove('rollt', 'offen');
    void b.offsetWidth;   // Animation neu starten
    b.classList.add('rollt');
    b.innerHTML = wuerfelSvg(1 + Math.floor(Math.random() * 6));
  });
  rollTimer = setInterval(() => {
    knoepfe.forEach((b) => { b.innerHTML = wuerfelSvg(1 + Math.floor(Math.random() * 6)); });
  }, 70);
  setTimeout(fertig, 480);
}

/* Nach jedem Wurf: Niete? Dann ist der Zug vorbei, die Punkte sind weg */
function nachWurf() {
  const z = S.zug;
  if (!wertende(z.wuerfel).length) {
    z.niete = true;
    z.verloren = z.punkte;
    z.wer = dran();
    zugFertig(0, { toast: false });
    return;
  }
  const c = [0, 0, 0, 0, 0, 0, 0];
  z.wuerfel.forEach((x) => c[x]++);
  if (c.some((n) => n >= 5)) { kit.toast(`🤩 ${Math.max(...c)} gleiche!`, 1500); sound.gewonnen(); }
  else if (z.wuerfel.length === 6 && wertung(z.wuerfel) === R.strasse) { kit.toast('🤩 Straße!', 1500); sound.gewonnen(); }
  zeichne();
}

function nieteWeiter() {
  S.zug = neuerZug();
  $('niete').hidden = true;
  zeichne();
}

function aufschreiben() {
  const z = S.zug;
  if (S.modus !== 'app' || S.phase !== 'play' || S.rollt || z.niete || !z.wurf) return;
  const sel = auswahlPunkte();
  if (!z.auswahl.size || sel <= 0) return;
  const a = auswertung();
  const summe = z.punkte + sel;
  if (!a.sp[dran()].drin && summe < R.einstieg) return;
  S.zug = neuerZug();
  zugFertig(summe);
}

/* ---------- Nur Zähler: echte Würfel antippen, die App rechnet die Punkte eines Wurfs ---------- */
const Z = { wuerfel: [], zug: [] };   // angetippte Würfel, Punkte der gemerkten Würfe im Zug

/* Welche der angetippten Würfel zählen, und wie viele Punkte bringen sie? */
function zaehlerPunkte() {
  const zaehlen = new Set(wertende(Z.wuerfel));
  return { zaehlen, punkte: zaehlen.size ? wertung(Z.wuerfel.filter((_, i) => zaehlen.has(i))) : 0 };
}

function zaehlerStarten() {
  clearTimeout(endeTimer);
  Z.wuerfel = [];
  Z.zug = [];
  kit.show(null);
  setPhase('zaehler');
  zeichne();
}

function zaehlerBauen() {
  const pad = $('z-pad');
  for (let n = 1; n <= 6; n++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = wuerfelSvg(n);
    b.dataset.augen = n;
    b.setAttribute('aria-label', `Würfel mit ${n} dazu`);
    b.addEventListener('click', () => zaehlerDazu(n));
    pad.appendChild(b);
  }
  $('z-weg').addEventListener('click', () => { if (Z.wuerfel.length) { Z.wuerfel.pop(); sound.beep(420, 0.05, 'triangle', 0.08); zeichne(); } });
  $('z-leeren').addEventListener('click', () => { Z.wuerfel = []; sound.beep(380, 0.06, 'triangle', 0.08); zeichne(); });
  $('z-merken').addEventListener('click', zaehlerMerken);
  $('z-zug-neu').addEventListener('click', () => {
    Z.zug = [];
    Z.wuerfel = [];
    sound.beep(500, 0.07, 'triangle', 0.1);
    kit.toast('🔄 Neuer Zug', 1100);
    zeichne();
  });
  document.addEventListener('keydown', (e) => {
    if (S.phase !== 'zaehler' || fensterOffen() || kit.paused) return;
    if (/^[1-6]$/.test(e.key)) { e.preventDefault(); zaehlerDazu(Number(e.key)); }
    else if (e.key === 'Backspace') { e.preventDefault(); $('z-weg').click(); }
  });
}

let zLetzte = -1;
function zaehlerDazu(n) {
  if (S.phase !== 'zaehler' || Z.wuerfel.length >= 6) return;
  Z.wuerfel.push(n);
  sound.beep(500 + n * 60, 0.04, 'square', 0.05);
  zeichne();
}

function zaehlerMerken() {
  const { punkte } = zaehlerPunkte();
  if (S.phase !== 'zaehler' || !punkte) return;
  Z.zug.push(punkte);
  Z.wuerfel = [];
  sound.melody([[740, 0.06], [988, 0.1]], 'sine', 0.14);
  kit.toast(`➕ ${punkte} – Zug ${Z.zug.reduce((a, b) => a + b, 0)}`, 1300);
  zeichne();
}

function zeichneZaehler() {
  const { zaehlen, punkte } = zaehlerPunkte();
  const w = Z.wuerfel;
  const el = $('z-punkte');
  el.textContent = String(punkte);
  el.classList.toggle('z-niete', w.length > 0 && !punkte);
  if (punkte !== zLetzte) { el.classList.remove('neu'); void el.offsetWidth; el.classList.add('neu'); zLetzte = punkte; }

  /* Hinweis: was zählt, was nicht */
  const h = $('z-hinweis');
  const ohne = w.filter((_, i) => !zaehlen.has(i));
  const c = [0, 0, 0, 0, 0, 0, 0];
  w.forEach((x) => c[x]++);
  let text = 'Tippe unten die Würfel an, die du gewürfelt hast.';
  let art = '';
  if (w.length && !punkte) { text = Z.zug.length ? '💥 Niete! Der Zug ist weg – 🔄 neuer Zug.' : '💥 Niete! Kein Würfel bringt Punkte.'; art = 'falsch'; }
  else if (w.length === 6 && zaehlen.size === 6 && c.slice(1).every((x) => x === 1)) { text = '🤩 Straße!'; art = 'gut'; }
  else if (w.length === 6 && zaehlen.size === 6 && R.paare && c.slice(1).filter((x) => x === 2).length === 3) { text = '🤩 3 Paare!'; art = 'gut'; }
  else if (ohne.length) { text = `${[...new Set(ohne)].sort().join(', ')} ${ohne.length === 1 ? 'zählt' : 'zählen'} nicht.`; art = 'falsch'; }
  else if (w.length) { text = w.length === 6 ? '🔥 Alle 6 zählen – mit allen 6 weiter!' : 'Alle Würfel zählen.'; art = 'gut'; }
  h.textContent = text;
  h.className = `z-hinweis ${art}`;

  /* angetippte Würfel (antippen = wieder weg) */
  const gew = $('z-gewaehlt');
  gew.innerHTML = '';
  w.forEach((n, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = wuerfelSvg(n, true);
    b.classList.toggle('zaehlt-nicht', !zaehlen.has(i));
    b.setAttribute('aria-label', `${n}${zaehlen.has(i) ? '' : ', zählt nicht'} – antippen zum Entfernen`);
    b.addEventListener('click', () => { Z.wuerfel.splice(i, 1); sound.beep(420, 0.05, 'triangle', 0.08); zeichne(); });
    gew.appendChild(b);
  });
  for (let i = w.length; i < 6; i++) gew.insertAdjacentHTML('beforeend', '<span class="platz" aria-hidden="true"></span>');

  /* Zug: gemerkte Würfe zusammen */
  const summe = Z.zug.reduce((a, b) => a + b, 0);
  $('z-zug').textContent = summe;
  $('z-verlauf').textContent = Z.zug.length ? Z.zug.map((p) => `+${p}`).join(' ') : '➕ zählt Würfe zusammen';
  $('z-zug-neu').disabled = !Z.zug.length && !w.length;

  $('z-pad').querySelectorAll('button').forEach((b) => { b.disabled = w.length >= 6; });
  $('z-weg').disabled = !w.length;
  $('z-leeren').disabled = !w.length;
  $('z-merken').disabled = !punkte;
  $('z-merken-text').textContent = punkte ? `+${punkte} → ${summe + punkte}` : w.length ? 'Niete' : 'erst antippen';
  $('status').textContent = '🧮 Zähler';
}

/* ---------- Punkte-Tabelle ---------- */
let tabelleZurueck = null;
function zeigeTabelle() {
  const w = (...a) => `<span class="klein-w">${a.map((n) => wuerfelSvg(n, true)).join('')}</span>`;
  const zeilen = [
    [w(1), 'jede 1', 100],
    [w(5), 'jede 5', 50],
    [w(1, 1, 1), '3 × 1', 1000],
    [w(2, 2, 2), '3 × 2', 200],
    [w(3, 3, 3), '3 × 3', 300],
    [w(4, 4, 4), '3 × 4', 400],
    [w(5, 5, 5), '3 × 5', 500],
    [w(6, 6, 6), '3 × 6', 600],
    ['', '4 gleiche: doppelt so viel wie 3 gleiche, z. B. 4 × 4', 800],
    ['', '5 gleiche: 4-mal so viel, z. B. 5 × 2', 800],
    ['', '6 gleiche: 8-mal so viel, z. B. 6 × 3', 2400],
    [w(1, 2, 3, 4, 5, 6), 'Straße', R.strasse],
  ];
  if (R.paare) zeilen.push([w(2, 2, 4, 4, 6, 6), '3 Paare', R.paare]);
  $('tabelle').innerHTML = zeilen.map(([bild, text, p]) => `<tr><td>${bild} ${text}</td><td>${p}</td></tr>`).join('');
  $('regeln-text').innerHTML = [
    'Nach jedem Wurf mindestens einen Würfel mit Punkten rauslegen.',
    'Dann weiterwürfeln mit dem Rest – oder aufschreiben.',
    'Bringt ein Wurf keine Punkte: Niete! Die Punkte des Zuges sind weg.',
    'Sind alle 6 Würfel rausgelegt, geht es mit allen 6 weiter.',
    'Punkte zählen nur aus einem Wurf: Eine 3 aus diesem und zwei 3er aus dem nächsten Wurf sind kein Dreier.',
    R.einstieg ? `Einstieg: Erst ein Zug mit mindestens ${R.einstieg} Punkten zählt.` : 'Ohne Einstieg: Jeder Zug zählt.',
    `Wer zuerst ${ZIEL} hat: Alle anderen sind noch einmal dran. Dann gewinnt, wer am meisten hat.`,
  ].map((t) => `<li>${t}</li>`).join('');
  tabelleZurueck = [...document.querySelectorAll('[data-screen]')].find((s) => !s.hidden && s.dataset.screen !== 'tabelle')?.dataset.screen || null;
  kit.show('tabelle');
}

/* ---------- Bildschirm wach halten, solange gespielt wird ---------- */
let wachSperre = null;
async function wachBleiben(an) {
  try {
    if (!an) { await wachSperre?.release(); wachSperre = null; return; }
    if (wachSperre || !('wakeLock' in navigator) || document.hidden) return;
    wachSperre = await navigator.wakeLock.request('screen');
    wachSperre.addEventListener('release', () => { wachSperre = null; });
  } catch { wachSperre = null; /* nicht erlaubt oder nicht vorhanden – egal */ }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  if (autoPause && kit.paused) kit.resume();
  wachBleiben(S.phase === 'play');
});

/* ---------- Eingaben ---------- */
document.querySelectorAll('#anzahl [data-n]').forEach((b) => b.addEventListener('click', () => { S.anzahl = Number(b.dataset.n); startFenster(); }));
document.querySelectorAll('#modus [data-modus]').forEach((b) => b.addEventListener('click', () => { S.modus = b.dataset.modus; startFenster(); }));
document.querySelectorAll('.regel-wahl').forEach((g) => g.querySelectorAll('[data-wert]').forEach((b) => b.addEventListener('click', () => {
  R[g.dataset.regel] = Number(b.dataset.wert);
  storage.setSetting(`regel-${g.dataset.regel}`, R[g.dataset.regel]);
  startFenster();
})));
document.querySelector('[data-action="start"]').addEventListener('click', starten);
document.querySelector('[data-action="tabelle"]').addEventListener('click', zeigeTabelle);
document.querySelector('[data-action="tabelle-zu"]').addEventListener('click', () => kit.show(tabelleZurueck));
document.querySelector('[data-action="nochmal"]').addEventListener('click', neuesSpiel);
document.querySelector('[data-action="block"]').addEventListener('click', () => kit.show(null));
const zumStart = () => { clearTimeout(endeTimer); setPhase('menu'); startFenster(); kit.show('start'); };
document.querySelector('[data-action="neue-spieler"]').addEventListener('click', zumStart);
document.querySelector('[data-action="neu-gleich"]').addEventListener('click', neuesSpiel);
document.querySelector('[data-action="neu-andere"]').addEventListener('click', zumStart);
document.querySelector('[data-action="neu-nein"]').addEventListener('click', () => kit.show(null));
$('zurueck').addEventListener('click', rueckgaengig);
$('tabelle-knopf').addEventListener('click', zeigeTabelle);
$('wuerfeln').addEventListener('click', wuerfeln);
$('schreiben').addEventListener('click', aufschreiben);
$('alle').addEventListener('click', alleRaus);
$('niete-weiter').addEventListener('click', nieteWeiter);
$('eintragen-knopf').addEventListener('click', () => oeffneTasten(S.zuege.length));
$('niete-knopf').addEventListener('click', () => { if (S.phase === 'play') zugFertig(0); });
$('block-liste').addEventListener('click', (e) => {
  const b = e.target.closest('button.eintrag');
  if (b) oeffneTasten(Number(b.dataset.i));
});
const fensterOffen = () => [...document.querySelectorAll('[data-screen]')].some((s) => !s.hidden);
input.on('aktion', () => {
  if (S.phase === 'zaehler' && !fensterOffen() && !kit.paused) { zaehlerMerken(); return; }
  if (fensterOffen() || kit.paused || S.modus !== 'app' || S.phase !== 'play') return;
  if (S.zug.niete) nieteWeiter(); else wuerfeln();
});
/* Tasten 1–6 legen Würfel raus (Computer) */
document.addEventListener('keydown', (e) => {
  if (fensterOffen() || kit.paused || S.modus !== 'app' || e.target.closest?.('input')) return;
  if (/^[1-6]$/.test(e.key) && S.zug?.wurf && Number(e.key) <= S.zug.wuerfel.length) antippen(Number(e.key) - 1);
});
tastenBauen();
zaehlerBauen();

/* Zugang für den Durchspiel-Test (tools/spieltests/zehntausend.js) – ändert nichts am Spiel */
window.SPIEL = {
  wertung: (w) => wertung(w),
  wertende: (w) => wertende(w),
  regeln: () => ({ ...R }),
  state: () => {
    const a = S.spieler.length ? auswertung() : { sp: [], zielIndex: -1, fertig: false };
    return {
      phase: S.phase, modus: S.modus, dran: S.spieler.length ? dran() : 0, rollt: S.rollt,
      namen: S.spieler.map((s) => s.name), zuege: [...S.zuege],
      gesamt: a.sp.map((s) => s.gesamt), drin: a.sp.map((s) => s.drin), zielIndex: a.zielIndex,
      wurf: S.zug?.wurf ?? 0, wuerfel: [...(S.zug?.wuerfel ?? [])], auswahl: [...(S.zug?.auswahl ?? [])].sort(),
      zugPunkte: S.zug?.punkte ?? 0, niete: !!S.zug?.niete, raus: S.zug?.raus.length ?? 0,
    };
  },
  /* Würfel für einen Test festlegen (wie nach einem Wurf) */
  setzeWuerfel(w) {
    const z = S.zug;
    clearInterval(rollTimer);
    S.rollt = false;
    z.wurf = Math.max(1, z.wurf);
    z.wuerfel = [...w];
    z.lage = w.map(() => lage());
    z.auswahl = new Set();
    z.niete = false;
    $('niete').hidden = true;
    nachWurf();
  },
  zaehler: () => ({ wuerfel: [...Z.wuerfel], punkte: zaehlerPunkte().punkte, zug: Z.zug.reduce((a, b) => a + b, 0), wuerfe: [...Z.zug] }),
  /* nächsten Wurf festlegen (statt Zufall) */
  naechsterWurf: (w) => { testWuerfe.push([...w]); },
  /* Zug eintragen (Punkte für den, der dran ist) */
  eintragen: (v) => { S.zug = neuerZug(); zugFertig(v, { toast: false }); },
};

setPhase('menu');
startFenster();
kit.show('start');
