import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { build, context } from 'esbuild';

const base = 'b9b6302a1b00e739e18c799cd1e74a62cd2a7ea7';
const picker = '94579be9ac13eeeaa3fdf624d48009939f5c3f6a';
const overlay = '0471dadf1eee26d534476ab8bd604680f5f98c71';
const repo = 'microsoft/fluentui';

async function get(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}: ${url}`);
  return res;
}

// Fetch only library sources at immutable commits; never install or run the PR's scripts.
async function library(pkg, sha) {
  const dir = path.resolve('.fluent', sha, pkg);
  const entry = path.join(dir, 'index.ts');
  if (existsSync(path.join(dir, '.complete'))) return entry;
  const src = `packages/react-components/${pkg}/library/src`;
  const tree = await (await get(`https://api.github.com/repos/${repo}/git/trees/${sha}:${src}?recursive=1`)).json();
  if (tree.truncated) throw new Error(`Incomplete source tree for ${pkg} at ${sha}`);
  const files = tree.tree.filter(f =>
    f.type === 'blob' && /\.tsx?$/.test(f.path) && !/\.(test|spec|cy)\.|(^|\/)(__[^/]+__|testing)\//.test(f.path)
  );
  if (!files.some(f => f.path === 'index.ts')) throw new Error(`Missing entry for ${pkg}`);
  for (let i = 0; i < files.length; i += 12) {
    await Promise.all(files.slice(i, i + 12).map(async f => {
      const file = path.resolve(dir, f.path);
      if (!file.startsWith(dir + path.sep)) throw new Error(`Unexpected source path: ${f.path}`);
      const data = Buffer.from(await (await get(`https://raw.githubusercontent.com/${repo}/${sha}/${src}/${f.path}`)).arrayBuffer());
      const digest = createHash('sha1').update(`blob ${data.length}\0`).update(data).digest('hex');
      if (digest !== f.sha) throw new Error(`Git blob mismatch: ${f.path}`);
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, data);
    }));
  }
  await writeFile(path.join(dir, '.complete'), sha);
  return entry;
}

await mkdir('dist', { recursive: true });
await copyFile('index.html', 'dist/index.html');
const packages = ['react-combobox', 'react-popover', 'react-teaching-popover'];
const baseline = Object.fromEntries(await Promise.all(packages.map(async p => [`@fluentui/${p}`, await library(p, base)])));
for (const [name, overrides] of [
  ['base', {}],
  ['picker', { '@fluentui/react-combobox': await library('react-combobox', picker) }],
  ['overlay', {
    '@fluentui/react-popover': await library('react-popover', overlay),
    '@fluentui/react-teaching-popover': await library('react-teaching-popover', overlay),
  }],
]) {
  await build({
    entryPoints: ['main.tsx'], bundle: true, jsx: 'automatic', platform: 'browser',
    alias: { ...baseline, ...overrides }, define: { 'process.env.NODE_ENV': '"development"' },
    outfile: `dist/${name}.js`, minify: true, legalComments: 'linked',
  });
}
if (process.argv.includes('--serve')) {
  const server = await context({});
  const { port } = await server.serve({ servedir: 'dist', host: '127.0.0.1', port: Number(process.env.PORT ?? 4173) });
  console.log(`Open http://127.0.0.1:${port}`);
}
