import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classify, tokenize } from '../hooks/blast-radius.mjs';

test('keeps quoted and escaped fragments in the same shell word', () => {
  assert.deepEqual(tokenize('rm -rf ~/Desktop/"dummy folder"'), ['rm', '-rf', '~/Desktop/dummy folder']);
  assert.deepEqual(tokenize("rm -rf \"a b\" 'c d' e\\ f"), ['rm', '-rf', 'a b', 'c d', 'e f']);
  assert.deepEqual(tokenize('git commit -m "x \\\"y\\\""'), ['git', 'commit', '-m', 'x "y"']);
  assert.deepEqual(tokenize('echo ""'), ['echo', '']);
  assert.deepEqual(tokenize("echo a'b c'd"), ['echo', 'ab cd']);
});

test('classifies a quoted path as one removal target', () => {
  const result = classify('rm -rf ~/Desktop/"dummy folder"');
  assert.equal(result.kind, 'rm');
  assert.deepEqual(result.targets, ['~/Desktop/dummy folder']);
});
