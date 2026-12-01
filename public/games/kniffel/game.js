/* Kniffel – Punkteblock für 1 bis 4 Spieler. Regeln: docs/GAME_STANDARD.md, Inhalt: readme.md

   Ablauf: Start (Anzahl, Namen, echte Würfel oder Würfel in der App) → Block. Wer dran ist, ist markiert.
   Echte Würfel: Feld antippen → Punkte wählen (Einer bis Sechser: Anzahl, 3er-/4er-Pasch und Chance:
   Summe oder die 5 Würfel antippen, feste Felder: geschafft oder streichen). Würfel in der App: bis zu
   3 Würfe, Würfel antippen = halten, der Block zeigt, was jedes Feld bringen würde – antippen trägt ein.
   Nach dem Eintrag ist der Nächste dran. Alle Felder voll → Rangliste. Nichts wird gespeichert
   (kein Spielstand, keine Bestenliste); der Block lebt nur, solange die Seite offen ist. */
import { startKit } from '../shared/kit/kit.js';

/* ---------- Die Felder des Blocks ---------- */
const NAMEN_OBEN = ['Einer', 'Zweier', 'Dreier', 'Vierer', 'Fünfer', 'Sechser'];
const OBEN = NAMEN_OBEN.map((kurz, i) => ({
  key: `n${i + 1}`, teil: 'oben', art: 'oben', augen: i + 1, kurz, lang: kurz,
  hinweis: `nur ${i + 1}er`, regel: `Zähle nur die Würfel mit ${i + 1} Augen.`,
}));
const UNTEN = [
  { key: 'dreier', kurz: '3er-Pasch', lang: 'Dreierpasch', art: 'summe', mindestens: 3, hinweis: 'alle Augen', regel: 'Mindestens 3 gleiche Würfel. Alle Augen zählen.' },
  { key: 'vierer', kurz: '4er-Pasch', lang: 'Viererpasch', art: 'summe', mindestens: 4, hinweis: 'alle Augen', regel: 'Mindestens 4 gleiche Würfel. Alle Augen zählen.' },
  { key: 'full', kurz: 'Full House', lang: 'Full House', art: 'fest', wert: 25, hinweis: '25 Punkte', regel: '3 gleiche und 2 gleiche Würfel.' },
  { key: 'klein', kurz: 'Kl. Straße', lang: 'Kleine Straße', art: 'fest', wert: 30, hinweis: '30 Punkte', regel: '4 Zahlen in einer Reihe, z. B. 2-3-4-5.' },
  { key: 'gross', kurz: 'Gr. Straße', lang: 'Große Straße', art: 'fest', wert: 40, hinweis: '40 Punkte', regel: '5 Zahlen in einer Reihe: 1 bis 5 oder 2 bis 6.' },
  { key: 'kniffel', kurz: 'Kniffel', lang: 'Kniffel', art: 'fest', wert: 50, hinweis: '50 Punkte', regel: '5 gleiche Würfel.' },
  { key: 'chance', kurz: 'Chance', lang: 'Chance', art: 'summe', mindestens: 0, hinweis: 'alle Augen', regel: 'Beliebige Würfel. Alle Augen zählen.' },
].map((k) => ({ ...k, teil: 'unten' }));
const ALLE = [...OBEN, ...UNTEN];
const KAT = Object.fromEntries(ALLE.map((k) => [k.key, k]));
const BONUS_AB = 63;
const BONUS = 35;
const FARBEN = ['var(--p0)', 'var(--p1)', 'var(--p2)', 'var(--p3)'];

/* Punkte eines Feldes für 5 Würfel (echte Kniffel-Regeln) */
function punkte(kat, wuerfel) {
  if (!wuerfel || wuerfel.length !== 5 || wuerfel.some((w) => !w)) return 0;
  const anzahl = [0, 0, 0, 0, 0, 0, 0];
  wuerfel.forEach((w) => anzahl[w]++);
  const summe = wuerfel.reduce((a, b) => a + b, 0);
  const meiste = Math.max(...anzahl);
  const hat = (...z) => z.every((n) => anzahl[n] > 0);
  switch (kat.key) {
    case 'dreier': return meiste >= 3 ? summe : 0;
    case 'vierer': return meiste >= 4 ? summe : 0;
    case 'full': return anzahl.includes(3) && anzahl.includes(2) ? 25 : 0;
    case 'klein': return hat(1, 2, 3, 4) || hat(2, 3, 4, 5) || hat(3, 4, 5, 6) ? 30 : 0;
    case 'gross': return hat(1, 2, 3, 4, 5) || hat(2, 3, 4, 5, 6) ? 40 : 0;
    case 'kniffel': return meiste === 5 ? 50 : 0;
    case 'chance': return summe;
    default: return anzahl[kat.augen] * kat.augen;
  }
}

