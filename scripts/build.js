// Puts everything in src/ into a single index.html.
import { readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';

const root = new URL('..', import.meta.url);
const read = (path, how = 'utf8') => readFile(new URL(path, root), how);
const js = await build({
  entryPoints: [new URL('src/js/main.js', root).pathname],
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'es2022',
  charset: 'utf8',
  write: false,
});
const font = `@font-face{font-family:Archivo;src:url(data:font/woff2;base64,${await read('src/fonts/archivo.woff2', 'base64')}) format("woff2");font-weight:100 900}`;
const css = await build({ stdin: { contents: await read('src/styles/main.css'), loader: 'css' }, minify: true, write: false });
const page = (await read('src/index.html'))
  .replace('/*STYLES*/', () => font + css.outputFiles[0].text.trim())
  .replace('/*SCRIPT*/', () => js.outputFiles[0].text.trim().replace(/<\/script/gi, '<\\/script'));
await writeFile(new URL('index.html', root), page);
console.log(`index.html, ${(Buffer.byteLength(page) / 1024).toFixed(0)} KB`);
