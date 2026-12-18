import {build} from 'esbuild';
import {readFileSync} from 'node:fs';

const license = readFileSync('node_modules/three/LICENSE', 'utf8');
await build({
  entryPoints: ['robots.js'],
  bundle: true,
  minify: true,
  target: 'es2020',
  banner: {js: '/* Built from graphics/robots.js.\n' + license + '*/'},
  outfile: process.argv[2] || '../site/robots.js'
});
