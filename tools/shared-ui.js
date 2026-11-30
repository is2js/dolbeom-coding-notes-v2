// Compare/update the reader code vendored from the first volume. Edition-specific
// templates, course data and artwork stay in this repository.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = resolve(root, process.env.DOLBEOM_UI_SOURCE || '../dolbeom-coding-notes');
const lockFile = resolve(root, 'tools/shared-ui.json');
const lock = JSON.parse(readFileSync(lockFile, 'utf8'));
const git = (...args) => execFileSync('git', ['-C', source, ...args], {encoding: 'utf8'});
const normalize = text => text.replaceAll('\r\n', '\n');
const upstream = (revision, file) => normalize(git('show', revision + ':' + file));
const update = process.argv[2] === '--update';
const target = update ? git('rev-parse', '--verify', 'HEAD^{commit}').trim() : lock.revision;
const pending = [];
const conflicts = [];
for (const file of lock.files) {
  const current = normalize(readFileSync(resolve(root, file), 'utf8'));
  const expected = upstream(target, file);
  if (current === expected) continue;
  if (!update || current !== upstream(lock.revision, file)) conflicts.push(file);
  else pending.push({file, expected});
}
if (conflicts.length) {
  throw new Error('1편 기준과 다른 공통 파일을 확인해 주세요.\n' + conflicts.join('\n'));
}
if (update && target !== lock.revision) {
  const changed = git('diff', '--name-only', lock.revision, target, '--', 'index.html', 'src/')
    .trim().split('\n').filter(file => file && !lock.files.includes(file));
  for (const {file, expected} of pending) writeFileSync(resolve(root, file), expected);
  lock.revision = target;
  writeFileSync(lockFile, JSON.stringify(lock, null, 2) + '\n');
  if (changed.length) console.log('2편 콘텐츠에 맞게 쓰는 파일에서 검토할 1편 변경\n' + changed.join('\n'));
}
console.log('공통 UI ' + lock.files.length + '개 일치 · 1편 ' + target.slice(0, 10));
