/* Bausteine für die Karten der Flugspiele (flug.js). THREE kommt als globales Skript aus
   ../shared/vendor/three-r188.min.js.

   ctx (von flug.js an buildMap übergeben): { scene, renderer, uniforms, FOG, SEA, SHALLOW, isMobile, MW, MH, wx, wz }

   landKarte(ctx, { colTex, maskTex, linien, r1, r2 })   Kartenfläche MW×MH mit Küste, Schaum und Meer drumherum
   canvasTex(canvas)                                      Textur ohne Mipmaps aus einem Canvas
   berge(ziel, ranges, { wx, wz, KX, KY, … })            Bergketten als InstancedMesh (wenige Draw-Calls)
   makeLabel(text, size, { fs, color })                   Beschriftung als Sprite, auch mehrzeilig (\n) */

const T = () => window.THREE;

export function canvasTex(cv) {
  const t = new (T().CanvasTexture)(cv);
  t.minFilter = T().LinearFilter; t.magFilter = T().LinearFilter; t.generateMipmaps = false;
  return t;
}

const VS = 'varying vec2 vUv;varying vec3 vWorld;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.0);vWorld=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';

/* Karte als Fläche: colTex = Farben der Länder (bei linien: true steht im Alpha-Kanal der Abstand zur Grenze),
   maskTex = Land weiß, Meer schwarz. r1/r2 = Abstand der Proben für das helle Küstenwasser. */
export function landKarte(ctx, { colTex, maskTex, linien = false, r1 = 0.006, r2 = 0.014 }) {
  const THREE = T();
  const { MW, MH } = ctx;
  const fs = [
    'varying vec2 vUv;varying vec3 vWorld;',
    'uniform sampler2D uCol;uniform sampler2D uMask;uniform float uTime;',
    'uniform vec3 uSea;uniform vec3 uShallow;uniform vec3 uFog;',
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1.0,0.0)),f.x),mix(h(i+vec2(0.0,1.0)),h(i+vec2(1.0,1.0)),f.x),f.y);}',
    'void main(){',
    ' vec4 t=texture2D(uCol,vUv);',
    ' float m=texture2D(uMask,vUv).r;',
    ' float land=smoothstep(0.42,0.58,m);',
    linien
      ? ' float line=1.0-smoothstep(0.015,0.055,t.a*0.25);vec3 lc=mix(t.rgb,vec3(1.0,0.98,0.88),line*0.9);'
      : ' vec3 lc=t.rgb;',
    ' lc*=0.94+0.12*vn(vWorld.xz*0.9);',
    ` float sh=0.0;float r1=${r1.toFixed(4)};float r2=${r2.toFixed(4)};`,
    ' sh+=texture2D(uMask,vUv+vec2(r1,0.0)).r+texture2D(uMask,vUv+vec2(-r1,0.0)).r+texture2D(uMask,vUv+vec2(0.0,r1)).r+texture2D(uMask,vUv+vec2(0.0,-r1)).r;',
    ' sh+=texture2D(uMask,vUv+vec2(r2,0.0)).r+texture2D(uMask,vUv+vec2(-r2,0.0)).r+texture2D(uMask,vUv+vec2(0.0,r2)).r+texture2D(uMask,vUv+vec2(0.0,-r2)).r;',
    ' sh/=8.0;',
    ' vec3 sea=mix(uSea,uShallow,smoothstep(0.0,0.6,sh)*0.85);',
    ' sea+=0.025*sin(vWorld.x*1.9+uTime*1.3)*sin(vWorld.z*1.5+uTime*1.0);',
    ' float foam=smoothstep(0.55,0.95,sh)*(1.0-land)*(0.6+0.4*sin(uTime*2.0+vWorld.x*2.0+vWorld.z*2.0));',
    ' sea=mix(sea,vec3(1.0),foam*0.35);',
    ' vec3 col=mix(sea,lc,land);',
    ` vec2 e=min(vUv,1.0-vUv)*vec2(${MW.toFixed(3)},${MH.toFixed(3)});`,
    ' float ef=smoothstep(0.0,3.2,min(e.x,e.y));',
    ' col=mix(uSea,col,ef);',
    ' float d=distance(cameraPosition,vWorld);',
    ' col=mix(col,uFog,smoothstep(25.0,60.0,d));',
    ' gl_FragColor=vec4(col,1.0);',
    '}'].join('\n');
  const mat = new THREE.ShaderMaterial({
    vertexShader: VS, fragmentShader: fs,
    uniforms: { uCol: { value: colTex }, uMask: { value: maskTex }, uTime: ctx.uniforms.uTime, uSea: { value: ctx.SEA }, uShallow: { value: ctx.SHALLOW }, uFog: { value: ctx.FOG } },
  });
  const map = new THREE.Mesh(new THREE.PlaneGeometry(MW, MH), mat);
  map.rotation.x = -Math.PI / 2; ctx.scene.add(map);

  const seaMat = new THREE.ShaderMaterial({
    vertexShader: VS,
    fragmentShader: 'varying vec2 vUv;varying vec3 vWorld;uniform vec3 uSea;uniform vec3 uFog;void main(){float d=distance(cameraPosition,vWorld);gl_FragColor=vec4(mix(uSea,uFog,smoothstep(25.0,60.0,d)),1.0);}',
    uniforms: { uSea: { value: ctx.SEA }, uFog: { value: ctx.FOG } },
  });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), seaMat);
  sea.rotation.x = -Math.PI / 2; sea.position.y = -0.04; ctx.scene.add(sea);
  return map;
}

