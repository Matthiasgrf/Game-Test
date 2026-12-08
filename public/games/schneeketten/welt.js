/* GLS-Schneeketten-Chaos – die Spielwelt: Bergstraße mit Serpentinen von Ried hinauf Richtung Fiss,
   verschneites Gelände, Fichten, Berge ringsum, Dorf im Tal, Gregors Hütte oben, Sessellift, Schneefall.
   Alles aus einfachen Formen und Canvas-Texturen gebaut – keine Bilddateien.

   Koordinaten: x = Osten, y = oben, z = Süden. Bergauf ist −z, das Inntal liegt im Süden (+z). */
const THREE = window.THREE;

export const HW = 4;            // halbe Straßenbreite (m)
export const ROAD_LIFT = 0.12;  // Straße liegt so viel über dem Gelände
const GRADE = 0.08;             // Steigung der Straße
const G_LAT = 0.33;             // Hangneigung quer zur Straße (passt zur Steigung der Serpentinen)

/* ---------- Zufall und Rauschen (fest, damit die Welt immer gleich aussieht) ---------- */
export function zufall(seed = 1) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0; s ^= s >>> 13; return (s >>> 0) / 4294967296; };
}
function hash(x, z) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function rauschen(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z);
  const fx = x - xi, fz = z - zi;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x, z, okt = 4) {
  let sum = 0, amp = 0.5, f = 1, norm = 0;
  for (let i = 0; i < okt; i++) { sum += rauschen(x * f, z * f) * amp; norm += amp; amp *= 0.5; f *= 2.03; }
  return sum / norm;
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

/* ===================================================================================
   Straße
   =================================================================================== */
export function baueStrasse() {
  const raw = [];
  const X0 = 165, R = 24, SLANT = 50, LEGS = 5;
  const legStart = [];
  let z = 0, dir = 1;
  for (let i = 0; i < LEGS; i++) {
    const xa = i === 0 ? -215 : -dir * X0;
    const xb = dir * X0 + (i === LEGS - 1 ? 70 : 0);
    legStart.push([xa, z]);
    const n = Math.ceil(Math.abs(xb - xa) / 2);
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const wig = Math.sin(t * Math.PI * 2 + i * 1.7) * 7 * Math.sin(t * Math.PI);
      raw.push([xa + (xb - xa) * t, z - SLANT * t + wig]);
    }
    z -= SLANT;
    if (i < LEGS - 1) {
      const cx = xb, cz = z - R;
      const m = Math.ceil((Math.PI * R) / 2);
      for (let k = 0; k < m; k++) {
        const t = k / m;
        const a = dir > 0 ? Math.PI / 2 - Math.PI * t : Math.PI / 2 + Math.PI * t;
        raw.push([cx + Math.cos(a) * R, cz + Math.sin(a) * R]);
      }
      z -= 2 * R;
      dir = -dir;
    } else raw.push([xb, z]);
  }
  /* glätten (Knicke zwischen Gerade und Kehre) */
  let pts = raw;
  for (let pass = 0; pass < 4; pass++) {
    pts = pts.map((p, i) => (i === 0 || i === pts.length - 1 ? p
      : [(pts[i - 1][0] + 2 * p[0] + pts[i + 1][0]) / 4, (pts[i - 1][1] + 2 * p[1] + pts[i + 1][1]) / 4]));
  }
  /* gleichmäßig alle 1 m */
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = cum[cum.length - 1];
  const N = Math.floor(total) + 1;
  const X = new Float32Array(N), Z = new Float32Array(N), Y = new Float32Array(N), S = new Float32Array(N);
  const TX = new Float32Array(N), TZ = new Float32Array(N);
  let j = 0;
  for (let i = 0; i < N; i++) {
    const s = i;
    while (j < cum.length - 2 && cum[j + 1] < s) j++;
    const t = (s - cum[j]) / Math.max(1e-6, cum[j + 1] - cum[j]);
    X[i] = lerp(pts[j][0], pts[j + 1][0], t);
    Z[i] = lerp(pts[j][1], pts[j + 1][1], t);
    S[i] = s;
  }
  for (let i = 0; i < N; i++) {
    const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1);
    const dx = X[b] - X[a], dz = Z[b] - Z[a], l = Math.hypot(dx, dz) || 1;
    TX[i] = dx / l; TZ[i] = dz / l;
  }
  /* Längen der Abschnitte (Anfang der Geraden) */
  const L = N - 1;
  const legS = legStart.map(([x, zz]) => naechsterGlobal(x, zz).s);
  /* Höhenprofil: flach im Dorf und oben bei der Hütte, dazwischen 8 %. Wo das Blitzeis beginnt, wird es steiler
     (dahinter flacher, damit die Höhe wieder stimmt). */
  const steil = legS[3] + 30;
  const huegel = (s) => 0.05 * (smooth(steil, steil + 15, s) * smooth(steil + 115, steil + 100, s) - smooth(steil + 130, steil + 145, s) * smooth(steil + 245, steil + 230, s));
  const grade = (s) => GRADE * smooth(15, 60, s) * smooth(L - 10, L - 55, s) + huegel(s);
  Y[0] = 0;
  for (let i = 1; i < N; i++) Y[i] = Y[i - 1] + grade(i - 0.5);

  function interp(arr, s) {
    const i = Math.max(0, Math.min(N - 2, Math.floor(s)));
    return lerp(arr[i], arr[i + 1], Math.max(0, Math.min(1, s - i)));
  }
  /* nächster Punkt ab einem Hinweis (Auto, Figuren): schnell */
  function naechster(x, z, hint = 0, range = 30) {
    let best = Math.max(0, Math.min(N - 1, hint | 0)), bd = Infinity;
    let a = Math.max(0, best - range), b = Math.min(N - 1, best + range);
    for (;;) {
      for (let i = a; i <= b; i++) {
        const dx = x - X[i], dz = z - Z[i], d = dx * dx + dz * dz;
        if (d < bd) { bd = d; best = i; }
      }
      if ((best === a && a > 0) || (best === b && b < N - 1)) { a = Math.max(0, best - range); b = Math.min(N - 1, best + range); continue; }
      break;
    }
    return ergebnis(x, z, best, bd);
  }
  function naechsterGlobal(x, z) {
    let best = 0, bd = Infinity;
    for (let i = 0; i < N; i += 6) {
      const dx = x - X[i], dz = z - Z[i], d = dx * dx + dz * dz;
      if (d < bd) { bd = d; best = i; }
    }
    const a = Math.max(0, best - 7), b = Math.min(N - 1, best + 7);
    for (let i = a; i <= b; i++) {
      const dx = x - X[i], dz = z - Z[i], d = dx * dx + dz * dz;
      if (d < bd) { bd = d; best = i; }
    }
    return ergebnis(x, z, best, bd);
  }
  function ergebnis(x, z, i, bd) {
    const dx = x - X[i], dz = z - Z[i];
    const along = dx * TX[i] + dz * TZ[i];
    const s = Math.max(0, Math.min(L, S[i] + along));
    const d = dx * -TZ[i] + dz * TX[i];         // + = rechts der Fahrtrichtung
    return { i, s, d, dist: Math.sqrt(bd), y: interp(Y, s), zr: Z[i] };
  }
  /* Punkt auf der Straße: s entlang, d nach rechts */
  function punkt(s, d = 0) {
    s = Math.max(0, Math.min(L, s));
    const tx = interp(TX, s), tz = interp(TZ, s), l = Math.hypot(tx, tz) || 1;
    const x = interp(X, s) + (-tz / l) * d, zz = interp(Z, s) + (tx / l) * d;
    return { x, z: zz, y: interp(Y, s) + ROAD_LIFT, tx: tx / l, tz: tz / l, winkel: Math.atan2(tx / l, tz / l) };
  }
  const steigung = (s) => grade(s);
  return { N, L, X, Z, Y, S, TX, TZ, legS, naechster, naechsterGlobal, punkt, steigung, hoeheBei: (s) => interp(Y, s) + ROAD_LIFT };
}

