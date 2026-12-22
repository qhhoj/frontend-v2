// Fails `npm run lint` when a source comment or the readme cites a planning code such as P-04 or
// E4, which a reader cannot look up.
// Fix: state the reason instead.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const srcDir = new URL('../src/', import.meta.url).pathname;
const readme = new URL('../README.md', import.meta.url).pathname;
const PLAN_CODE =
  /\b(?:[PQ]-\d{2}|Cells [A-Z]|E4|B\d{1,2}|M\d[A-Z]|[MN]\d\/[MN]\d|[Pp]lan (?:\d+f-\d|F\d|VNOI F\d))\b/;
const isSource = (name) => /\.(?:ts|vue|css)$/.test(name);

const sourceFiles = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === 'generated' ? [] : sourceFiles(path);
    return isSource(entry.name) ? [path] : [];
  });

const offences = [...sourceFiles(srcDir), readme].flatMap((path) =>
  readFileSync(path, 'utf8')
    .split('\n')
    .flatMap((line, index) =>
      PLAN_CODE.test(line)
        ? [`${relative(srcDir, path).replace(/^\.\.\//, '')}:${index + 1}: ${line.trim()}`]
        : [],
    ),
);

if (offences.length) {
  console.error(`Plan codes in source (state the reason instead):\n${offences.join('\n')}`);
  process.exit(1);
}
