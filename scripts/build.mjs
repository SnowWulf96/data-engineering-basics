import { mkdir, copyFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export const assets = ['index.html', 'styles.css', 'app.js', 'course.js', 'curriculum.js', 'progress.js', 'runner.js', 'python-worker.js', 'favicon.svg'];
const root = fileURLToPath(new URL('../', import.meta.url));
await rm(new URL('../dist/', import.meta.url), { recursive: true, force: true });
await mkdir(new URL('../dist/', import.meta.url), { recursive: true });
await Promise.all(assets.map(file => copyFile(`${root}${file}`, `${root}dist/${file}`)));
console.log(`Built ${assets.length} static assets in dist/.`);
