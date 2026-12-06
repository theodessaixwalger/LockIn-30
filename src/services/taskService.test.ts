import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseMinutes, validateTask, type TaskInput } from './taskService';

const input: TaskInput = { title: 'Réviser marketing', description: '', category: 'studies', estimatedDuration: 30 };
const ok = { otherTasksOnDate: 0 };

test('une priorité complète est valide, catégorie et durée sont facultatives', () => {
  assert.deepEqual(validateTask(input, ok), {});
  assert.deepEqual(validateTask({ ...input, category: null, estimatedDuration: null }, ok), {});
});

test('titre obligatoire et limité', () => {
  assert.ok(validateTask({ ...input, title: '   ' }, ok).title);
  assert.ok(validateTask({ ...input, title: 'x'.repeat(81) }, ok).title);
  assert.equal(validateTask({ ...input, title: 'x'.repeat(80) }, ok).title, undefined);
});

test('description de 240 caractères au plus', () => {
  assert.equal(validateTask({ ...input, description: 'x'.repeat(240) }, ok).description, undefined);
  assert.ok(validateTask({ ...input, description: 'x'.repeat(241) }, ok).description);
});

test('durée choisie : entière, entre 1 et 600 minutes', () => {
  for (const minutes of [0, 601, Number.NaN, 1.5]) assert.ok(validateTask({ ...input, estimatedDuration: minutes }, ok).estimatedDuration);
  assert.equal(validateTask({ ...input, estimatedDuration: 600 }, ok).estimatedDuration, undefined);
});

test('trois priorités par jour au maximum', () => {
  assert.equal(validateTask(input, { otherTasksOnDate: 2 }).limit, undefined);
  assert.ok(validateTask(input, { otherTasksOnDate: 3 }).limit);
});

test('minutes saisies au clavier', () => {
  assert.equal(parseMinutes(' 90 '), 90);
  assert.ok(Number.isNaN(parseMinutes('')));
  assert.ok(Number.isNaN(parseMinutes('4.5')));
  assert.ok(Number.isNaN(parseMinutes('-3')));
});
