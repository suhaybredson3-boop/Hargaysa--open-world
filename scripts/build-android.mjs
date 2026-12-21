import { build } from 'esbuild';
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'android/app/src/main/assets/game');
await mkdir(assets, { recursive: true });

await build({
  entryPoints: [path.join(root, 'main.js')],
  outfile: path.join(assets, 'main.bundle.js'),
  bundle: true,
  minify: true,
  platform: 'browser',
  format: 'iife',
  target: ['es2020'],
  plugins: [{
    name: 'resolve-three-cdn-to-local-package',
    setup(buildApi) {
      buildApi.onResolve({ filter: /^https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/build\/three\.module\.js$/ }, () => ({
        path: path.join(root, 'node_modules/three/build/three.module.js')
      }));
    }
  }]
});

const html = await readFile(path.join(root, 'index.html'), 'utf8');
const offlineHtml = html.replace('<script type="module" src="main.js"></script>', '<script src="main.bundle.js"></script>');
await writeFile(path.join(assets, 'index.html'), offlineHtml);
await cp(path.join(root, 'home.html'), path.join(assets, 'home.html'));
await cp(path.join(root, 'style.css'), path.join(assets, 'style.css'));
await cp(path.join(root, 'assets'), path.join(assets, 'assets'), { recursive: true });
// The app opens home.html, which links to the sandbox: bundle it too.
await build({
  entryPoints: [path.join(root, 'sandbox.js')],
  outfile: path.join(assets, 'sandbox.bundle.js'),
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2020'],
  alias: { three: path.join(root, 'node_modules/three/build/three.module.js') }
});
const sandbox = await readFile(path.join(root, 'sandbox.html'), 'utf8');
const offlineSandbox = sandbox
  .replace(/<script type="importmap">.*?<\/script>/s, '')
  .replace('<script type="module" src="./sandbox.js"></script>', '<script src="sandbox.bundle.js"></script>');
await writeFile(path.join(assets, 'sandbox.html'), offlineSandbox);
console.log('Android offline game assets prepared.');
