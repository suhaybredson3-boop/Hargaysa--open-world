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
        path: 'three',
        namespace: 'npm-three'
      }));
      buildApi.onResolve({ filter: /.*/, namespace: 'npm-three' }, () => ({ path: 'three' }));
      buildApi.onLoad({ filter: /.*/, namespace: 'npm-three' }, async () => ({
        contents: "export * from 'three';",
        loader: 'js',
        resolveDir: root
      }));
    }
  }]
});

const html = await readFile(path.join(root, 'index.html'), 'utf8');
const offlineHtml = html.replace('<script type="module" src="main.js"></script>', '<script src="main.bundle.js"></script>');
await writeFile(path.join(assets, 'index.html'), offlineHtml);
await cp(path.join(root, 'style.css'), path.join(assets, 'style.css'));
await cp(path.join(root, 'assets'), path.join(assets, 'assets'), { recursive: true });
console.log('Android offline game assets prepared.');
