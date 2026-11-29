import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';

import { phaseLabels, tracks } from '../src/data/tracks.ts';
import { brand } from '../src/theme/colors.ts';

const source = new URL('../demo-web/', import.meta.url);
const output = new URL('../web-build/demo/', import.meta.url);
const assets = new URL('../assets/images/workers/', import.meta.url);
const sourceFiles = ['index.html', 'styles.css', 'roadmap.js', 'roadmap-catalog.js', 'resume.js', 'app.js'];
const pdfAssets = ['pdf-library.js', 'pdf-library-LICENSE.txt'];
const brandAssets = ['logo-full.png', 'logo-mark.png', 'favicon-workers.png'];

await mkdir(output, { recursive: true });
for (const file of sourceFiles) {
  await copyFile(new URL(file, source), new URL(file, output));
}
for (const file of brandAssets) {
  await copyFile(new URL(file, assets), new URL(file, output));
}

await copyFile(new URL('../node_modules/jspdf/dist/jspdf.umd.min.js', import.meta.url), new URL(pdfAssets[0], output));
await copyFile(new URL('../node_modules/jspdf/LICENSE', import.meta.url), new URL(pdfAssets[1], output));

const catalog = JSON.stringify({ phaseLabels, tracks });
await writeFile(new URL('catalog.js', output), 'export default ' + catalog + ';\n');
const palette = Object.entries(brand).map(([key, color]) => '  --' + key + ': ' + color + ';').join('\n');
await writeFile(new URL('brand.css', output), ':root {\n' + palette + '\n}\n');
console.log('Demonstração estática gerada em web-build/demo.');

if (process.argv.includes('--serve')) {
  const { createServer } = await import('node:http');
  const files = new Set([...sourceFiles, ...brandAssets, ...pdfAssets, 'catalog.js', 'brand.css']);
  const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', txt: 'text/plain' };
  const port = Number(process.env.WORKERS_DEMO_PORT ?? 8080);
  const server = createServer(async (request, response) => {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    const file = pathname === '/' ? 'index.html' : pathname.slice(1);
    if (!files.has(file)) {
      response.writeHead(404).end();
      return;
    }

    try {
      const body = await readFile(new URL(file, output));
      const type = types[file.split('.').pop()];
      response.writeHead(200, { 'Content-Type': type + (type.startsWith('text/') ? '; charset=utf-8' : '') });
      response.end(request.method === 'HEAD' ? undefined : body);
    } catch {
      response.writeHead(500).end();
    }
  });
  server.listen(port, '127.0.0.1', () => {
    console.log('Prévia local: http://127.0.0.1:' + server.address().port);
  });
}