/* ===================================================================================
   Canvas-Texturen
   =================================================================================== */
function canvasTex(w, h, draw, { repeat = false, aniso = 4 } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = aniso;
  return t;
}
function speckle(g, w, h, n, colors, rmin = 0.5, rmax = 2, rnd = zufall(7)) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = colors[(rnd() * colors.length) | 0];
    g.globalAlpha = 0.15 + rnd() * 0.35;
    g.beginPath(); g.arc(rnd() * w, rnd() * h, rmin + rnd() * (rmax - rmin), 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
}
export function texturen() {
  const rnd = zufall(11);
  const schnee = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#f4f7fb'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 1400, ['#dfe7f1', '#ffffff', '#e8eef6', '#d5dfeb'], 0.6, 3.2, rnd);
  }, { repeat: true });
  const strasse = canvasTex(256, 512, (g, w, h) => {
    g.fillStyle = '#d9dde3'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 1200, ['#c5cad2', '#eef1f5', '#b9bfc8'], 0.6, 2.6, rnd);
    /* Fahrspuren: festgefahrener Schnee, stellenweise Asphalt (weiche Bänder, kein Rauschen quer) */
    for (const cx of [0.17, 0.36, 0.64, 0.83]) {
      const grd = g.createLinearGradient(cx * w - 16, 0, cx * w + 16, 0);
      grd.addColorStop(0, 'rgba(120,126,136,0)'); grd.addColorStop(0.3, 'rgba(120,126,136,.42)'); grd.addColorStop(0.7, 'rgba(120,126,136,.42)'); grd.addColorStop(1, 'rgba(120,126,136,0)');
      g.fillStyle = grd; g.fillRect(cx * w - 16, 0, 32, h);
      for (let i = 0; i < 26; i++) {
        const y = rnd() * h, l = 50 + rnd() * 110;
        g.fillStyle = `rgba(${80 + rnd() * 30},${84 + rnd() * 30},${92 + rnd() * 30},${0.12 + rnd() * 0.14})`;
        g.beginPath(); g.ellipse(cx * w + (rnd() - 0.5) * 8, y, 4 + rnd() * 4, l / 2, 0, 0, Math.PI * 2); g.fill();
      }
    }
    /* Mittelstreifen schaut hier und da heraus */
    for (let y = 0; y < h; y += 128) { g.fillStyle = 'rgba(250,250,250,.5)'; g.fillRect(w / 2 - 3, y, 6, 60); }
  }, { repeat: true, aniso: 8 });
  const eis = canvasTex(256, 512, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, w, 0);
    grd.addColorStop(0, '#c9dcea'); grd.addColorStop(0.5, '#9fbfd6'); grd.addColorStop(1, '#c6dae9');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.2;
    for (let i = 0; i < 70; i++) {
      g.beginPath();
      let x = rnd() * w, y = rnd() * h;
      g.moveTo(x, y);
      for (let k = 0; k < 5; k++) { x += (rnd() - 0.5) * 40; y += (rnd() - 0.3) * 40; g.lineTo(x, y); }
      g.stroke();
    }
    for (const cx of [0.2, 0.8]) { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(cx * w - 18, 0, 36, h); }
    speckle(g, w, h, 500, ['#ffffff', '#e8f4ff'], 0.5, 1.5, rnd);
  }, { repeat: true, aniso: 8 });
  const holz = canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#7a4b2a'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) {
      g.fillStyle = y % 32 ? '#6d4224' : '#83522e'; g.fillRect(0, y, w, 15);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, y + 15, w, 1);
      for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(40,20,5,.25)'; g.beginPath(); const yy = y + 2 + rnd() * 11; g.moveTo(0, yy); g.bezierCurveTo(w * .3, yy + 3, w * .6, yy - 3, w, yy + rnd() * 2); g.stroke(); }
    }
  }, { repeat: true });
  const putz = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#f3eee4'; g.fillRect(0, 0, w, h); speckle(g, w, h, 300, ['#e3dccd', '#fffaf0'], 0.4, 1.4, rnd); }, { repeat: true });
  return { schnee, strasse, eis, holz, putz };
}

/* Schilder als Canvas */
export function schildTex(art, text = '') {
  return canvasTex(256, art === 'wegweiser' || art === 'huette' || art === 'radar' ? 128 : 256, (g, w, h) => {
    if (art === 'tempo') {
      g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 124, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#d71920'; g.lineWidth = 30; g.beginPath(); g.arc(128, 128, 104, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#111'; g.font = 'bold 100px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 136);
    } else if (art === 'ketten') {
      g.fillStyle = '#1f5fbf'; g.beginPath(); g.arc(128, 128, 124, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 120, 0, Math.PI * 2); g.stroke();
      g.lineWidth = 16; g.beginPath(); g.arc(128, 128, 66, 0, Math.PI * 2); g.stroke();
      g.lineWidth = 7;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        g.beginPath(); g.moveTo(128 + Math.cos(a) * 46, 128 + Math.sin(a) * 46); g.lineTo(128 + Math.cos(a + 0.35) * 86, 128 + Math.sin(a + 0.35) * 86); g.stroke();
      }
    } else if (art === 'wegweiser') {
      g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#111'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
      g.fillStyle = '#111'; g.font = 'bold 38px Arial, sans-serif'; g.textBaseline = 'middle';
      const [a, b] = text.split('|');
      g.fillText(a, 22, 42); g.fillText(b, 22, 92);
    } else if (art === 'huette') {
      g.fillStyle = '#6d4224'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#3d220f'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
      g.fillStyle = '#ffe9b8'; g.font = 'bold 34px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const [a, b] = text.split('|');
      g.fillText(a, 128, 44); g.font = 'italic 24px Georgia, serif'; g.fillText(b, 128, 92);
    } else if (art === 'radar') {
      g.fillStyle = '#1f5fbf'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
      g.fillStyle = '#fff'; g.font = 'bold 30px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const [a, b] = text.split('|');
      g.fillText(a, 128, 44); g.font = 'bold 24px Arial, sans-serif'; g.fillText(b, 128, 90);
    }
  });
}