/* ---------- Würfel als SVG (Augen mit Licht, Fläche mit Verlauf) ---------- */
const AUGEN = {
  1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[27, 27], [50, 50], [73, 73]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]],
  6: [[29, 25], [71, 25], [29, 50], [71, 50], [29, 75], [71, 75]],
};
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <radialGradient id="kn-auge" cx="38%" cy="35%" r="70%"><stop offset="0" stop-color="#5a6275"/><stop offset=".55" stop-color="#1c2232"/><stop offset="1" stop-color="#0c0f18"/></radialGradient>
  <radialGradient id="kn-eins" cx="38%" cy="35%" r="70%"><stop offset="0" stop-color="#ff8a8a"/><stop offset=".6" stop-color="#d0262f"/><stop offset="1" stop-color="#8c1219"/></radialGradient>
  <linearGradient id="kn-flaeche" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e2ddd3"/></linearGradient>
</defs></svg>`);
function wuerfelSvg(n, mitFlaeche = false) {
  const flaeche = mitFlaeche ? '<rect x="5" y="5" width="90" height="90" rx="20" fill="url(#kn-flaeche)" stroke="#a89f8c" stroke-width="4"/>' : '';
  const r = n === 1 ? 12 : 9.5;
  const farbe = n === 1 ? 'url(#kn-eins)' : 'url(#kn-auge)';
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${flaeche}${(AUGEN[n] || []).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${farbe}"/>`).join('')}</svg>`;
}

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduziert = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Kit: Leiste, Pause, Ton ---------- */
let autoPause = false;
const kit = startKit({
  key: 'kniffel',
  orientation: 'any',
  /* Im Block läuft keine Zeit. Geht das Handy zwischen zwei Würfen aus, wartet beim Zurückkommen
     kein Pause-Fenster – der Block ist sofort wieder da. */
  pause: () => { autoPause = document.hidden; },
  resume: () => { autoPause = false; },
  pauseButtons: [{ label: '🔄 Neues Spiel', action: () => kit.show('neu') }],
});
const { input, sound } = kit;

/* ---------- Zustand ---------- */
const S = {
  phase: 'menu',              // menu | play | fertig
  anzahl: 2,
  namen: ['', '', '', ''],
  modus: 'echt',              // echt | app
  spieler: [],                // [{ name, farbe }]
  punkte: [],                 // je Spieler { key: Punkte }
  dran: 0,
  verlauf: [],                // für „Rückgängig“
  wuerfel: [0, 0, 0, 0, 0],   // 0 = noch nicht gewürfelt
  halten: [false, false, false, false, false],
  wurf: 0,                    // Würfe in diesem Zug (höchstens 3)
  rollt: false,
  neu: '',                    // zuletzt eingetragenes Feld (kurze Animation)
  feld: null,                 // offenes Eintrag-Fenster { p, key }
  hilfe: [],                  // angetippte Würfel im Eintrag-Fenster
  eng: false, rowH: 40,
};

/* ---------- Rechnen ---------- */
const wert = (p, key) => S.punkte[p][key];
const obenSumme = (p) => OBEN.reduce((s, k) => s + (wert(p, k.key) ?? 0), 0);
const bonus = (p) => (obenSumme(p) >= BONUS_AB ? BONUS : 0);
const untenSumme = (p) => UNTEN.reduce((s, k) => s + (wert(p, k.key) ?? 0), 0);
const gesamt = (p) => obenSumme(p) + bonus(p) + untenSumme(p);
const anzahlVoll = (p) => ALLE.filter((k) => wert(p, k.key) !== undefined).length;
const istVoll = (p) => anzahlVoll(p) === ALLE.length;
/* Wie gut liegt jemand im oberen Teil? 3 gleiche je Zahl ergeben genau 63 – darüber/darunter */
const obenTempo = (p) => OBEN.reduce((s, k) => (wert(p, k.key) === undefined ? s : s + wert(p, k.key) - 3 * k.augen), 0);
const obenFertig = (p) => OBEN.every((k) => wert(p, k.key) !== undefined);
const runde = () => Math.min(ALLE.length, Math.min(...S.spieler.map((_, p) => anzahlVoll(p))) + 1);
const dot = (p) => `<span class="dot" style="background:${S.spieler[p].farbe}"></span>`;

/* ---------- Startfenster: Anzahl, Namen, Würfel ---------- */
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

/* ---------- Block aufbauen ---------- */
const zellen = {};   // "p:key" → Knopf
let koepfe = [];     // je Spieler die Kopfzellen (oben und unten)
let bonusZellen = [];

function blockBauen() {
  const n = S.spieler.length;
  const oben = $('teil-oben');
  const unten = $('teil-unten');
  oben.innerHTML = unten.innerHTML = '';
  oben.style.setProperty('--n', n);
  unten.style.setProperty('--n', n);
  for (const k of Object.keys(zellen)) delete zellen[k];
  koepfe = S.spieler.map(() => []);
  bonusZellen = [];

  for (const [teil, titel] of [[oben, 'Oben'], [unten, 'Unten']]) {
    teil.insertAdjacentHTML('beforeend', `<div class="zelle name kopf">${titel}</div>`);
    S.spieler.forEach((s, p) => {
      const kopf = document.createElement('div');
      kopf.className = 'zelle kopf';
      kopf.style.setProperty('--farbe', s.farbe);
      kopf.innerHTML = `<span class="wer">${esc(s.name)}</span><span class="summe">0</span>`;
      teil.appendChild(kopf);
      koepfe[p].push(kopf);
    });
  }
  const zeile = (teil, kat, letzte) => {
    const symbol = kat.art === 'oben' ? wuerfelSvg(kat.augen, true) : '';
    teil.insertAdjacentHTML('beforeend', `<div class="zelle name${letzte ? ' zeile-ende' : ''}">${symbol}<span class="bez"><span>${kat.kurz}</span><small>${kat.hinweis}</small></span></div>`);
    S.spieler.forEach((_, p) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `feld${letzte ? ' zeile-ende' : ''}`;
      if (letzte) b.dataset.ende = '1';
      b.dataset.p = p;
      b.dataset.key = kat.key;
      b.addEventListener('click', () => feldAntippen(p, kat.key));
      teil.appendChild(b);
      zellen[`${p}:${kat.key}`] = b;
    });
  };
  OBEN.forEach((k) => zeile(oben, k, false));
  oben.insertAdjacentHTML('beforeend', `<div class="zelle name bonus-zeile zeile-ende"><span class="sym" aria-hidden="true">🎁</span><span class="bez"><span>Bonus</span><small>ab ${BONUS_AB}: +${BONUS}</small></span></div>`);
  S.spieler.forEach(() => {
    const z = document.createElement('div');
    z.className = 'zelle bonus bonus-zeile zeile-ende';
    oben.appendChild(z);
    bonusZellen.push(z);
  });
  UNTEN.forEach((k, i) => zeile(unten, k, i === UNTEN.length - 1));
}

/* ---------- Anzeigen ---------- */
function zeichne() {
  const spielt = S.phase === 'play';
  const zeigeVorschau = spielt && S.modus === 'app' && S.wurf > 0 && !S.rollt;
  S.spieler.forEach((s, p) => {
    for (const kat of ALLE) {
      const b = zellen[`${p}:${kat.key}`];
      const v = wert(p, kat.key);
      const dran = spielt && p === S.dran;
      let text = '';
      let vorschau = null;
      if (v === undefined && dran && zeigeVorschau) vorschau = punkte(kat, S.wuerfel);
      if (v !== undefined) text = v === 0 ? '—' : String(v);
      else if (vorschau !== null) text = String(vorschau);
      b.textContent = text;
      b.className = b.dataset.ende ? 'feld zeile-ende' : 'feld';
      b.classList.toggle('leer', v === undefined);
      b.classList.toggle('null', v === 0);
      b.classList.toggle('dran', dran);
      b.classList.toggle('vorschau', vorschau !== null);
      b.classList.toggle('gut', vorschau > 0);
      if (S.neu === `${p}:${kat.key}`) b.classList.add('neu');
      b.setAttribute('aria-label', `${s.name}, ${kat.lang}: ${v === undefined ? (vorschau !== null ? `frei, ${vorschau} möglich` : 'frei') : v === 0 ? 'gestrichen' : `${v} Punkte`}`);
    }
    /* Bonus: Stand im oberen Teil und wie viel noch fehlt */
    const o = obenSumme(p);
    const z = bonusZellen[p];
    z.classList.toggle('geschafft', o >= BONUS_AB);
    if (o >= BONUS_AB) z.innerHTML = `<b>+${BONUS}</b><small>${o} Pkt.</small>`;
    else if (obenFertig(p)) z.innerHTML = `<b>0</b><small>${o}/${BONUS_AB}</small>`;
    else {
      const t = obenTempo(p);
      z.innerHTML = `<b>${o}</b><small class="${t >= 0 ? 'plus' : 'minus'}">${t > 0 ? '+' : t < 0 ? '−' : '±'}${Math.abs(t)}</small>`;
    }
    z.title = `Oben ${o} von ${BONUS_AB}. Mit 3 gleichen Würfeln je Zahl reicht es genau.`;
    koepfe[p].forEach((k) => {
      k.querySelector('.summe').textContent = gesamt(p);
      k.classList.toggle('dran', spielt && p === S.dran && S.spieler.length > 1);
    });
  });
  S.neu = '';

  /* Kopfzeile oben links */
  const status = $('status');
  if (S.phase === 'fertig') status.innerHTML = '<button type="button" id="zum-ergebnis">🏆 Ergebnis</button>';
  else if (S.spieler.length > 1) status.innerHTML = `${kit.viewport.width < 520 ? '' : 'Runde '}${runde()}/${ALLE.length} · ${dot(S.dran)}${esc(S.spieler[S.dran].name)}`;
  else status.textContent = `Runde ${runde()}/${ALLE.length}`;
  status.title = `Runde ${runde()} von ${ALLE.length}`;
  $('zum-ergebnis')?.addEventListener('click', zeigeErgebnis);
  $('zurueck').disabled = !S.verlauf.length;

  /* Würfelschale */
  if (S.modus === 'app') {
    const reihe = $('wuerfel-reihe');
    reihe.querySelectorAll('.wuerfel').forEach((b, i) => {
      const w = S.wuerfel[i];
      if (!S.rollt || S.halten[i]) b.innerHTML = w ? wuerfelSvg(w) : '';
      b.classList.toggle('offen', !w);
      b.classList.toggle('halten', S.halten[i] && !!w);
      b.setAttribute('aria-label', w ? `Würfel ${i + 1}: ${w}${S.halten[i] ? ', gehalten' : ''}` : `Würfel ${i + 1}: noch nicht gewürfelt`);
      b.setAttribute('aria-pressed', S.halten[i]);
    });
    const rest = 3 - S.wurf;
    $('wuerfeln').disabled = !spielt || rest <= 0 || S.rollt;
    $('wuerfe-rest').textContent = !spielt ? '' : rest > 0 ? `${rest} ${rest === 1 ? 'Wurf' : 'Würfe'}` : 'eintragen!';
  }
}

/* ---------- Größe: Zeilenhöhe so, dass der ganze Block auf den Bildschirm passt ---------- */
function layout() {
  const block = $('block');
  if (block.hidden) return;
  const W = kit.viewport.width;
  const H = kit.viewport.height;
  const quer = matchMedia('(min-aspect-ratio: 6/5)').matches;
  const root = document.documentElement.style;
  const app = S.modus === 'app';
  const schaleRechts = app && quer && matchMedia('(max-height: 620px)').matches;
  /* Würfelgröße und Höhe der Schale unten */
  let tray = 0;
  if (app && !schaleRechts) {
    const breite = Math.min(560, W - 20);
    const ws = Math.max(40, Math.min(62, Math.floor((breite - 20 - 72 - 12 - 4 * 8) / 5)));
    root.setProperty('--wsize', `${ws}px`);
    tray = ws + 30;
  } else if (app) root.setProperty('--wsize', '46px');
  root.setProperty('--tray-h', `${tray}px`);
  block.classList.toggle('mit-schale', schaleRechts);
  const head = quer && H < 500 ? 48 : 54;
  root.setProperty('--head-h', `${head}px`);
  const frei = block.clientHeight;
  const zeilen = quer ? 7 : 14;
  const fest = quer ? head : head + 8;
  const min = quer ? 28 : 30;
  let rh = Math.floor((frei - fest - 2) / zeilen);
  S.eng = rh < min;
  S.rowH = Math.max(min, Math.min(64, rh));
  block.style.setProperty('--row-h', `${S.rowH}px`);
  block.classList.toggle('eng', S.eng);
  block.classList.toggle('kompakt', S.rowH < 38);
  /* schmale Namensspalte (4 Spieler hochkant): kleinere Schrift */
  const teil = $('teil-oben');
  block.classList.toggle('schmal', teil.clientWidth / (1.3 + S.spieler.length) * 1.3 < 118);
}
kit.viewport.onResize(() => layout());

/* ---------- Ablauf ---------- */
function setPhase(phase) {
  S.phase = phase;
  kit.setState(phase === 'menu' ? 'menu' : phase === 'fertig' ? 'end' : 'play');
  $('hud').hidden = phase === 'menu';
  $('block').hidden = phase === 'menu';
  $('schale').hidden = phase === 'menu' || S.modus !== 'app';
  wachBleiben(phase === 'play');
}

function starten() {
  $('namen').querySelectorAll('input').forEach((f, i) => { S.namen[i] = f.value; });
  S.spieler = Array.from({ length: S.anzahl }, (_, i) => ({ name: S.namen[i].trim() || `Spieler ${i + 1}`, farbe: FARBEN[i] }));
  neuerBlock();
}

function neuerBlock() {
  S.punkte = S.spieler.map(() => ({}));
  S.dran = 0;
  S.verlauf = [];
  neuerZug();
  blockBauen();
  schaleBauen();
  kit.show(null);
  setPhase('play');
  layout();
  zeichne();
  if (S.spieler.length > 1) kit.toast(`🎲 ${S.spieler[0].name} fängt an`);
}

function neuerZug() {
  S.wuerfel = [0, 0, 0, 0, 0];
  S.halten = [false, false, false, false, false];
  S.wurf = 0;
}

function naechster() {
  const n = S.spieler.length;
  for (let i = 1; i <= n; i++) {
    const q = (S.dran + i) % n;
    if (!istVoll(q)) {
      const wechsel = q !== S.dran;
      S.dran = q;
      neuerZug();
      if (wechsel && n > 1 && !S.spieler.every((_, x) => istVoll(x))) kit.toast(`🎲 ${S.spieler[q].name} ist dran`, 1400);
      return;
    }
  }
  neuerZug();
}

function eintragen(p, key, v) {
  const vorher = wert(p, key);
  S.feld = null;
  kit.show(null);
  if (vorher === v) return;
  S.verlauf.push({ p, key, vorher, dran: S.dran, wuerfel: [...S.wuerfel], halten: [...S.halten], wurf: S.wurf });
  if (v === undefined) delete S.punkte[p][key]; else S.punkte[p][key] = v;
  S.neu = `${p}:${key}`;
  /* Töne: Eintrag, Streichen, Kniffel, Bonus geschafft */
  if (v === undefined) sound.beep(420, 0.08, 'triangle', 0.12);
  else if (key === 'kniffel' && v === 50) { sound.gewonnen(); kit.toast('🎉 KNIFFEL! 50 Punkte'); }
  else if (v === 0) sound.beep(260, 0.16, 'triangle', 0.14);
  else sound.melody([[740, 0.06], [988, 0.1]], 'sine', 0.14);
  const bonusNeu = KAT[key].art === 'oben' && obenSumme(p) >= BONUS_AB && (obenSumme(p) - (v ?? 0) + (vorher ?? 0)) < BONUS_AB;
  if (bonusNeu) { kit.toast(`🎁 ${S.spieler[p].name}: Bonus +${BONUS}!`); sound.melody([[660, 0.08], [880, 0.08], [1175, 0.16]]); }
  if (vorher === undefined && v !== undefined && p === S.dran) naechster();
  else if (istVoll(S.dran)) naechster();
  pruefeEnde();
  zeichne();
}

function rueckgaengig() {
  const e = S.verlauf.pop();
  if (!e) return;
  if (e.vorher === undefined) delete S.punkte[e.p][e.key]; else S.punkte[e.p][e.key] = e.vorher;
  Object.assign(S, { dran: e.dran, wuerfel: e.wuerfel, halten: e.halten, wurf: e.wurf, neu: `${e.p}:${e.key}` });
  clearTimeout(endeTimer);
  if (S.phase === 'fertig') { kit.show(null); setPhase('play'); }
  sound.beep(500, 0.07, 'triangle', 0.1);
  kit.toast(`↶ ${S.spieler[e.p].name}: ${KAT[e.key].lang} zurückgenommen`, 1500);
  zeichne();
}

let endeTimer = 0;
function pruefeEnde() {
  const alleVoll = S.spieler.every((_, p) => istVoll(p));
  if (alleVoll && S.phase === 'play') {
    setPhase('fertig');
    endeTimer = setTimeout(zeigeErgebnis, 700);
  } else if (!alleVoll && S.phase === 'fertig') {
    clearTimeout(endeTimer);
    kit.show(null);
    setPhase('play');
  }
}

const toastWeg = () => document.querySelector('.gt-toast')?.classList.remove('gt-show');
function zeigeErgebnis() {
  if (S.phase !== 'fertig') return;
  toastWeg();
  const liste = S.spieler.map((s, p) => ({ p, s, g: gesamt(p) })).sort((a, b) => b.g - a.g);
  const medaille = ['🥇', '🥈', '🥉', '4.'];
  let platz = 0;
  $('rangliste').innerHTML = liste.map((e, i) => {
    if (i === 0 || e.g < liste[i - 1].g) platz = i;
    return `<li class="${platz === 0 ? 'sieger' : ''}"><span class="platz">${S.spieler.length > 1 ? medaille[platz] : '🎲'}</span>
      <span class="wer">${dot(e.p)}${esc(e.s.name)}<small>oben ${obenSumme(e.p)}${bonus(e.p) ? ` + Bonus ${BONUS}` : ''} · unten ${untenSumme(e.p)}</small></span>
      <span class="pkt">${e.g}</span></li>`;
  }).join('');
  const sieger = liste.filter((e) => e.g === liste[0].g);
  if (S.spieler.length === 1) {
    $('ende-titel').textContent = 'Geschafft!';
    $('ende-text').textContent = `Du hast ${liste[0].g} Punkte. Super!`;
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

/* ---------- Feld antippen ---------- */
function feldAntippen(p, key) {
  const v = wert(p, key);
  if (S.phase !== 'play' || v !== undefined || S.modus === 'echt') return oeffneEintrag(p, key);
  /* Würfel in der App: Der Spieler am Zug trägt das Ergebnis seiner Würfel ein */
  if (p !== S.dran) return kit.toast(`${S.spieler[S.dran].name} ist dran`, 1300);
  if (S.rollt) return;
  if (!S.wurf) { kit.toast('Erst würfeln! 🎲', 1300); $('wuerfeln').animate?.([{ transform: 'scale(1.15)' }, { transform: 'none' }], 300); return; }
  const w = punkte(KAT[key], S.wuerfel);
  if (w > 0) return eintragen(p, key, w);
  oeffneEintrag(p, key, { streichen: true });
}

/* ---------- Fenster „Eintragen“ ---------- */
function oeffneEintrag(p, key, { streichen = false } = {}) {
  const kat = KAT[key];
  const v = wert(p, key);
  S.feld = { p, key };
  S.hilfe = [];
  toastWeg();
  const symbol = kat.art === 'oben' ? wuerfelSvg(kat.augen, true) : '';
  $('eintrag-titel').innerHTML = `${S.spieler.length > 1 ? `${dot(p)}${esc(S.spieler[p].name)} · ` : ''}${symbol}${kat.lang}`;
  $('eintrag-regel').textContent = streichen ? 'Mit diesen Würfeln gibt es hier 0 Punkte. Feld streichen?' : kat.regel;
  const box = $('optionen');
  box.innerHTML = '';
  box.className = 'optionen';
  const option = (wertNeu, html, extra = '') => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `gt-option ${extra}`;
    b.innerHTML = html;
    b.dataset.wert = wertNeu;
    if (v === wertNeu) b.classList.add('an');
    b.addEventListener('click', () => eintragen(p, key, wertNeu));
    box.appendChild(b);
    return b;
  };
  const zeigeHilfe = kat.art === 'summe' && !streichen;
  $('hilfe').hidden = !zeigeHilfe;
  document.querySelector('.eintrag-card').classList.toggle('mit-hilfe', zeigeHilfe);
  if (streichen) {
    box.classList.add('zwei');
    option(0, '✗ Streichen<small>0 Punkte</small>', 'weg strich');
  } else if (kat.art === 'oben') {
    for (let i = 1; i <= 5; i++) option(i * kat.augen, `${i * kat.augen}<small>${i} × ${kat.augen}</small>`);
    option(0, '✗ 0<small>streichen</small>', 'strich');
  } else if (kat.art === 'fest') {
    box.classList.add('zwei');
    option(kat.wert, `✓ ${kat.wert}<small>geschafft</small>`);
    option(0, '✗ 0<small>streichen</small>', 'strich');
  } else {
    box.classList.add('zahlen');
    for (let s = 5; s <= 30; s++) option(s, String(s));
    option(0, '✗ Streichen (0)', 'weg strich');
    hilfeZeichnen();
  }
  document.querySelector('[data-action="leeren"]').hidden = v === undefined || streichen;
  kit.show('eintrag');
  box.querySelector('.an, .gt-option')?.focus({ preventScroll: true, focusVisible: false });
}

/* Hilfe für 3er-/4er-Pasch und Chance: 5 Würfel antippen, der Block rechnet */
function hilfeZeichnen() {
  const kat = KAT[S.feld.key];
  const gew = $('gewaehlt');
  gew.innerHTML = '';
  S.hilfe.forEach((w, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    Object.assign(b.style, { all: 'unset', cursor: 'pointer', width: '32px', height: '32px' });
    b.innerHTML = wuerfelSvg(w, true);
    b.setAttribute('aria-label', `${w} entfernen`);
    b.addEventListener('click', () => { S.hilfe.splice(i, 1); hilfeZeichnen(); });
    gew.appendChild(b);
  });
  for (let i = S.hilfe.length; i < 5; i++) gew.insertAdjacentHTML('beforeend', '<span class="platz" aria-hidden="true"></span>');
  const ok = $('hilfe-ok');
  const fertig = S.hilfe.length === 5;
  ok.hidden = !fertig;
  $('optionen').querySelectorAll('.gt-option').forEach((b) => b.classList.remove('gt-good'));
  if (fertig) {
    const w = punkte(kat, S.hilfe);
    const summe = S.hilfe.reduce((a, b) => a + b, 0);
    ok.textContent = w > 0 ? `✓ ${w} eintragen` : `✗ Kein ${kat.lang} – 0 eintragen`;
    ok.title = w > 0 ? '' : `Summe wäre ${summe}, aber es sind keine ${kat.mindestens} gleichen Würfel.`;
    $('optionen').querySelector(`[data-wert="${w}"]`)?.classList.add('gt-good');
  }
}
function augenBauen() {
  const box = $('augen');
  for (let n = 1; n <= 6; n++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = wuerfelSvg(n);
    b.setAttribute('aria-label', `Würfel mit ${n}`);
    b.addEventListener('click', () => {
      if (S.hilfe.length >= 5) return;
      S.hilfe.push(n);
      sound.beep(500 + n * 60, 0.04, 'square', 0.05);
      hilfeZeichnen();
    });
    box.appendChild(b);
  }
  $('hilfe-ok').addEventListener('click', () => {
    if (S.feld && S.hilfe.length === 5) eintragen(S.feld.p, S.feld.key, punkte(KAT[S.feld.key], S.hilfe));
  });
}

/* ---------- Würfel in der App ---------- */
function schaleBauen() {
  const reihe = $('wuerfel-reihe');
  if (reihe.children.length) return;
  for (let i = 0; i < 5; i++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'wuerfel offen';
    b.addEventListener('click', () => halten(i));
    reihe.appendChild(b);
  }
}

function halten(i) {
  if (S.phase !== 'play' || !S.wurf || S.rollt || S.wurf >= 3) return;
  S.halten[i] = !S.halten[i];
  sound.beep(S.halten[i] ? 700 : 520, 0.05, 'triangle', 0.1);
  zeichne();
}

let rollTimer = 0;
function wuerfeln() {
  if (S.modus !== 'app' || S.phase !== 'play' || S.wurf >= 3 || S.rollt || kit.paused) return;
  if (S.wurf === 0) S.halten = [false, false, false, false, false];
  S.wurf++;
  const ziel = S.wuerfel.map((w, i) => (S.halten[i] && w ? w : 1 + Math.floor(Math.random() * 6)));
  const fertig = () => {
    clearInterval(rollTimer);
    S.wuerfel = ziel;
    S.rollt = false;
    zeichne();
    if (punkte(KAT.kniffel, ziel) === 50) { kit.toast('🎉 Kniffel gewürfelt!'); sound.gewonnen(); }
  };
  for (let k = 0; k < 6; k++) sound.beep(180 + Math.random() * 260, 0.035, 'square', 0.05, k * 0.065);
  if (reduziert.matches) return fertig();
  S.rollt = true;
  const knoepfe = [...$('wuerfel-reihe').children];
  knoepfe.forEach((b, i) => {
    if (S.halten[i] && S.wuerfel[i]) return;
    b.classList.remove('rollt');
    void b.offsetWidth;   // Animation neu starten
    b.classList.add('rollt');
    b.classList.remove('offen');
  });
  zeichne();
  rollTimer = setInterval(() => {
    knoepfe.forEach((b, i) => { if (!(S.halten[i] && S.wuerfel[i])) b.innerHTML = wuerfelSvg(1 + Math.floor(Math.random() * 6)); });
  }, 70);
  setTimeout(fertig, 480);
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
document.querySelector('[data-action="start"]').addEventListener('click', starten);
document.querySelector('[data-action="abbrechen"]').addEventListener('click', () => { S.feld = null; kit.show(null); });
document.querySelector('[data-action="leeren"]').addEventListener('click', () => { if (S.feld) eintragen(S.feld.p, S.feld.key, undefined); });
document.querySelector('[data-action="nochmal"]').addEventListener('click', neuerBlock);
document.querySelector('[data-action="block"]').addEventListener('click', () => kit.show(null));
const zumStart = () => { setPhase('menu'); startFenster(); kit.show('start'); };
document.querySelector('[data-action="neue-spieler"]').addEventListener('click', zumStart);
document.querySelector('[data-action="neu-gleich"]').addEventListener('click', neuerBlock);
document.querySelector('[data-action="neu-andere"]').addEventListener('click', zumStart);
document.querySelector('[data-action="neu-nein"]').addEventListener('click', () => kit.show(null));
$('zurueck').addEventListener('click', rueckgaengig);
$('wuerfeln').addEventListener('click', wuerfeln);
input.on('aktion', () => {
  const fenster = [...document.querySelectorAll('[data-screen]')].some((s) => !s.hidden);
  if (!fenster && !kit.paused) wuerfeln();
});
augenBauen();

/* Zugang für den Durchspiel-Test (tools/spieltests/kniffel.js) – ändert nichts am Spiel */
window.SPIEL = {
  kategorien: ALLE.map(({ key, art, wert: w, augen }) => ({ key, art, wert: w, augen })),
  punkte: (key, wuerfel) => punkte(KAT[key], wuerfel),
  state: () => ({
    phase: S.phase, modus: S.modus, dran: S.dran, wurf: S.wurf, rollt: S.rollt,
    wuerfel: [...S.wuerfel], halten: [...S.halten], eng: S.eng, rowH: S.rowH,
    namen: S.spieler.map((s) => s.name), punkte: JSON.parse(JSON.stringify(S.punkte)),
    summen: S.spieler.map((_, p) => ({ oben: obenSumme(p), bonus: bonus(p), unten: untenSumme(p), gesamt: gesamt(p) })),
  }),
  /* Würfel für einen Test festlegen (wie nach einem Wurf) */
  setzeWuerfel(w) { S.wuerfel = [...w]; S.wurf = Math.max(1, S.wurf); S.rollt = false; zeichne(); },
  eintragen: (p, key, v) => eintragen(p, key, v),
};

setPhase('menu');
startFenster();
kit.show('start');
