#!/usr/bin/env node
/**
 * GitHub Pages no permite enviar cabeceras HTTP propias, así que la política de
 * seguridad de contenido (CSP) se inserta como <meta> en las páginas de `dist/`.
 *
 * Solo se ejecuta en el despliegue de Pages (deploy.yml). No se aplica a
 * `index.html` del repositorio porque Tauri inyecta su propia CSP (con `ipc:`)
 * ni al HTML portable, que lleva el JavaScript en línea.
 */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const DIST = process.argv[2] ?? 'dist';
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' https://gcrownv-glitch.github.io",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');
const META = `<meta http-equiv="Content-Security-Policy" content="${CSP}" />`;

let count = 0;
for (const name of readdirSync(DIST)) {
  if (!name.endsWith('.html') || name.startsWith('BeamLabLEO-')) continue;
  const file = join(DIST, name);
  const html = readFileSync(file, 'utf8');
  if (html.includes('http-equiv="Content-Security-Policy"')) continue;
  const out = html.replace(/<meta charset="[^"]*"\s*\/?>/i, (m) => `${m}\n    ${META}`);
  if (out === html) throw new Error(`No se encontró <meta charset> en ${file}`);
  writeFileSync(file, out);
  count++;
  console.log(`CSP insertada en ${file}`);
}
if (count === 0) console.warn('No se insertó la CSP en ningún archivo.');