/* Bergketten: ranges = [{ pts: [lon,lat, lon,lat, …], step, h, gruen? }]. Grüne Hügel ohne Schnee.
   jitter = Zufall in lon/lat, size = [kleinste Breite, Spanne], rnd = Zufallszahlen (für feste Berge). */
export function berge(ziel, ranges, { wx, wz, KX, KY, jitter = [0.7, 0.5], size = [0.7, 0.7], rnd = Math.random }) {
  const THREE = T();
  const fels = [], gruen = [];
  ranges.forEach(({ pts, step, h: hmax, gruen: isGreen }) => {
    for (let i = 0; i < pts.length - 2; i += 2) {
      const x0 = pts[i], y0 = pts[i + 1], x1 = pts[i + 2], y1 = pts[i + 3];
      const len = Math.hypot((x1 - x0) * KX, (y1 - y0) * KY), n = Math.max(1, Math.round(len / step));
      for (let k = 0; k <= n; k++) {
        const f = k / n;
        (isGreen ? gruen : fels).push({
          x: wx(x0 + (x1 - x0) * f + (rnd() - 0.5) * jitter[0]), z: wz(y0 + (y1 - y0) * f + (rnd() - 0.5) * jitter[1]),
          h: hmax * (0.55 + rnd() * 0.45), s: size[0] + rnd() * size[1], r: rnd() * 6,
        });
      }
    }
  });
  const cone = new THREE.ConeGeometry(0.6, 1, 5);
  const dm = new THREE.Object3D();
  const inst = (list, geo, mat, place) => {
    if (!list.length) return;
    const m = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach((b, i) => { place(b); dm.rotation.set(0, b.r, 0); dm.updateMatrix(); m.setMatrixAt(i, dm.matrix); });
    m.frustumCulled = false;
    ziel.add(m);
  };
  const flat = (c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  inst(fels, cone, flat(0x8f8776), (b) => { dm.position.set(b.x, b.h / 2, b.z); dm.scale.set(b.s, b.h, b.s); });
  inst(gruen, cone, flat(0x6f9a55), (b) => { dm.position.set(b.x, b.h / 2, b.z); dm.scale.set(b.s, b.h, b.s); });
  inst(fels.filter((b) => b.h > 0.95), new THREE.ConeGeometry(0.28, 0.4, 5), flat(0xffffff),
    (b) => { dm.position.set(b.x, b.h * 0.8, b.z); dm.scale.set(b.s, b.h * 0.9, b.s); });
}

/* Beschriftung als Sprite. size = Höhe einer Zeile in Karteneinheiten. */
export function makeLabel(text, size, { fs = 64, color = '#16324f' } = {}) {
  const THREE = T();
  const lines = String(text).split('\n');
  const cv = document.createElement('canvas'), ctx = cv.getContext('2d');
  const font = `bold ${fs}px "Trebuchet MS","Segoe UI",sans-serif`;
  ctx.font = font;
  const padX = Math.round(fs * 0.625), padY = Math.round(fs * 0.375), lh = fs + 6;
  const w = Math.ceil(Math.max(...lines.map((l) => ctx.measureText(l).width))) + padX, h = lh * lines.length + padY;
  cv.width = w; cv.height = h;
  ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = Math.round(fs * 0.22); ctx.strokeStyle = 'rgba(255,255,255,.95)';
  lines.forEach((l, i) => ctx.strokeText(l, w / 2, padY / 2 + lh * (i + 0.5) + 3));
  ctx.fillStyle = color;
  lines.forEach((l, i) => ctx.fillText(l, w / 2, padY / 2 + lh * (i + 0.5) + 3));
  const tex = new THREE.CanvasTexture(cv); tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false }));
  const hh = 1.15 * size * h / (lh + padY);
  sp.scale.set(hh * w / h, hh, 1);
  return sp;
}
