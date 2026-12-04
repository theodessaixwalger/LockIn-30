import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseMinutes, validateTask, type TaskInput } from './taskService';

const today = '2026-12-04';
const input: TaskInput = { title: 'Réviser marketing', description: '', category: 'studies', estimatedDuration: 30, date: today };
const ok = { today, otherTasksOnDate: 0 };

test('une priorité complète est valide', () => {
  assert.deepEqual(validateTask(input, ok), {});
  assert.deepEqual(validateTask({ ...input, date: '2026-12-10' }, ok), {});
});

test('titre obligatoire et limité', () => {
  assert.ok(validateTask({ ...input, title: '   ' }, ok).title);
  assert.ok(validateTask({ ...input, title: 'x'.repeat(81) }, ok).title);
  assert.equal(validateTask({ ...input, title: 'x'.repeat(80) }, ok).title, undefined);
});

test('durée entière entre 1 et 600 minutes', () => {
  for (const minutes of [0, 601, Number.NaN, 1.5]) assert.ok(validateTask({ ...input, estimatedDuration: minutes }, ok).estimatedDuration);
  assert.equal(validateTask({ ...input, estimatedDuration: 600 }, ok).estimatedDuration, undefined);
});

test('trois priorités par jour au maximum', () => {
  assert.equal(validateTask(input, { today, otherTasksOnDate: 2 }).date, undefined);
  assert.ok(validateTask(input, { today, otherTasksOnDate: 3 }).date);
});

test('pas de nouvelle priorité dans le passé, mais une priorité passée reste modifiable', () => {
  const past = { ...input, date: '2026-12-01' };
  assert.ok(validateTask(past, ok).date);
  assert.equal(validateTask(past, { ...ok, originalDate: '2026-12-01' }).date, undefined);
});

test('minutes saisies au clavier', () => {
  assert.equal(parseMinutes(' 90 '), 90);
  assert.ok(Number.isNaN(parseMinutes('')));
  assert.ok(Number.isNaN(parseMinutes('4.5')));
  assert.ok(Number.isNaN(parseMinutes('-3')));
});
