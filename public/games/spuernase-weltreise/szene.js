/* Spürnase auf Weltreise – 3D-Weltkarte (Three.js r188, global aus ../shared/vendor/three-r188.min.js).
   Grenzen: ../shared/welt/geo.js (Natural Earth, wie „Flug über die Welt“). Die Welt liegt dreimal nebeneinander,
   damit Flüge über die Datumsgrenze den kurzen Weg nehmen.

   const szene = createSzene({ canvas, laender });
   szene.zeigeStadt(land, sofort)   Kamera zur Stadt, Stecknadel mit Flagge und Name
   szene.fliege(von, nach, { falsch }) → Promise, wenn das Flugzeug gelandet ist
   szene.neueRunde()                Flugspuren und Stecknadeln löschen
   szene.setInset(rechts, unten)    Platz, den das Bedienfeld verdeckt – die Stadt rückt in die freie Mitte
   szene.update(dt) · szene.render() · szene.resize() · szene.fliegt */

import { GEO } from '../shared/welt/geo.js';
import { makeLabel } from '../shared/flug/karte.js';
import { createQuality } from '../shared/kit/kit.js';

const KX = 1.3, KY = 1.6, LATC = 12;
const MW = 360 * KX;
const wx = (lon) => lon * KX;
const wz = (lat) => -(lat - LATC) * KY;
const FLAGS = '../shared/vendor/flag-icons-7.9.0/4x3/';
const FOGGLSL = 'float fd=distance(cameraPosition,vWorld);col=mix(col,uFog,smoothstep(70.0,150.0,fd));';

export function flaggeURL(land) { return `${FLAGS}${land.id.toLowerCase()}.svg`; }

