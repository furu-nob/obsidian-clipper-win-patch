import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, cpSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { testNames } from './test.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const revision = '048e5ba7d392b580818da71da97f0eb82d1e9207';
const work = join(root, 'work');
mkdirSync(work, {recursive: true});
const cwd = mkdtempSync(join(work, 'build-'));
function run(cmd, ...args) {
  execFileSync(cmd, args, {cwd, stdio: 'inherit', shell: cmd === 'npm' && process.platform === 'win32'});
}
try {
  run('git', 'init', '-q');
  run('git', 'fetch', '--depth=1', 'https://github.com/obsidianmd/obsidian-clipper.git', revision);
  run('git', 'checkout', '--detach', revision);
  run('git', 'apply', join(root, 'windows.patch'));
  run('npm', 'ci', '--ignore-scripts', '--no-audit', '--no-fund');
  const require = createRequire(join(cwd, 'package.json'));
  const ts = require('typescript');
  const source = readFileSync(join(cwd, 'src/utils/string-utils.ts'), 'utf8');
  const exports = {};
  new Function('exports', ts.transpile(source, {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022}))(exports);
  testNames(exports.sanitizeFileName);
  run('npm', 'run', 'build:chrome');
  const dest = join(work, 'chrome');
  cpSync(join(cwd, 'dist'), dest, {recursive: true});
  console.log('Chrome で読み込むフォルダ:', dest);
} finally {
  rmSync(cwd, {recursive: true, force: true});
}
