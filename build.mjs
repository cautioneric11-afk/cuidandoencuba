// Build: copies the static site into dist/ and renders the PNG images from SVG.
import { Resvg } from '@resvg/resvg-js';
import { cpSync, mkdirSync, rmSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const fontDir = join(dirname(require.resolve('dejavu-fonts-ttf/package.json')), 'ttf');
const fontFiles = ['DejaVuSerif-Bold.ttf', 'DejaVuSans.ttf', 'DejaVuSans-Bold.ttf'].map((f) => join(fontDir, f));

const OUT = 'dist';
const SKIP = new Set(['dist', 'node_modules', 'build.mjs', 'package.json', 'package-lock.json', 'vercel.json', '.vercel']);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);
for (const f of readdirSync('.')) {
  if (!SKIP.has(f)) cpSync(f, join(OUT, f), { recursive: true });
}

const HEART = 'M32 50s-15-9.2-15-20.2C17 23.3 21.6 19 27 19c2.4 0 3.9 1 5 2.4 1.1-1.4 2.6-2.4 5-2.4 5.4 0 10 4.3 10 10.8C47 40.8 32 50 32 50z';

const icon = (rx) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<rect width="64" height="64" rx="${rx}" fill="#c2603a"/>
<g transform="translate(32 34) scale(1.15) translate(-32 -34)"><path d="${HEART}" fill="#fbf6ee"/></g></svg>`;

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><radialGradient id="g" cx="1050" cy="0" r="700" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="#f4d9c6"/><stop offset="1" stop-color="#f4d9c6" stop-opacity="0"/></radialGradient></defs>
<rect width="1200" height="630" fill="#fbf6ee"/><rect width="1200" height="630" fill="url(#g)"/>
<rect y="616" width="1200" height="14" fill="#c2603a"/>
<rect x="80" y="80" width="84" height="84" rx="18" fill="#c2603a"/>
<g transform="translate(122 124) scale(1.5) translate(-32 -34)"><path d="${HEART}" fill="#fbf6ee"/></g>
<text x="186" y="137" font-family="DejaVu Serif" font-weight="bold" font-size="44"><tspan fill="#1d2a33">Cuidando </tspan><tspan fill="#c2603a">en Cuba</tspan></text>
<text font-family="DejaVu Serif" font-weight="bold" font-size="64" fill="#1d2a33"><tspan x="80" y="300">Cuidado de ancianos para</tspan><tspan x="80" y="382">tus padres en Cuba.</tspan></text>
<text x="80" y="470" font-family="DejaVu Sans" font-size="30" fill="#4a5963">Cuidadoras, comida y compañía, con fotos y reporte cada semana.</text>
<text x="80" y="560" font-family="DejaVu Sans" font-weight="bold" font-size="28" fill="#c2603a">cuidandoencuba.com</text>
</svg>`;

const render = (svg, file, width) => {
  const r = new Resvg(svg, {
    fitTo: width ? { mode: 'width', value: width } : { mode: 'original' },
    font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'DejaVu Sans' },
  });
  writeFileSync(join(OUT, file), r.render().asPng());
  console.log('rendered', file);
};

render(og, 'og.png');
render(icon(14), 'logo.png', 512);
render(icon(14), 'icon-192.png', 192);
render(icon(0), 'apple-touch-icon.png', 180);
console.log('build done');
