import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cliErrorLine } from '../src/cli/friendlyExit.mjs';

test('a network failure reads as one plain line', () => {
  assert.match(cliErrorLine(new TypeError('fetch failed')), /could not reach the network/);
  const refused = Object.assign(new Error('connect ECONNREFUSED 127.0.0.1:443'), { code: 'ECONNREFUSED' });
  assert.match(cliErrorLine(refused), /could not reach the network/);
});

test('a missing file names the file', () => {
  const e = Object.assign(new Error("ENOENT: no such file or directory, open 'spool/demo/script.json'"), { code: 'ENOENT', path: 'spool/demo/script.json' });
  assert.equal(cliErrorLine(e), 'spool could not find a file it needs: spool/demo/script.json. Check the path and try again.');
});

test('any other error keeps its first line, with no stack', () => {
  assert.equal(cliErrorLine(new Error('no published.json in spool/demo\n    at x (y.mjs:1:1)')), 'spool: no published.json in spool/demo');
  assert.match(cliErrorLine(undefined), /SPOOL_DEBUG=1/);
});

test('the CLI prints no stack trace for a thrown error', () => {
  const r = spawnSync(process.execPath, ['bin/spool.mjs', 'open', '/nonexistent-spool-dir-for-test'], { encoding: 'utf8', env: { ...process.env, SPOOL_DEBUG: '' } });
  assert.doesNotMatch(r.stderr, /^\s+at .+:\d+:\d+\)?$/m, r.stderr);
});