export function createSzene({ canvas, laender }) {
  const THREE = window.THREE;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const FOG = new THREE.Color(0xcfe8f8);
  renderer.setClearColor(FOG, 1);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(FOG, 70, 150);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.5, 400);
  const quality = createQuality({ renderer });
  const uTime = { value: 0 };
  scene.add(new THREE.HemisphereLight(0xffffff, 0x88aacc, 0.95));
  const sun = new THREE.DirectionalLight(0xffffff, 0.75); sun.position.set(-10, 20, 8); scene.add(sun);

  let W = 1, H = 1, inset = { r: 0, b: 0 };

  /* ---------- Weltkarte ---------- */
  const ARCS = GEO.a.map((a) => {
    const o = new Float32Array(a.length); let x = 0, y = 0;
    for (let i = 0; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; o[i] = x * GEO.s[0] + GEO.t[0]; o[i + 1] = y * GEO.s[1] + GEO.t[1]; }
    return o;
  });
  const arcUse = new Uint8Array(ARCS.length), arcOwner = [];
  function ringOf(list, code) {
    const r = [];
    list.forEach((ai, k) => {
      const rev = ai < 0, idx = rev ? ~ai : ai, a = ARCS[idx], n = a.length / 2;
      arcUse[idx]++;
      (arcOwner[idx] = arcOwner[idx] || []).push(code);
      for (let i = k ? 1 : 0; i < n; i++) { const j = rev ? n - 1 - i : i; r.push(a[2 * j], a[2 * j + 1]); }
    });
    if (r.length >= 4 && r[0] === r[r.length - 2] && r[1] === r[r.length - 1]) { r.pop(); r.pop(); }
    return r;
  }
  const SHAPES = {};
  Object.keys(GEO.g).forEach((code) => { SHAPES[code] = GEO.g[code].map((poly) => poly.map((r) => ringOf(r, code))); });

  const world = new THREE.Group();
  const VS = 'attribute vec3 aCol;attribute float aA;varying vec3 vCol;varying float vA;varying vec3 vWorld;void main(){vCol=aCol;vA=aA;vec4 w=modelMatrix*vec4(position,1.0);vWorld=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
  {
    /* Nachbarländer bekommen verschiedene Farben */
    const codes = Object.keys(SHAPES), adj = {};
    codes.forEach((c) => { adj[c] = {}; });
    arcOwner.forEach((o) => { if (o && o.length === 2 && o[0] !== o[1]) { adj[o[0]][o[1]] = 1; adj[o[1]][o[0]] = 1; } });
    const PAL = [0xf6c1c7, 0xfbe0a0, 0xbfe3b4, 0xd7c1ef, 0xf9cfa5, 0xe9e1a0, 0xf2b6d6, 0xd6e8a8, 0xecd2b8];
    const colOf = {};
    codes.slice().sort((a, b) => Object.keys(adj[b]).length - Object.keys(adj[a]).length).forEach((c, n) => {
      const used = PAL.map(() => 0);
      Object.keys(adj[c]).forEach((x) => { if (colOf[x] !== undefined) used[colOf[x]] += 10; });
      let best = 0, bs = 1e9;
      for (let k = 0; k < PAL.length; k++) { const kk = (k + n) % PAL.length; if (used[kk] < bs) { bs = used[kk]; best = kk; } }
      colOf[c] = best;
    });
    const colorFor = (c) => new THREE.Color(c === 'AQ' ? 0xf7fbff : c === 'XX' ? 0xe6e2d6 : PAL[colOf[c]]);

    /* Landflächen */
    const pos = [], col = [], idx = [];
    codes.forEach((code) => {
      const cc = colorFor(code);
      SHAPES[code].forEach((poly) => {
        const base = pos.length / 3;
        const rings = poly.map((r) => { const v = []; for (let i = 0; i < r.length; i += 2) v.push(new THREE.Vector2(wx(r[i]), wz(r[i + 1]))); return v; });
        if (rings[0].length < 3) return;
        const faces = THREE.ShapeUtils.triangulateShape(rings[0], rings.slice(1).filter((h) => h.length >= 3));
        rings.flat().forEach((v) => { pos.push(v.x, 0, v.y); col.push(cc.r, cc.g, cc.b); });
        faces.forEach((f) => idx.push(base + f[0], base + f[1], base + f[2]));
      });
    });
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    lg.setAttribute('aCol', new THREE.Float32BufferAttribute(col, 3));
    lg.setIndex(idx);
    world.add(new THREE.Mesh(lg, new THREE.ShaderMaterial({
      side: THREE.DoubleSide, vertexShader: VS, uniforms: { uFog: { value: FOG } },
      fragmentShader: ['varying vec3 vCol;varying vec3 vWorld;uniform vec3 uFog;',
        'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
        'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1.0,0.0)),f.x),mix(h(i+vec2(0.0,1.0)),h(i+vec2(1.0,1.0)),f.x),f.y);}',
        `void main(){vec3 col=vCol*(0.93+0.12*vn(vWorld.xz*0.9)+0.04*vn(vWorld.xz*0.15));${FOGGLSL}gl_FragColor=vec4(col,1.0);}`].join('\n'),
    })));

    /* Grenzen und helles Küstenwasser als Bänder entlang der Bögen */
    const strip = (a, half, y, fade, P, A, I) => {
      const n = a.length / 2;
      for (let i = 0; i < n; i++) {
        const p = Math.max(0, i - 1), q = Math.min(n - 1, i + 1);
        const dx = wx(a[2 * q]) - wx(a[2 * p]), dz = wz(a[2 * q + 1]) - wz(a[2 * p + 1]), l = Math.hypot(dx, dz) || 1;
        const nx = -dz / l * half, nz = dx / l * half, x = wx(a[2 * i]), z = wz(a[2 * i + 1]), b = P.length / 3;
        if (fade) {
          P.push(x + nx, y, z + nz, x, y, z, x - nx, y, z - nz); A.push(0, 1, 0);
          if (i < n - 1) I.push(b, b + 1, b + 3, b + 1, b + 4, b + 3, b + 1, b + 2, b + 4, b + 2, b + 5, b + 4);
        } else {
          P.push(x + nx, y, z + nz, x - nx, y, z - nz); A.push(1, 1);
          if (i < n - 1) I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
        }
      }
    };
    const bp = [], ba = [], bi = [], cp = [], ca = [], ci = [];
    ARCS.forEach((a, k) => {
      const o = arcOwner[k] || [];
      if (arcUse[k] >= 2) strip(a, 0.05, 0.02, false, bp, ba, bi);
      else if (o[0] !== 'AQ' || a.length > 40) strip(a, 0.5, -0.03, true, cp, ca, ci);
    });
    const stripMesh = (P, A, I, frag, transparent, uniforms) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 1));
      g.setIndex(I);
      return new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent, depthWrite: !transparent, vertexShader: VS, uniforms, fragmentShader: frag }));
    };
    world.add(stripMesh(cp, ca, ci,
      `varying float vA;varying vec3 vWorld;uniform vec3 uShallow;uniform vec3 uFog;uniform float uTime;void main(){vec3 col=uShallow;float a=vA*vA*0.8;float foam=smoothstep(0.75,1.0,vA)*(0.5+0.5*sin(uTime*2.0+vWorld.x*3.0+vWorld.z*2.0));col=mix(col,vec3(1.0),foam*0.6);${FOGGLSL}gl_FragColor=vec4(col,a);}`,
      true, { uShallow: { value: new THREE.Color(0x7fdcf0) }, uFog: { value: FOG }, uTime }));
    world.add(stripMesh(bp, ba, bi, `varying vec3 vWorld;uniform vec3 uFog;void main(){vec3 col=vec3(1.0,0.98,0.9);${FOGGLSL}gl_FragColor=vec4(col,1.0);}`, false, { uFog: { value: FOG } }));

    /* Berge (wie im Flug über die Welt) */
    const mts = []; let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const range = (pts, step, hmax) => {
      for (let i = 0; i < pts.length - 2; i += 2) {
        const [x0, y0, x1, y1] = [pts[i], pts[i + 1], pts[i + 2], pts[i + 3]];
        const n = Math.max(1, Math.round(Math.hypot((x1 - x0) * KX, (y1 - y0) * KY) / step));
        for (let k = 0; k <= n; k++) {
          const f = k / n;
          mts.push({ x: wx(x0 + (x1 - x0) * f + (rnd() - 0.5) * 0.8), z: wz(y0 + (y1 - y0) * f + (rnd() - 0.5) * 0.6), h: hmax * (0.55 + rnd() * 0.45), s: 0.7 + rnd() * 0.7, r: rnd() * 6 });
        }
      }
    };
    [
      [[6.8, 45.5, 9.5, 46.4, 13.5, 47.0, 15.0, 47.4], 1.0, 1.5], [[-1.8, 43.0, 0.5, 42.7, 3.0, 42.5], 1.0, 1.1],
      [[6.5, 60.5, 8.5, 62.0, 12.0, 64.5, 15.5, 67.5, 19.0, 68.8], 1.2, 1.2], [[19.0, 49.4, 24.0, 48.2, 25.5, 45.5], 1.2, 0.9],
      [[40.5, 43.5, 44.0, 42.8, 47.5, 41.6], 1.1, 1.5], [[59.0, 52.0, 59.5, 58.0, 60.5, 64.0], 1.6, 0.8],
      [[74.0, 35.8, 78.0, 32.5, 82.0, 30.2, 86.0, 28.2, 90.0, 28.0, 94.5, 28.6], 1.0, 1.9], [[71.0, 41.6, 78.0, 42.0, 84.0, 42.6], 1.4, 1.3],
      [[86.5, 49.5, 92.0, 47.0], 1.3, 1.1], [[46.0, 35.0, 50.0, 32.2, 54.0, 29.6], 1.4, 1.1], [[137.4, 36.2, 138.7, 35.5], 1.0, 1.1],
      [[-8.0, 31.0, -4.0, 33.0, 2.0, 34.4, 7.0, 35.4], 1.4, 1.0], [[37.5, 13.0, 39.0, 9.5], 1.3, 1.0], [[37.35, -3.07, 37.4, -3.0], 1.0, 1.6],
      [[28.2, -30.6, 29.5, -28.8], 1.2, 0.9], [[-150.5, 63.0, -145.0, 62.2], 1.3, 1.6],
      [[-125.0, 58.0, -118.5, 52.0, -114.0, 47.0, -110.0, 43.0, -106.0, 38.5], 1.5, 1.4], [[-83.0, 35.5, -79.0, 38.5, -76.0, 41.2], 1.6, 0.6],
      [[-106.0, 27.0, -103.0, 22.0, -99.0, 19.2], 1.6, 1.0],
      [[-72.5, 8.0, -77.5, 0.5, -77.0, -8.0, -72.5, -14.5, -68.0, -21.0, -69.8, -30.0, -71.0, -38.0, -72.8, -47.0], 1.5, 1.6],
      [[146.5, -37.0, 150.0, -33.5, 152.0, -28.5], 1.6, 0.7], [[168.8, -44.8, 171.2, -43.0], 1.2, 1.1],
    ].forEach(([p, s, h]) => range(p, s, h));
    const rock = new THREE.InstancedMesh(new THREE.ConeGeometry(0.6, 1, 5), new THREE.MeshLambertMaterial({ color: 0x8f8776, flatShading: true }), mts.length);
    const snowy = mts.filter((m) => m.h > 0.95);
    const snow = new THREE.InstancedMesh(new THREE.ConeGeometry(0.28, 0.4, 5), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), snowy.length);
    const dm = new THREE.Object3D();
    mts.forEach((m, i) => { dm.position.set(m.x, m.h / 2, m.z); dm.scale.set(m.s, m.h, m.s); dm.rotation.set(0, m.r, 0); dm.updateMatrix(); rock.setMatrixAt(i, dm.matrix); });
    snowy.forEach((m, i) => { dm.position.set(m.x, m.h * 0.8, m.z); dm.scale.set(m.s, m.h * 0.9, m.s); dm.rotation.set(0, m.r, 0); dm.updateMatrix(); snow.setMatrixAt(i, dm.matrix); });
    rock.frustumCulled = snow.frustumCulled = false;
    world.add(rock, snow);

    /* Namen der Länder im Spiel */
    laender.forEach((l) => {
      const sp = makeLabel(l.land.replace('Vereinigte Arabische Emirate', 'Emirate'), 0.55 + l.lab[2] * 0.45, { fs: 48, color: '#35506b' });
      sp.position.set(wx(l.lab[0]), 0.5, wz(l.lab[1]));
      sp.material.opacity = 0.85;
      world.add(sp);
    });
  }
  const WORLDS = [world, world.clone(), world.clone()];
  WORLDS.forEach((w) => scene.add(w));

  /* Meer */
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.ShaderMaterial({
    vertexShader: 'varying vec3 vWorld;void main(){vec4 w=modelMatrix*vec4(position,1.0);vWorld=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `varying vec3 vWorld;uniform vec3 uSea;uniform vec3 uFog;uniform float uTime;void main(){vec3 col=uSea+0.03*sin(vWorld.x*1.7+uTime*1.3)*sin(vWorld.z*1.4+uTime*1.0);${FOGGLSL}gl_FragColor=vec4(col,1.0);}`,
    uniforms: { uSea: { value: new THREE.Color(0x2f98d6) }, uFog: { value: FOG }, uTime },
  }));
  sea.rotation.x = -Math.PI / 2; sea.position.y = -0.08; scene.add(sea);

  /* Wolken, die um die Kamera herum ziehen */
  const clouds = [];
  {
    const g = new THREE.SphereGeometry(1, 10, 8);
    for (let i = 0; i < 22; i++) {
      const cl = new THREE.Group();
      const m = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, depthWrite: false });
      for (let j = 0; j < 4; j++) { const s = new THREE.Mesh(g, m); const r = 0.7 + Math.random() * 0.8; s.scale.set(r * 1.5, r * 0.6, r); s.position.set(j * 1.1 - 1.6, Math.random() * 0.3, Math.random() * 0.6); cl.add(s); }
      cl.userData = { m, ox: (Math.random() - 0.5) * 90, oz: (Math.random() - 0.5) * 80, v: 0.4 + Math.random() * 0.5 };
      cl.position.y = 8.5 + Math.random() * 2.5;
      scene.add(cl); clouds.push(cl);
    }
  }

  /* ---------- Bewegliche Dinge (Stecknadeln, Spuren, Flugzeug) – immer auf der Kopie der Welt nahe der Kamera ---------- */
  const dyn = [];   // { obj, bx }
  const nah = (bx) => bx + MW * Math.round((cam.fx - bx) / MW);
  function addDyn(obj, bx) { dyn.push({ obj, bx }); scene.add(obj); return obj; }
  function removeDyn(obj) { if (!obj) return; scene.remove(obj); const i = dyn.findIndex((d) => d.obj === obj); if (i >= 0) dyn.splice(i, 1); }

  const flagTex = {};
  function flagge(land, fertig) {
    if (flagTex[land.id]) { fertig(flagTex[land.id]); return; }
    const cv = document.createElement('canvas'); cv.width = 136; cv.height = 104;
    const c = cv.getContext('2d');
    c.fillStyle = '#fff'; c.fillRect(0, 0, 136, 104);
    const tex = new THREE.CanvasTexture(cv); tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
    flagTex[land.id] = tex;
    const img = new Image();
    img.onload = () => { try { c.drawImage(img, 4, 4, 128, 96); } catch { /* ohne Flagge weiter */ } tex.needsUpdate = true; };
    img.src = flaggeURL(land);
    fertig(tex);
  }

  const pinGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.3, 8), ballGeo = new THREE.SphereGeometry(0.32, 16, 12), ringGeo = new THREE.TorusGeometry(0.6, 0.07, 8, 28);
  const poleMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const pins = [];
  function pin(land, { farbe = 0xff4f5a, gross = false } = {}) {
    const g = new THREE.Group();
    const mat = new THREE.MeshLambertMaterial({ color: farbe, emissive: 0x331111 });
    const pole = new THREE.Mesh(pinGeo, poleMat); pole.position.y = 0.65;
    const ball = new THREE.Mesh(ballGeo, mat); ball.position.y = 1.4;
    g.add(pole, ball);
    const sh = new THREE.Mesh(new THREE.CircleGeometry(0.35, 16), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.2, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.03; g.add(sh);
    let ring = null;
    if (gross) { ring = new THREE.Mesh(ringGeo, mat); ring.rotation.x = Math.PI / 2; ring.position.y = 0.06; g.add(ring); }
    flagge(land, (tex) => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false, fog: false }));
      sp.scale.set(gross ? 1.7 : 1.05, gross ? 1.3 : 0.8, 1); sp.position.y = gross ? 2.65 : 2.2; g.add(sp);
    });
    g.position.z = wz(land.lat);
    g.scale.setScalar(gross ? 1.15 : 0.8);
    addDyn(g, wx(land.lon));
    const p = { land, g, ball, ring, gross };
    pins.push(p);
    return p;
  }
  let hierPin = null, hierLabel = null;

  /* Flugspur: Punkte entlang des Bogens, sie erscheinen hinter dem Flugzeug */
  const dotGeo = new THREE.SphereGeometry(0.17, 8, 6);
  const spuren = [];
  function spur(ax, az, dx, dz, farbe) {
    const n = Math.max(10, Math.min(140, Math.round(Math.hypot(dx, dz) / 0.75)));
    const mesh = new THREE.InstancedMesh(dotGeo, new THREE.MeshLambertMaterial({ color: farbe, emissive: farbe, emissiveIntensity: 0.25 }), n);
    const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      o.position.set(dx * t, bogen(t, Math.hypot(dx, dz)) * 0.92, az + dz * t); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
    }
    mesh.count = 0; mesh.frustumCulled = false;
    addDyn(mesh, ax);
    spuren.push(mesh);
    return { mesh, n };
  }
  const bogen = (t, dist) => 0.9 + Math.sin(Math.PI * t) * Math.min(5, 1.2 + dist * 0.04);

  /* Flugzeug */
  const plane = new THREE.Group();
  {
    const white = new THREE.MeshLambertMaterial({ color: 0xffffff }), red = new THREE.MeshLambertMaterial({ color: 0xff8a1f }), blue = new THREE.MeshLambertMaterial({ color: 0x4fc3f7 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.14, 1.9, 14), white); body.rotation.x = Math.PI / 2; plane.add(body);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.5, 14), red); nose.rotation.x = -Math.PI / 2; nose.position.z = -1.2; plane.add(nose);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.08, 0.7), red); wing.position.set(0, -0.02, -0.15); plane.add(wing);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 0.4), red); tail.position.set(0, 0.02, 0.85); plane.add(tail);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.55, 0.45), red); fin.position.set(0, 0.3, 0.85); plane.add(fin);
    const cock = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), blue); cock.scale.set(1, 0.8, 1.5); cock.position.set(0, 0.22, -0.25); plane.add(cock);
    const prop = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.09, 0.05), new THREE.MeshLambertMaterial({ color: 0x333333 })); prop.position.z = -1.48; plane.add(prop);
    plane.userData.prop = prop;
    plane.rotation.order = 'YXZ'; plane.scale.setScalar(1.1); plane.visible = false; scene.add(plane);
  }
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.9, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.2, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.scale.set(1.8, 1, 1); shadow.visible = false; scene.add(shadow);

  /* ---------- Kamera ---------- */
  const NAH = 21;   // Höhe über einer Stadt
  const cam = { fx: 0, fz: 0, h: 60, tx: 0, tz: 0, th: NAH };
  let flug = null;  // laufender Flug

  function resize() {
    W = innerWidth; H = innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.fov = W / H < 0.9 ? 64 : 50;
    applyOffset();
  }
  function applyOffset() {
    camera.aspect = W / H;
    if (inset.r || inset.b) camera.setViewOffset(W, H, inset.r / 2, inset.b / 2, W, H); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  function placeCamera() {
    camera.position.set(cam.fx, cam.h, cam.fz + cam.h * 0.62);
    camera.lookAt(cam.fx, 0, cam.fz);
  }

  function update(dt) {
    uTime.value += dt;
    const t = uTime.value;
    if (flug) {
      flug.t = Math.min(1, flug.t + dt / flug.dauer);
      const e = flug.t < 0.5 ? 2 * flug.t * flug.t : 1 - Math.pow(-2 * flug.t + 2, 2) / 2;   // sanft starten und landen
      const x = flug.ax + flug.dx * e, z = flug.az + flug.dz * e, y = bogen(e, flug.dist);
      const e2 = Math.min(1, e + 0.01);
      const nx = flug.ax + flug.dx * e2, nz = flug.az + flug.dz * e2, ny = bogen(e2, flug.dist);
      plane.position.set(x, y, z);
      plane.rotation.y = Math.atan2(-(nx - x), -(nz - z));
      plane.rotation.x = Math.atan2(ny - y, Math.hypot(nx - x, nz - z) || 1e-3) * 0.8;
      plane.rotation.z = Math.sin(t * 2) * 0.06;
      plane.userData.prop.rotation.z += dt * 40;
      shadow.position.set(x, 0.03, z); shadow.material.opacity = 0.25 - Math.min(0.15, y * 0.015);
      flug.sp.mesh.count = Math.min(flug.sp.n, Math.floor(e * flug.sp.n));
      cam.tx = x; cam.tz = z; cam.th = NAH + Math.sin(Math.PI * e) * Math.min(32, flug.dist * 0.18);
      if (flug.t >= 1) {
        const f = flug; flug = null;
        f.sp.mesh.count = f.sp.n;
        plane.visible = shadow.visible = false;
        f.fertig();
      }
    }
    /* Kamera folgt weich (mit dt, gleich schnell auf 60 und 120 Hz) */
    const k = 1 - Math.exp(-dt * (flug ? 6 : 2.6));
    cam.fx += (cam.tx - cam.fx) * k; cam.fz += (cam.tz - cam.fz) * k; cam.h += (cam.th - cam.h) * k;
    /* Welt-Kopien und Meer zur Kamera holen */
    const k0 = Math.round(cam.fx / MW);
    WORLDS.forEach((w, i) => { w.position.x = (k0 + i - 1) * MW; });
    sea.position.x = cam.fx; sea.position.z = cam.fz;
    dyn.forEach((d) => { d.obj.position.x = nah(d.bx); });   // Spuren liegen relativ zu ihrem Startpunkt
    /* Stecknadel der Stadt hüpft, Ring pulsiert */
    pins.forEach((p, i) => {
      p.ball.position.y = 1.4 + (p.gross ? Math.abs(Math.sin(t * 2.4)) * 0.35 : Math.sin(t * 1.5 + i) * 0.05);
      if (p.ring) { const s = 1 + 0.18 * Math.sin(t * 3); p.ring.scale.set(s, s, 1); }
    });
    if (hierLabel) hierLabel.position.y = 5.4 + Math.sin(t * 1.3) * 0.06;
    clouds.forEach((c) => {
      const u = c.userData;
      u.ox += u.v * dt;
      const wrap = (v, r) => ((v + r) % (2 * r) + 2 * r) % (2 * r) - r;
      c.position.x = cam.fx + wrap(u.ox - cam.fx * 0.15, 45);
      c.position.z = cam.fz + wrap(u.oz - cam.fz * 0.15, 40);
      /* über der Stadt keine Wolken – die Karte soll frei bleiben; beim Fliegen hoch oben alle */
      const d = Math.hypot(c.position.x - cam.fx, c.position.z - cam.fz);
      const ziel = cam.h > 30 ? 0.75 : Math.max(0, Math.min(1, (d - 9) / 8)) * 0.75;
      u.m.opacity += (ziel - u.m.opacity) * Math.min(1, dt * 3);
      c.visible = u.m.opacity > 0.02;
    });
    if (flug) quality.frame(dt);
  }

  function render() { placeCamera(); renderer.render(scene, camera); }

  function zeigeStadt(land, sofort = false) {
    if (hierPin) { hierPin.g.scale.setScalar(0.8); hierPin.gross = false; if (hierPin.ring) hierPin.ring.visible = false; }
    removeDyn(hierLabel);
    const da = pins.find((p) => p.land === land);
    if (da) { da.gross = true; da.g.scale.setScalar(1.15); if (da.ring) da.ring.visible = true; hierPin = da; } else hierPin = pin(land, { farbe: 0xffc83d, gross: true });
    hierLabel = makeLabel(`${land.stadt}\n${land.land}`, 0.95, { fs: 56 });
    hierLabel.position.z = wz(land.lat) + 0.2;
    addDyn(hierLabel, wx(land.lon));
    const bx = wx(land.lon);
    cam.tx = bx + MW * Math.round((cam.fx - bx) / MW); cam.tz = wz(land.lat); cam.th = NAH;
    if (sofort) { cam.fx = cam.tx; cam.fz = cam.tz; cam.h = NAH + 25; }
  }

  function fliege(von, nach, { falsch = false } = {}) {
    return new Promise((fertig) => {
      const ax0 = wx(von.lon), az = wz(von.lat);
      const ax = ax0 + MW * Math.round((cam.fx - ax0) / MW);
      let dx = wx(nach.lon) - ax0; dx -= MW * Math.round(dx / MW);   // kurzer Weg, auch über die Datumsgrenze
      const dz = wz(nach.lat) - az, dist = Math.hypot(dx, dz);
      removeDyn(hierLabel); hierLabel = null;
      const sp = spur(ax0, az, dx, dz, falsch ? 0xb0b8c4 : 0xff8a1f);
      flug = { ax, az, dx, dz, dist, t: 0, dauer: Math.min(5, 1.8 + dist / 45), sp, fertig: () => { zeigeStadt(nach); fertig(); } };
      plane.visible = shadow.visible = true;
    });
  }

  function neueRunde() {
    pins.splice(0).forEach((p) => scene.remove(p.g));
    spuren.splice(0).forEach((s) => scene.remove(s));
    if (hierLabel) scene.remove(hierLabel);
    dyn.length = 0; hierPin = null; hierLabel = null; flug = null; plane.visible = shadow.visible = false;
  }

  /* Startbild: hoch über Europa */
  cam.fx = cam.tx = wx(15); cam.fz = cam.tz = wz(30); cam.h = cam.th = 70;

  addEventListener('resize', resize);
  resize();

  return {
    update, render, resize, zeigeStadt, fliege, neueRunde,
    setInset(r, b) { inset = { r: Math.round(r), b: Math.round(b) }; applyOffset(); },
    uebersicht() { cam.th = 70; },
    get fliegt() { return !!flug; },
    get flugT() { return flug ? flug.t : 0; },
  };
}
