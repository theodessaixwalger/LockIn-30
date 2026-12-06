import assert from 'node:assert/strict';
import { test } from 'node:test';
import { elapsedMs, endsAt, formatClock, isDue, remainingMs, resumed } from './focusService';

const MIN = 60_000;
const running = { started_at: 0, duration_seconds: 25 * 60, paused_at: null, paused_ms: 0 };

test('le temps restant se recalcule depuis les horodatages', () => {
  assert.equal(endsAt(running), 25 * MIN);
  assert.equal(remainingMs(running, 1 * MIN), 24 * MIN);
  // App rouverte longtemps après la fin : jamais négatif, et la session est due.
  assert.equal(remainingMs(running, 3 * 60 * MIN), 0);
  assert.equal(isDue(running, 25 * MIN), true);
  assert.equal(isDue(running, 25 * MIN - 1), false);
});

test('une pause fige le temps, la reprise décale la fin', () => {
  const paused = { ...running, paused_at: 10 * MIN };
  assert.equal(remainingMs(paused, 10 * MIN), 15 * MIN);
  assert.equal(remainingMs(paused, 40 * MIN), 15 * MIN);
  assert.equal(isDue(paused, 60 * MIN), false);

  const back = { ...paused, ...resumed(paused, 40 * MIN) };
  assert.equal(back.paused_at, null);
  assert.equal(back.paused_ms, 30 * MIN);
  assert.equal(remainingMs(back, 40 * MIN), 15 * MIN);
  assert.equal(endsAt(back), 55 * MIN);
  // Reprendre une session qui ne l'est pas ne change rien.
  assert.deepEqual(resumed(running, 5 * MIN), { paused_at: null, paused_ms: 0 });
});

test('temps accompli : pauses exclues, plafonné à la durée prévue', () => {
  assert.equal(elapsedMs(running, 7 * MIN), 7 * MIN);
  assert.equal(elapsedMs({ ...running, paused_at: 10 * MIN }, 40 * MIN), 10 * MIN);
  assert.equal(elapsedMs({ ...running, paused_ms: 30 * MIN }, 40 * MIN), 10 * MIN);
  assert.equal(elapsedMs(running, 3 * 60 * MIN), 25 * MIN);
});

test('affichage du minuteur', () => {
  assert.equal(formatClock(25 * MIN), '25:00');
  assert.equal(formatClock(59_001), '01:00');
  assert.equal(formatClock(90 * MIN), '90:00');
  assert.equal(formatClock(0), '00:00');
});
