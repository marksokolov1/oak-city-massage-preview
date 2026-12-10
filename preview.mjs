import { cp, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { pages, renderPage } from './pages.mjs';

const preview = new URL('preview/', import.meta.url);
await mkdir(preview, { recursive: true });
await cp(new URL('public/', import.meta.url), preview, { recursive: true });
await Promise.all(pages.map(page => writeFile(new URL(page.file, preview), renderPage(page, { preview: true }))));
console.log('Open ' + fileURLToPath(new URL('index.html', preview)));
