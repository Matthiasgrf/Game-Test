/* Endlosflug – die Landschaft bleibt im Grafikspeicher. Nur ihre Farben,
   die Landmarken und das Wetter wechseln beim Übergang. */
export const welten = [
  { name: '🌸 Blütenfrühling', oben: 0x67bcff, unten: 0xffe1f3, boden: 0x66b448, krone: 0xff9fca, luft: 0xffc7ea },
  { name: '🌻 Sonnensommer', oben: 0x319cfa, unten: 0xfff5ba, boden: 0x95bd35, krone: 0x46aa33, luft: 0xffeb68 },
  { name: '🍂 Kürbisherbst', oben: 0x9364d2, unten: 0xffbb73, boden: 0xc98a39, krone: 0xf5561c, luft: 0xff9d24 },
  { name: '❄️ Schneewinter', oben: 0x6291ea, unten: 0xe7faff, boden: 0x9ebee1, krone: 0x95c6f5, luft: 0xffffff },
  { name: '🌙 Zauberwald', oben: 0x130e43, unten: 0x7141b0, boden: 0x244373, krone: 0x4467ad, luft: 0x76ffff },
];

export function reiseSzene(scene, himmel, landschaft, baeume, verschmelzen, matrix) {
  const basis = landschaft.map(g => g.attributes.color.array.slice());
  const deko = new Map();
  function marken(n) {
    // Ein gemeinsames Netz für alle neun Baumgruppen.
    const teile = [];
    for (const baum of baeume) {
      const x = baum.x + 2.4, z = baum.z;
      const oval = (dx, y, dz, w, h, tiefe, color) => teile.push({
        geo: new THREE.SphereGeometry(1, 10, 7), matrix: matrix(x + dx, y, z + dz, w, h, tiefe), color,
      });
      if (n < 2) {
        const h = n === 0 ? 1.5 : 2.6;
        oval(0, h/2, 0, .08, h/2, .08, 0x27753d);
        oval(-.26, h*.35, 0, .35, .13, .16, 0x42a549);
        for (let k = 0; k < 10; k++) {
          const a = k * Math.PI / 5;
          oval(.56*Math.cos(a), h+.56*Math.sin(a), 0, .24, .24, .12, n ? 0xffc512 : 0xffedf9);
        }
        oval(0, h, 0, .43, .43, .25, n ? 0x713412 : 0xffbf22);
      } else if (n === 2) {
        for (let k = 0; k < 9; k++) {
          const a = k * 2 * Math.PI / 9;
          oval(.48*Math.cos(a), .61, .48*Math.sin(a), .42, .62, .42, k%2 ? 0xff6412 : 0xff8920);
        }
        oval(0, 1.24, 0, .13, .28, .13, 0x38642d);
      } else if (n === 3) {
        oval(0, .68, 0, .8, .8, .8, 0xffffff);
        oval(0, 1.8, 0, .55, .55, .55, 0xffffff);
        oval(0, 1.36, 0, .62, .14, .62, 0xe92356);
        for (const i of [-1, 1]) oval(i*.19, 1.91, .49, .07, .08, .07, 0x20324c);
        oval(0, 1.76, .64, .1, .1, .26, 0xff6911);
        oval(0, 2.25, 0, .72, .07, .72, 0x24234a);
        oval(0, 2.47, 0, .43, .32, .43, 0x24234a);
      } else {
        oval(0, .9, 0, .36, 1, .36, 0xffdfef);
        oval(0, 1.65, 0, 1.25, .65, 1.25, 0xb73aff);
        for (let k = 0; k < 8; k++) {
          const a = k * Math.PI / 4;
          oval(.94*Math.cos(a), 2.04, .94*Math.sin(a), .17, .12, .17, 0x83ffff);
        }
      }
    }
    const mesh = new THREE.Mesh(verschmelzen(teile), new THREE.MeshLambertMaterial({
      vertexColors: true, emissive: n === 4 ? 0x32134a : 0,
    }));
    scene.add(mesh);
    return mesh;
  }

  const partikel = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1),
    new THREE.MeshBasicMaterial(), 180);
  partikel.visible = false;
  partikel.frustumCulled = false;
  scene.add(partikel);
  const punkt = new THREE.Object3D();
  let nr = 0;
  function wechseln(index) {
    nr = index;
    const w = welten[nr];
    himmel.oben.value.setHex(w.oben);
    himmel.unten.value.setHex(w.unten);
    scene.fog.color.setHex(w.unten);
    const gras = new THREE.Color(w.boden), laub = new THREE.Color(w.krone);
    landschaft.forEach((g, i) => {
      const attr = g.attributes.color, rgb = basis[i], pos = g.attributes.position;
      for (let j = 0; j < attr.count; j++) {
        const r = rgb[3*j], gr = rgb[3*j+1], b = rgb[3*j+2];
        if (i && (gr <= r || gr <= b)) continue;
        // Auf der Wiese sind hohe grüne Flächen Baumkronen. Am Rand
        // unterscheiden sich die dunkleren Kronen von den hellen Hügeln.
        const krone = i === 1 ? r < .34 : i === 2 && pos.getY(j) > 1;
        const farbe = krone ? laub : gras;
        const licht = Math.min(1.12, gr / .75);
        attr.setXYZ(j, farbe.r * licht, farbe.g * licht, farbe.b * licht);
      }
      attr.needsUpdate = true;
    });
    if (!deko.has(nr)) deko.set(nr, marken(nr));
    deko.forEach((mesh, i) => { mesh.visible = i === nr; });
    partikel.material.color.setHex(w.luft);
    partikel.visible = true;
  }
  function wetter(t, f) {
    const funkeln = nr === 1 || nr === 4;
    for (let i = 0; i < partikel.count; i++) {
      const a = i * 7.79 + t, s = funkeln ? .04 + .03*Math.sin(a*2) : nr === 3 ? .06 : .105;
      const x = i * 13.79 + Math.sin(a)*.7, z = i * 23.31;
      const y = funkeln ? 1.6 + Math.sin(a)*.6 + i%5 : 12 - (i * 3.73 + t * (nr === 3 ? 1.7 : 1)) % 12;
      punkt.position.set(x - 44*Math.round((x-f.x)/44), y, z - 44*Math.round((z-f.z)/44));
      punkt.rotation.set(a, a*.7, i);
      punkt.scale.set(s, s, funkeln || nr === 3 ? s : s*.25);
      punkt.updateMatrix();
      partikel.setMatrixAt(i, punkt.matrix);
    }
    partikel.instanceMatrix.needsUpdate = true;
  }
  return { wechseln, wetter };
}
