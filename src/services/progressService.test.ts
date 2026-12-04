import assert from 'node:assert/strict';
import { test } from 'node:test';
import { periodStats } from './progressService';

const days = ['2026-03-01', '2026-03-02', '2026-03-03'];
const at = (day: number, hour: number) => new Date(2026, 2, day, hour).getTime();

test('statistiques de la période depuis les données enregistrées', () => {
  const stats = periodStats(
    days,
    [
      { date: '2026-03-01', planned: 3, completed: 2 },
      { date: '2026-03-03', planned: 2, completed: 2 },
    ],
    [
      { started_at: at(1, 9), duration_seconds: 1500 },
      { started_at: at(1, 23), duration_seconds: 900 },
      { started_at: at(3, 0), duration_seconds: 300 },
      // Hors période : ignorée.
      { started_at: at(4, 10), duration_seconds: 3000 },
    ],
    ['2026-03-02', '2026-03-03', '2026-02-27'],
  );

  assert.equal(stats.planned, 5);
  assert.equal(stats.completed, 4);
  assert.equal(stats.consistency, 0.8);
  assert.equal(stats.sessions, 3);
  assert.equal(stats.focusSeconds, 2700);
  assert.equal(stats.reviews, 2);
  assert.deepEqual(
    stats.days.map((day) => [day.date, day.rate, day.sessions, day.reviewed]),
    [
      ['2026-03-01', 2 / 3, 2, false],
      // Rien de prévu : jour neutre, pas un 0 %.
      ['2026-03-02', null, 0, true],
      ['2026-03-03', 1, 1, true],
    ],
  );
});

test('période vide : aucune régularité inventée', () => {
  const stats = periodStats(days, [], [], []);
  assert.equal(stats.consistency, null);
  assert.equal(stats.planned, 0);
  assert.ok(stats.days.every((day) => day.rate === null));
});