/* ===================================================================================
   Geometrie-Helfer
   =================================================================================== */
/* mehrere Geometrien mit Farbe zu einer (für Instanzen: ein Zeichenaufruf) */
export function verbinde(teile) {
  const pos = [], nor = [], col = [];
  for (const { geo, farbe, matrix } of teile) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (matrix) g.applyMatrix4(matrix);
    g.computeVertexNormals();
    const p = g.attributes.position.array, n = g.attributes.normal.array;
    const c = new THREE.Color(farbe);
    for (let i = 0; i < p.length; i += 3) {
      pos.push(p[i], p[i + 1], p[i + 2]); nor.push(n[i], n[i + 1], n[i + 2]); col.push(c.r, c.g, c.b);
    }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return out;
}
const M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(
  new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
export { M as matrix };

/* ===================================================================================
   Partikel (Schneestaub, Blut, Rauch, Abgas …) – Punkte mit eigener Größe und Deckkraft
   =================================================================================== */
const PUNKT_VS = `
attribute float alpha; attribute float psize;
uniform float scale;
varying float vA;
void main(){ vA = alpha; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = psize * scale / max(0.1, -mv.z); gl_Position = projectionMatrix * mv; }`;
const PUNKT_FS = `
uniform vec3 color; uniform float soft;
varying float vA;
void main(){ vec2 c = gl_PointCoord - 0.5; float r = length(c); if (r > 0.5) discard; float a = vA * (1.0 - smoothstep(0.5 - soft, 0.5, r)); gl_FragColor = vec4(color, a); }`;
export function partikel(scene, { anzahl = 200, farbe = 0xffffff, groesse = 0.3, schwerkraft = -2, bremse = 0.8, leben = 1.2, soft = 0.35, additiv = false } = {}) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(anzahl * 3), alpha = new Float32Array(anzahl), psize = new Float32Array(anzahl);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('alpha', new THREE.BufferAttribute(alpha, 1));
  geo.setAttribute('psize', new THREE.BufferAttribute(psize, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color(farbe) }, scale: { value: 400 }, soft: { value: soft } },
    vertexShader: PUNKT_VS, fragmentShader: PUNKT_FS, transparent: true, depthWrite: false,
    blending: additiv ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  scene.add(pts);
  const vel = new Float32Array(anzahl * 3), life = new Float32Array(anzahl), max = new Float32Array(anzahl), size0 = new Float32Array(anzahl);
  let next = 0, aktiv = 0;
  return {
    mat, pts,
    emit(x, y, z, vx, vy, vz, { l = leben, g = groesse } = {}) {
      const i = next; next = (next + 1) % anzahl;
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
      vel[i * 3] = vx; vel[i * 3 + 1] = vy; vel[i * 3 + 2] = vz;
      life[i] = max[i] = l * (0.7 + Math.random() * 0.6); size0[i] = g * (0.7 + Math.random() * 0.6);
      aktiv = anzahl;
    },
    update(dt) {
      if (!aktiv) return;
      let lebt = 0;
      const k = Math.exp(-bremse * dt);
      for (let i = 0; i < anzahl; i++) {
        if (life[i] <= 0) { alpha[i] = 0; continue; }
        lebt++;
        life[i] -= dt;
        vel[i * 3 + 1] += schwerkraft * dt;
        vel[i * 3] *= k; vel[i * 3 + 1] *= k; vel[i * 3 + 2] *= k;
        pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
        const t = Math.max(0, life[i] / max[i]);
        alpha[i] = Math.min(1, t * 2.2);
        psize[i] = size0[i] * (1.4 - 0.4 * t);
      }
      if (!lebt) aktiv = 0;
      geo.attributes.position.needsUpdate = true; geo.attributes.alpha.needsUpdate = true; geo.attributes.psize.needsUpdate = true;
    },
  };
}

/* ===================================================================================
   Welt bauen
   =================================================================================== */
