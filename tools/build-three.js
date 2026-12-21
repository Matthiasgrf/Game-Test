import { build } from 'vite';
import { copyFileSync } from 'node:fs';
import { REVISION } from 'three';

const outDir = 'public/games/shared/vendor';
await build({
  configFile: false, publicDir: false,
  build: {
    outDir, emptyOutDir: false, target: 'es2020', minify: true,
    lib: { entry: 'tools/three-global.js', formats: ['iife'], name: 'THREE', fileName: () => `three-r${REVISION}.min.js` },
  },
});
copyFileSync('node_modules/three/LICENSE', outDir + '/three-LICENSE.txt');
