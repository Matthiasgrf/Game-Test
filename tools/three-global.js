// Klassisches Skript für die HTML-Spiele. Neu erzeugen mit npm run build:three.
import * as THREE from 'three';
export * from 'three';

// Die Spiele definieren Farben und Texturen im selben Farbraum wie die Ausgabe.
THREE.ColorManagement.enabled = false;
export class WebGLRenderer extends THREE.WebGLRenderer {
  constructor(options) {
    super(options);
    this.outputColorSpace = THREE.LinearSRGBColorSpace;
  }
}

// Seit r155 sind die Lichtstärken physikalisch normiert. Die bisherigen Werte
// der Spiele entsprechen bei diesen drei Lichttypen dem Faktor π.
export class AmbientLight extends THREE.AmbientLight {
  constructor(color, intensity = 1) { super(color, intensity * Math.PI); }
}
export class HemisphereLight extends THREE.HemisphereLight {
  constructor(sky, ground, intensity = 1) { super(sky, ground, intensity * Math.PI); }
}
export class DirectionalLight extends THREE.DirectionalLight {
  constructor(color, intensity = 1) { super(color, intensity * Math.PI); }
}