export function baueWelt(scene, road, { renderer, qualitaet = 0, buchten = [] } = {}) {
  const tex = texturen();
  const welt = { tex, flach: [], dekor: [], updates: [] };

  /* Ebene Flächen für Häuser und Hütte */
  const ende = road.punkt(road.L - 18, 0);
  const dorf = road.punkt(40, 0);
  welt.flach.push(
    { x: ende.x + 6, z: ende.z - 20, r: 16 },
    { x: dorf.x + 10, z: dorf.z + 26, r: 12 },   // Kirche
    { x: dorf.x - 25, z: dorf.z - 22, r: 9 },
    { x: dorf.x + 32, z: dorf.z - 20, r: 9 },
    { x: dorf.x - 40, z: dorf.z + 22, r: 9 },
    { x: dorf.x + 52, z: dorf.z + 20, r: 8 },
  );

  /* ---------- Höhe des Geländes ---------- */
  function gelaende(x, z, near = road.naechsterGlobal(x, z)) {
    const dist = near.dist;
    const w = smooth(HW + 0.8, HW + 14, dist);
    const amp = 5 + 34 * smooth(50, 320, dist);
    const n = (fbm(x * 0.011 + 3, z * 0.011 - 7) - 0.5) * 2 * amp + (fbm(x * 0.06, z * 0.06, 2) - 0.5) * 2.2;
    let h = near.y + (G_LAT * (near.zr - z) + n) * w;
    /* Inntal im Süden */
    const tal = -125 + (fbm(x * 0.004, z * 0.004, 2) - 0.5) * 30;
    if (h < tal + 20) h = tal + 20 * Math.exp((h - tal - 20) / 20);
    for (const f of welt.flach) {
      const k = 1 - smooth(f.r, f.r + 14, Math.hypot(x - f.x, z - f.z));
      if (k > 0) h = lerp(h, f.y, k);
    }
    return h;
  }
  /* Höhe des Bodens für Figuren und Kamera: Straße, Schneewall oder Gelände */
  function boden(x, z, hint) {
    const n = hint == null ? road.naechsterGlobal(x, z) : road.naechster(x, z, hint);
    const ad = Math.abs(n.d);
    if (n.dist < HW && n.s > 0.5 && n.s < road.L - 0.5) return n.y + ROAD_LIFT;
    const wall = wallHoehe(ad, n.s, Math.sign(n.d));
    const g = gelaende(x, z, n);
    return Math.max(g, n.y + ROAD_LIFT + wall);
  }
  welt.gelaende = gelaende;
  welt.boden = boden;
  /* Höhe der ebenen Flächen = natürliches Gelände in der Mitte */
  {
    const liste = welt.flach;
    welt.flach = [];
    for (const f of liste) { f.y = gelaende(f.x, f.z); welt.flach.push(f); }
  }

  /* ---------- Gelände-Netz: dicht in der Mitte, grob am Rand ---------- */
  function achse(min, max, dmin, dmax, step, rand) {
    const a = [];
    for (let v = dmin; v <= dmax + 0.01; v += step) a.push(v);
    let s = step, v = dmin;
    while (v > min) { s *= rand; v -= s; a.unshift(Math.max(min, v)); }
    s = step; v = dmax;
    while (v < max) { s *= rand; v += s; a.push(Math.min(max, v)); }
    return a;
  }
  const xs = achse(-1800, 1800, -330, 330, qualitaet ? 5 : 4, 1.28);
  const zs = achse(-1700, 1500, -560, 170, qualitaet ? 5 : 4, 1.28);
  const nx = xs.length, nz = zs.length;
  const pos = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2), col = new Float32Array(nx * nz * 3);
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i, x = xs[i], z = zs[j];
      pos[k * 3] = x; pos[k * 3 + 1] = gelaende(x, z); pos[k * 3 + 2] = z;
      uv[k * 2] = x / 9; uv[k * 2 + 1] = z / 9;
    }
  }
  const idx = [];
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const tg = new THREE.BufferGeometry();
  tg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  tg.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  tg.setIndex(idx);
  tg.computeVertexNormals();
  const nrm = tg.attributes.normal.array;
  for (let k = 0; k < nx * nz; k++) {
    const x = pos[k * 3], z = pos[k * 3 + 2], ny = nrm[k * 3 + 1];
    const fels = smooth(0.86, 0.62, ny);
    const v = 0.94 + (fbm(x * 0.03, z * 0.03, 2) - 0.5) * 0.1;
    let r = 0.93 * v, g = 0.955 * v, b = 1.0 * v;
    r = lerp(r, 0.44, fels); g = lerp(g, 0.42, fels); b = lerp(b, 0.42, fels);
    /* Wald-Schatten am Talboden */
    const hoch = pos[k * 3 + 1];
    if (hoch < -60) { const t = smooth(-60, -110, hoch) * 0.35; r = lerp(r, 0.55, t); g = lerp(g, 0.6, t); b = lerp(b, 0.62, t); }
    col[k * 3] = r; col[k * 3 + 1] = g; col[k * 3 + 2] = b;
  }
  tg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const schneeMat = new THREE.MeshStandardMaterial({ vertexColors: true, map: tex.schnee, roughness: 0.92, metalness: 0 });
  const terrain = new THREE.Mesh(tg, schneeMat);
  terrain.receiveShadow = true;
  scene.add(terrain);
  welt.terrain = terrain;

  /* ---------- Straßenbelag: Schneefahrbahn und Eis ---------- */
  welt.strassenMat = new THREE.MeshStandardMaterial({ map: tex.strasse, roughness: 0.8, metalness: 0 });
  welt.eisMat = new THREE.MeshStandardMaterial({ map: tex.eis, roughness: 0.08, metalness: 0.15, color: 0xdfefff });
  welt.strasseVon = (von, bis, mat) => {
    const p = [], u = [], ix = [];
    let n = 0;
    for (let s = von; s <= bis + 0.01; s += 1) {
      const a = road.punkt(s, -HW), b = road.punkt(s, HW);
      p.push(a.x, a.y - ROAD_LIFT + 0.12, a.z, b.x, b.y - ROAD_LIFT + 0.12, b.z);
      u.push(0, s / 10, 1, s / 10);
      if (n) { const q = (n - 1) * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
      n++;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
    g.setIndex(ix);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat);
    m.receiveShadow = true;
    scene.add(m);
    return m;
  };

  /* ---------- Schneewälle links und rechts ---------- */
  const PROFIL = [[-0.15, 0], [0.25, 0.5], [0.7, 0.86], [1.2, 1.0], [1.8, 0.85], [2.4, 0.45], [3.2, null]];
  /* Parkbuchten: dort kein Schneewall */
  const bucht = (s, seite) => {
    let k = 1;
    for (const b of buchten) if (b.seite === seite) k = Math.min(k, smooth(b.laenge / 2, b.laenge / 2 + 6, Math.abs(s - b.s)));
    return k;
  };
  function wallHoehe(ad, s, seite = 1) {
    const u = ad - HW;
    if (u < -0.15 || u > 3.2) return 0;
    const f = (0.85 + 0.3 * fbm(s * 0.08, seite > 0 ? 3 : 9, 2)) * bucht(s, seite);
    for (let k = 0; k < PROFIL.length - 1; k++) {
      const [d0, h0] = PROFIL[k], [d1, h1] = PROFIL[k + 1];
      if (u <= d1) return lerp(h0, h1 == null ? 0.2 : h1, (u - d0) / (d1 - d0)) * f;
    }
    return 0;
  }
  welt.wallHoehe = wallHoehe;
  {
    const p = [], u = [], ix = [];
    let base = 0;
    for (const seite of [-1, 1]) {
      const start = base;
      let rows = 0;
      for (let s = 0; s <= road.L + 0.01; s += 2) {
        const f = (0.85 + 0.3 * fbm(s * 0.08, seite > 0 ? 3 : 9, 2)) * bucht(s, seite);
        for (const [dd, hh] of PROFIL) {
          const q = road.punkt(s, seite * (HW + dd));
          const y = hh == null ? gelaende(q.x, q.z) - 0.15 : q.y + hh * f;
          p.push(q.x, y, q.z); u.push(s / 4, dd / 1.6);
        }
        rows++;
      }
      const cols = PROFIL.length;
      for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) {
        const a = start + r * cols + c, b = a + 1, cc = a + cols, d = cc + 1;
        if (seite > 0) ix.push(a, cc, b, b, cc, d); else ix.push(a, b, cc, b, d, cc);
      }
      base += rows * cols;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
    g.setIndex(ix);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex.schnee, color: 0xf2f6fc, roughness: 0.9 }));
    m.receiveShadow = true; m.castShadow = false;
    scene.add(m);
  }

  /* ---------- Leitpfosten ---------- */
  {
    const list = [];
    for (let s = 12; s < road.L - 30; s += 33) for (const seite of [-1, 1]) list.push(road.punkt(s, seite * (HW + 0.45)));
    const weiss = new THREE.InstancedMesh(new THREE.BoxGeometry(0.11, 1.25, 0.15), new THREE.MeshStandardMaterial({ color: 0xf6f6f2, roughness: 0.6 }), list.length);
    const schwarz = new THREE.InstancedMesh(new THREE.BoxGeometry(0.115, 0.28, 0.155), new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.5 }), list.length);
    const refl = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.08, 0.05), new THREE.MeshStandardMaterial({ color: 0xff8c1a, emissive: 0x9a4400, roughness: 0.3 }), list.length);
    list.forEach((q, i) => {
      weiss.setMatrixAt(i, M(q.x, q.y + 0.6, q.z, 0, q.winkel));
      schwarz.setMatrixAt(i, M(q.x, q.y + 1.1, q.z, 0, q.winkel));
      refl.setMatrixAt(i, M(q.x, q.y + 1.1, q.z, 0, q.winkel));
    });
    for (const m of [weiss, schwarz, refl]) { m.castShadow = true; scene.add(m); }
  }

  /* ---------- Fichten mit Schnee ---------- */
  {
    const teile = [{ geo: new THREE.CylinderGeometry(0.14, 0.2, 1.3, 7), farbe: 0x4a3222, matrix: M(0, 0.65, 0) }];
    const lagen = [[2.0, 2.5, 1.1], [1.6, 2.2, 2.2], [1.2, 2.0, 3.2], [0.75, 1.7, 4.15]];
    for (const [r, h, y] of lagen) {
      teile.push({ geo: new THREE.ConeGeometry(r, h, 9), farbe: 0x1d3b2a, matrix: M(0, y + h / 2, 0) });
      teile.push({ geo: new THREE.ConeGeometry(r * 0.82, h * 0.42, 9), farbe: 0xf4f8fc, matrix: M(0, y + h * 0.83, 0, 0, 0.35) });
    }
    const geo = verbinde(teile);
    const rnd = zufall(42);
    const plaetze = [];
    const ziel = qualitaet >= 2 ? 450 : qualitaet ? 800 : 1300;
    for (let tries = 0; tries < ziel * 6 && plaetze.length < ziel; tries++) {
      const fern = tries % 4 === 0;
      const x = fern ? (rnd() - 0.5) * 1500 : -340 + rnd() * 680;
      const z = fern ? -900 + rnd() * 1500 : -580 + rnd() * 760;
      if (fbm(x * 0.018 + 5, z * 0.018, 3) < 0.47) continue;
      const near = road.naechsterGlobal(x, z);
      if (near.dist < HW + 6) continue;
      if (Math.abs(x - LIFT_X(z)) < 9) continue;
      if (welt.flach.some((f) => Math.hypot(x - f.x, z - f.z) < f.r + 6)) continue;
      const h = gelaende(x, z, near);
      if (h < -120) continue;
      plaetze.push([x, h - 0.2, z, 0.7 + rnd() * 0.9, rnd() * 6]);
    }
    const baeume = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), plaetze.length);
    plaetze.forEach(([x, y, z, s, r], i) => baeume.setMatrixAt(i, M(x, y, z, 0, r, 0, s, s * (0.9 + (i % 5) * 0.06), s)));
    baeume.castShadow = qualitaet === 0;
    baeume.receiveShadow = false;
    scene.add(baeume);
    welt.baeume = baeume;
  }

  /* ---------- Berge ringsum (Samnaun, Kaunergrat, Ötztaler Alpen) ---------- */
  {
    const rnd = zufall(99);
    const berge = [
      [-300, -1900, 900, 1300], [500, -2100, 1000, 1500], [-1500, -1400, 800, 1100], [1500, -1500, 900, 1250],
      [-2300, -300, 900, 1000], [2300, -200, 1000, 1200], [-1400, 1900, 1100, 1400], [-200, 2300, 1200, 1700],
      [1100, 2100, 1000, 1450], [2400, 1300, 900, 1150], [-2500, 1300, 900, 1050], [300, -3200, 1400, 1800],
      [-2800, -2000, 1200, 1500], [2800, -2300, 1200, 1600], [600, 3300, 1500, 1900], [-1800, 3100, 1300, 1600],
    ];
    const geoms = [];
    for (const [cx, cz, r, hgt] of berge) {
      const seg = 44;
      const g = new THREE.PlaneGeometry(r * 2, r * 2, seg, seg);
      g.rotateX(-Math.PI / 2);
      const p = g.attributes.position;
      const c = new Float32Array(p.count * 3);
      const ox = rnd() * 100, oz = rnd() * 100;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i);
        const d = Math.hypot(x, z) / r;
        const base = Math.pow(Math.max(0, 1 - d), 1.5);
        const ridge = 1 - Math.abs(fbm(x / r * 2.2 + ox, z / r * 2.2 + oz, 4) * 2 - 1);
        const h = hgt * base * (0.62 + 0.55 * ridge) - 140;
        p.setY(i, h);
      }
      g.computeVertexNormals();
      const nn = g.attributes.normal;
      for (let i = 0; i < p.count; i++) {
        const h = (p.getY(i) + 140) / hgt, ny = nn.getY(i);
        let col = [0.95, 0.97, 1.0];
        if (ny < 0.68 && h > 0.12) col = [0.47, 0.47, 0.5];
        else if (ny < 0.8 && h > 0.12) col = [0.72, 0.74, 0.79];
        if (h < 0.18) col = [0.2, 0.3, 0.27];
        c[i * 3] = col[0]; c[i * 3 + 1] = col[1]; c[i * 3 + 2] = col[2];
      }
      g.setAttribute('color', new THREE.BufferAttribute(c, 3));
      g.translate(cx, 0, cz);
      geoms.push(g);
    }
    for (const g of geoms) {
      const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
      scene.add(m);
    }
  }

  /* ---------- Häuser im Dorf, Kirche, Gregors Hütte ---------- */
  const holzMat = new THREE.MeshStandardMaterial({ map: tex.holz, roughness: 0.85 });
  const putzMat = new THREE.MeshStandardMaterial({ map: tex.putz, roughness: 0.95 });
  const dachMat = new THREE.MeshStandardMaterial({ color: 0x4a3426, roughness: 0.9 });
  const schneeDach = new THREE.MeshStandardMaterial({ map: tex.schnee, color: 0xffffff, roughness: 0.9 });
  const fensterMat = new THREE.MeshStandardMaterial({ color: 0x2a2018, emissive: 0xffb347, emissiveIntensity: 0.55, roughness: 0.4 });
  const fensterDunkel = new THREE.MeshStandardMaterial({ color: 0x1d2a35, roughness: 0.2, metalness: 0.3 });
  const ladenMat = new THREE.MeshStandardMaterial({ color: 0x2f6b3a, roughness: 0.8 });
  function chalet(x, z, y, rot, b = 10, t = 8, etagen = 2, gross = false) {
    const h = new THREE.Group();
    const eg = 2.8;
    const unten = new THREE.Mesh(new THREE.BoxGeometry(b, eg, t), putzMat);
    unten.position.y = eg / 2;
    const oben = new THREE.Mesh(new THREE.BoxGeometry(b + 0.2, eg * (etagen - 1), t + 0.2), holzMat);
    oben.position.y = eg + (eg * (etagen - 1)) / 2;
    h.add(unten, oben);
    const top = eg * etagen;
    const dachB = t / 2 + 1.4, neig = 0.42;
    for (const s of [-1, 1]) {
      const d = new THREE.Mesh(new THREE.BoxGeometry(b + 2.4, 0.35, dachB / Math.cos(neig)), dachMat);
      d.position.set(0, top + Math.tan(neig) * dachB / 2, s * dachB / 2);
      d.rotation.x = s * neig;
      const sd = new THREE.Mesh(new THREE.BoxGeometry(b + 2.5, 0.35, dachB / Math.cos(neig) - 0.1), schneeDach);
      sd.position.set(0, top + Math.tan(neig) * dachB / 2 + 0.32, s * (dachB / 2 - 0.02));
      sd.rotation.x = s * neig;
      h.add(d, sd);
    }
    /* Giebel */
    const gs = new THREE.Shape();
    gs.moveTo(-t / 2, 0); gs.lineTo(t / 2, 0); gs.lineTo(0, Math.tan(neig) * t / 2); gs.lineTo(-t / 2, 0);
    const gg = new THREE.ExtrudeGeometry(gs, { depth: b, bevelEnabled: false });
    const giebel = new THREE.Mesh(gg, holzMat);
    giebel.rotation.y = Math.PI / 2;
    giebel.position.set(-b / 2, top, 0);
    h.add(giebel);
    /* Fenster mit Läden, Balkon */
    const rnd = zufall(Math.round(x * 7 + z));
    for (const sz of [-1, 1]) {
      for (let e = 0; e < etagen; e++) {
        for (let k = -1; k <= 1; k++) {
          const f = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.2, 0.1), rnd() < 0.55 ? fensterMat : fensterDunkel);
          f.position.set(k * b * 0.3, 1.4 + e * eg, sz * (t / 2 + 0.12));
          h.add(f);
          for (const l of [-1, 1]) {
            const ld = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.25, 0.06), ladenMat);
            ld.position.set(k * b * 0.3 + l * 0.75, 1.4 + e * eg, sz * (t / 2 + 0.14));
            h.add(ld);
          }
        }
      }
      const balkon = new THREE.Mesh(new THREE.BoxGeometry(b * 0.85, 1.0, 1.1), holzMat);
      balkon.position.set(0, eg + 0.5, sz * (t / 2 + 0.6));
      h.add(balkon);
      const bs = new THREE.Mesh(new THREE.BoxGeometry(b * 0.85, 0.12, 1.15), schneeDach);
      bs.position.set(0, eg + 1.05, sz * (t / 2 + 0.6));
      h.add(bs);
    }
    const kamin = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.2, 0.7), putzMat);
    kamin.position.set(b * 0.25, top + 2.0, -t * 0.15);
    h.add(kamin);
    h.userData.kamin = new THREE.Vector3(b * 0.25, top + 3.2, -t * 0.15);
    if (gross) h.scale.setScalar(1.15);
    h.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    h.position.set(x, y, z);
    h.rotation.y = rot;
    scene.add(h);
    return h;
  }
  const dorfRot = Math.atan2(road.TX[40], road.TZ[40]);
  for (const f of welt.flach.slice(2)) chalet(f.x, f.z, f.y, dorfRot + (f.x % 2 ? 0.2 : -0.15), 9, 7.5, 2);
  /* Kirche mit Zwiebelturm */
  {
    const f = welt.flach[1];
    const k = new THREE.Group();
    const schiff = new THREE.Mesh(new THREE.BoxGeometry(14, 7, 8), putzMat);
    schiff.position.y = 3.5;
    const turm = new THREE.Mesh(new THREE.BoxGeometry(3.6, 15, 3.6), putzMat);
    turm.position.set(-8, 7.5, 0);
    const zwiebel = new THREE.Mesh(new THREE.SphereGeometry(2.1, 16, 12), new THREE.MeshStandardMaterial({ color: 0x3f6f4f, roughness: 0.5, metalness: 0.3 }));
    zwiebel.position.set(-8, 16.4, 0); zwiebel.scale.y = 1.2;
    const spitze = new THREE.Mesh(new THREE.ConeGeometry(0.9, 3.4, 12), zwiebel.material);
    spitze.position.set(-8, 19.4, 0);
    const kreuz = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.4, 0.12), new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.8, roughness: 0.3 }));
    kreuz.position.set(-8, 21.6, 0);
    const kq = kreuz.clone(); kq.scale.set(1, 0.4, 1); kq.rotation.z = Math.PI / 2; kq.position.y = 21.8;
    const uhr = new THREE.Mesh(new THREE.CircleGeometry(0.9, 20), new THREE.MeshStandardMaterial({ color: 0x223355 }));
    uhr.position.set(-8, 12, 1.82);
    k.add(schiff, turm, zwiebel, spitze, kreuz, kq, uhr);
    for (const s of [-1, 1]) {
      const d = new THREE.Mesh(new THREE.BoxGeometry(15, 0.4, 5.6), dachMat);
      d.position.set(0, 8.4, s * 2.3); d.rotation.x = s * 0.55;
      const sd = new THREE.Mesh(new THREE.BoxGeometry(15.1, 0.3, 5.5), schneeDach);
      sd.position.set(0, 8.7, s * 2.3); sd.rotation.x = s * 0.55;
      k.add(d, sd);
    }
    k.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    k.position.set(f.x, f.y, f.z);
    k.rotation.y = dorfRot;
    scene.add(k);
  }
  /* Gregors Hütte */
  {
    const f = welt.flach[0];
    const rot = Math.atan2(ende.tx, ende.tz) + Math.PI / 2;
    const huette = chalet(f.x, f.z, f.y, rot, 13, 9, 2, true);
    welt.huette = huette;
    welt.kamin = huette.localToWorld(huette.userData.kamin.clone());
    const sp = road.punkt(road.L - 32, -(HW + 1.6));
    welt.dekor.push(schild('huette', 'GREGORS HÜTTE|Kasspatzln · Zirbenschnaps', sp, 2.4, 1.2, 1.6));
    /* Terrasse mit Bänken */
    const bankMat = holzMat;
    for (let i = 0; i < 3; i++) {
      const tisch = new THREE.Group();
      const pl = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 0.8), bankMat); pl.position.y = 0.78;
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.3), bankMat); b1.position.set(0, 0.45, 0.65);
      const b2 = b1.clone(); b2.position.z = -0.65;
      const fuss = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.78, 0.6), bankMat); fuss.position.y = 0.39;
      const sch = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.12, 0.82), schneeDach); sch.position.y = 0.88;
      tisch.add(pl, b1, b2, fuss, sch);
      const q = road.punkt(road.L - 14 + i * 3.2, -(HW + 5.5));
      tisch.position.set(q.x, gelaende(q.x, q.z), q.z);
      tisch.rotation.y = q.winkel;
      tisch.traverse((o) => { if (o.isMesh) o.castShadow = true; });
      scene.add(tisch);
    }
  }

  /* ---------- Schilder an der Straße ---------- */
  function schild(art, text, q, w, h, mastH = 2.2) {
    const g = new THREE.Group();
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, mastH + h / 2, 8), new THREE.MeshStandardMaterial({ color: 0x8a9096, metalness: 0.6, roughness: 0.4 }));
    mast.position.y = (mastH + h / 2) / 2;
    const vorne = new THREE.Mesh(art === 'tempo' || art === 'ketten' ? new THREE.CircleGeometry(w / 2, 32) : new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: schildTex(art, text), roughness: 0.5 }));
    vorne.position.set(0, mastH, 0.04);
    const hinten = new THREE.Mesh(vorne.geometry, new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.6 }));
    hinten.position.set(0, mastH, 0.02); hinten.rotation.y = Math.PI;
    const schneehaube = new THREE.Mesh(new THREE.BoxGeometry(art === 'tempo' || art === 'ketten' ? w * 0.6 : w, 0.08, 0.12), schneeDach);
    schneehaube.position.set(0, mastH + h / 2 + 0.03, 0.03);
    g.add(mast, vorne, hinten, schneehaube);
    g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    g.position.set(q.x, q.y - 0.1, q.z);
    g.rotation.y = q.winkel + Math.PI; // Schild schaut dem Fahrer entgegen
    scene.add(g);
    return g;
  }
  welt.schild = schild;

  /* ---------- Sessellift am Hang ---------- */
  function LIFT_X(z) { return 255 + z * 0.06; }
  {
    const stuetzen = [];
    for (let z = 140; z >= -640; z -= 78) stuetzen.push([LIFT_X(z), z]);
    const mat = new THREE.MeshStandardMaterial({ color: 0x9aa3ab, metalness: 0.6, roughness: 0.4 });
    const seilPts = [[], []];
    for (const [x, z] of stuetzen) {
      const y = gelaende(x, z);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 12, 10), mat);
      st.position.set(x, y + 6, z);
      const quer = new THREE.Mesh(new THREE.BoxGeometry(5, 0.4, 0.5), mat);
      quer.position.set(x, y + 12, z);
      st.castShadow = quer.castShadow = true;
      scene.add(st, quer);
      seilPts[0].push(new THREE.Vector3(x - 2.3, y + 11.8, z));
      seilPts[1].push(new THREE.Vector3(x + 2.3, y + 11.8, z));
    }
    const seilMat = new THREE.LineBasicMaterial({ color: 0x333333 });
    for (const pts of seilPts) scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), seilMat));
    const kurven = seilPts.map((pts) => new THREE.CatmullRomCurve3(pts));
    const sesselGeo = verbinde([
      { geo: new THREE.BoxGeometry(0.06, 2.2, 0.06), farbe: 0x444444, matrix: M(0, -1.1, 0) },
      { geo: new THREE.BoxGeometry(1.8, 0.12, 0.6), farbe: 0xc0392b, matrix: M(0, -2.2, 0.1) },
      { geo: new THREE.BoxGeometry(1.8, 0.6, 0.1), farbe: 0xc0392b, matrix: M(0, -1.9, -0.2) },
      { geo: new THREE.BoxGeometry(1.8, 0.06, 0.06), farbe: 0x444444, matrix: M(0, -1.6, 0.45) },
    ]);
    const anzahl = 40;
    const sessel = new THREE.InstancedMesh(sesselGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }), anzahl);
    scene.add(sessel);
    let t0 = 0;
    const tmp = new THREE.Vector3();
    welt.updates.push((dt) => {
      t0 = (t0 + dt * 0.006) % 1;
      for (let i = 0; i < anzahl; i++) {
        const seite = i % 2, t = (t0 + i / anzahl) % 1;
        kurven[seite].getPointAt(seite ? t : 1 - t, tmp);
        sessel.setMatrixAt(i, M(tmp.x, tmp.y, tmp.z, 0, 0));
      }
      sessel.instanceMatrix.needsUpdate = true;
    });
  }

  /* ---------- Himmel mit Sonne ---------- */
  const sonnenRichtung = new THREE.Vector3(-0.35, 0.42, 0.84).normalize();
  {
    const geo = new THREE.SphereGeometry(5200, 32, 16);
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { oben: { value: new THREE.Color(0x2f7fd6) }, mitte: { value: new THREE.Color(0x8ec5f0) }, unten: { value: new THREE.Color(0xe6f1fa) }, sonne: { value: sonnenRichtung } },
      vertexShader: 'varying vec3 vd; void main(){ vd = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `uniform vec3 oben; uniform vec3 mitte; uniform vec3 unten; uniform vec3 sonne; varying vec3 vd;
        void main(){ float h = vd.y; vec3 c = mix(unten, mitte, smoothstep(-0.02, 0.18, h)); c = mix(c, oben, smoothstep(0.18, 0.7, h));
        float s = max(0.0, dot(vd, sonne)); c += vec3(1.0,0.92,0.75) * (pow(s, 600.0) * 1.2 + pow(s, 12.0) * 0.25);
        gl_FragColor = vec4(c, 1.0); }`,
    });
    const himmel = new THREE.Mesh(geo, mat);
    himmel.renderOrder = -1;
    scene.add(himmel);
    welt.himmel = himmel;
  }
  /* Wolken: weiche Flecken */
  {
    const wtex = canvasTex(256, 128, (g, w, h) => {
      const rnd = zufall(5);
      for (let i = 0; i < 22; i++) {
        const x = 40 + rnd() * 176, y = 50 + rnd() * 40, r = 18 + rnd() * 30;
        const grd = g.createRadialGradient(x, y, 0, x, y, r);
        grd.addColorStop(0, 'rgba(255,255,255,.85)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = grd; g.fillRect(0, 0, w, h);
      }
    });
    const wmat = new THREE.MeshBasicMaterial({ map: wtex, transparent: true, depthWrite: false, fog: false, opacity: 0.85 });
    const rnd = zufall(8);
    for (let i = 0; i < 14; i++) {
      const a = rnd() * Math.PI * 2, d = 2200 + rnd() * 1600;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(900 + rnd() * 700, 300 + rnd() * 160), wmat);
      m.position.set(Math.cos(a) * d, 900 + rnd() * 700, Math.sin(a) * d - 300);
      m.lookAt(0, m.position.y * 0.6, -300);
      scene.add(m);
    }
  }

  /* ---------- Licht ---------- */
  const hemi = new THREE.HemisphereLight(0xd6e9ff, 0xf4f7ff, 0.62);
  scene.add(hemi);
  const sonne = new THREE.DirectionalLight(0xfff1dc, 0.78);
  sonne.castShadow = qualitaet < 2;
  sonne.shadow.mapSize.set(qualitaet ? 1024 : 2048, qualitaet ? 1024 : 2048);
  const sc = sonne.shadow.camera;
  sc.left = -26; sc.right = 26; sc.top = 26; sc.bottom = -26; sc.near = 1; sc.far = 260;
  sonne.shadow.bias = -0.0004;
  sonne.shadow.normalBias = 0.03;
  scene.add(sonne, sonne.target);
  welt.sonne = sonne;
  welt.sonneFolgen = (x, y, z) => {
    sonne.position.set(x + sonnenRichtung.x * 120, y + sonnenRichtung.y * 120, z + sonnenRichtung.z * 120);
    sonne.target.position.set(x, y, z);
  };
  scene.fog = new THREE.Fog(0xd8e8f5, 260, 3600);

  /* ---------- Umgebungs-Spiegelung (Lack, Eis): Würfel aus Canvas-Bildern, ohne Render-Ziele ---------- */
  {
    const seite = (art) => {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d');
      if (art === 'oben') { g.fillStyle = '#3f8ee0'; g.fillRect(0, 0, 128, 128); }
      else if (art === 'unten') { g.fillStyle = '#eef3f8'; g.fillRect(0, 0, 128, 128); }
      else {
        const grd = g.createLinearGradient(0, 0, 0, 128);
        grd.addColorStop(0, '#3f8ee0'); grd.addColorStop(0.42, '#9fcdf2'); grd.addColorStop(0.5, '#f4f8fc'); grd.addColorStop(1, '#e6edf5');
        g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
        /* Bergkette am Horizont */
        g.fillStyle = '#c9d6e4';
        g.beginPath(); g.moveTo(0, 66);
        for (let x = 0; x <= 128; x += 8) g.lineTo(x, 60 - Math.abs(Math.sin(x * 0.09 + art.length)) * 12);
        g.lineTo(128, 66); g.fill();
        if (art === 'sonne') { const r = g.createRadialGradient(80, 40, 0, 80, 40, 30); r.addColorStop(0, 'rgba(255,250,230,1)'); r.addColorStop(1, 'rgba(255,250,230,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }
      }
      return c;
    };
    const cube = new THREE.CubeTexture([seite('ost'), seite('west'), seite('oben'), seite('unten'), seite('sonne'), seite('nord')]);
    cube.needsUpdate = true;
    welt.env = cube;
    welt.eisMat.envMap = cube; welt.eisMat.envMapIntensity = 1.0; welt.eisMat.needsUpdate = true;
  }

  /* ---------- Schneefall ---------- */
  {
    const n = qualitaet >= 2 ? 500 : 1300;
    const geo = new THREE.BufferGeometry();
    const p = new Float32Array(n * 3), a = new Float32Array(n), sz = new Float32Array(n);
    const rnd = zufall(3);
    for (let i = 0; i < n; i++) { p[i * 3] = (rnd() - 0.5) * 60; p[i * 3 + 1] = rnd() * 30; p[i * 3 + 2] = (rnd() - 0.5) * 60; a[i] = 0.5 + rnd() * 0.5; sz[i] = 0.05 + rnd() * 0.07; }
    geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
    geo.setAttribute('alpha', new THREE.BufferAttribute(a, 1));
    geo.setAttribute('psize', new THREE.BufferAttribute(sz, 1));
    const mat = new THREE.ShaderMaterial({ uniforms: { color: { value: new THREE.Color(0xffffff) }, scale: { value: 400 }, soft: { value: 0.4 } }, vertexShader: PUNKT_VS, fragmentShader: PUNKT_FS, transparent: true, depthWrite: false });
    const flocken = new THREE.Points(geo, mat);
    flocken.frustumCulled = false;
    scene.add(flocken);
    welt.flocken = { pts: flocken, mat, staerke: 0.4 };
    let wind = 0;
    welt.schneeUpdate = (dt, cx, cy, cz) => {
      wind += dt;
      const st = welt.flocken.staerke;
      for (let i = 0; i < n; i++) {
        let x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2];
        y -= (1.2 + (i % 7) * 0.12) * dt;
        x += (Math.sin(wind * 0.7 + i) * 0.4 + 0.8) * dt;
        z += Math.cos(wind * 0.5 + i * 0.3) * 0.3 * dt;
        /* Kasten um die Kamera */
        if (x - cx > 30) x -= 60; else if (x - cx < -30) x += 60;
        if (z - cz > 30) z -= 60; else if (z - cz < -30) z += 60;
        if (y < cy - 12) y += 30; else if (y > cy + 18) y -= 30;
        p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z;
        a[i] = i / n < st ? 0.85 : 0;
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.alpha.needsUpdate = true;
    };
  }

  welt.punktMaterialien = [];
  welt.update = (dt) => { for (const f of welt.updates) f(dt); };
  return welt;
}

/* Decal: Bild auf einer Fläche (Gabors Kunst, Blutflecken) */
export function decal(scene, canvas, w, h, { opacity = 1 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({
    map: tex, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, roughness: 0.7,
  }));
  m.renderOrder = 2;
  scene.add(m);
  return { mesh: m, tex };
}
