import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDays } from '@/utils/dates';
import { focusBuckets, periodDays, periodStats } from './progressService';

const days = ['2026-03-01', '2026-03-02', '2026-03-03'];
const at = (day: number, hour: number) => new Date(2026, 2, day, hour).getTime();
const range = { today: '2026-03-03', firstDay: '2026-03-01' };

test('statistiques de la période depuis les données enregistrées', () => {
  const stats = periodStats(
    days,
    [
      { date: '2026-03-01', planned: 3, completed: 2 },
      { date: '2026-03-03', planned: 2, completed: 2 },
    ],
    [
      { started_at: at(1, 9), seconds: 1500 },
      { started_at: at(1, 23), seconds: 900 },
      { started_at: at(3, 0), seconds: 300 },
      // Hors période : ignorée.
      { started_at: at(4, 10), seconds: 3000 },
    ],
    ['2026-03-02', '2026-03-03', '2026-02-27'],
    range,
  );

  assert.equal(stats.planned, 5);
  assert.equal(stats.completed, 4);
  assert.equal(stats.completionRate, 0.8);
  assert.equal(stats.sessions, 3);
  assert.equal(stats.focusSeconds, 2700);
  assert.equal(stats.reviews, 2);
  assert.equal(stats.activeDays, 3);
  assert.equal(stats.focusRate, 2 / 3);
  assert.equal(stats.reviewRate, 2 / 3);
  assert.deepEqual(
    stats.days.map((day) => [day.date, day.sessions, day.reviewed, day.active, day.allDone]),
    [
      ['2026-03-01', 2, false, true, false],
      ['2026-03-02', 0, true, true, false],
      ['2026-03-03', 1, true, true, true],
    ],
  );
});

test('période vide : aucun taux inventé', () => {
  const stats = periodStats(days, [], [], [], range);
  assert.equal(stats.completionRate, null);
  assert.equal(stats.planned, 0);
  assert.equal(stats.activeDays, 0);
  // Deux jours écoulés sans focus ni bilan : 0 %, aujourd'hui n'est pas encore compté.
  assert.equal(stats.focusRate, 0);
  assert.ok(stats.days.every((day) => !day.active && !day.allDone));
});

test('aujourd’hui ne compte que s’il est acquis, les jours d’avant la première utilisation jamais', () => {
  const first = { today: '2026-03-03', firstDay: '2026-03-03' };
  assert.equal(periodStats(days, [], [], [], first).focusRate, null, 'premier jour, rien encore : pas de taux');
  const focused = periodStats(days, [], [{ started_at: at(3, 9), seconds: 600 }], [], first);
  assert.equal(focused.focusRate, 1, 'premier jour avec focus : 100 %, jamais plus');
  assert.equal(focused.reviewRate, null);

  const later = periodStats(days, [], [{ started_at: at(3, 9), seconds: 600 }], ['2026-03-02'], range);
  assert.equal(later.focusRate, 1 / 3);
  assert.equal(later.reviewRate, 1 / 2, 'bilan du jour pas encore écrit : la journée n’est pas comptée');
});

test('une priorité terminée sans focus ni bilan suffit à rendre un jour actif', () => {
  const stats = periodStats(days, [{ date: '2026-03-02', planned: 2, completed: 1 }], [], [], range);
  assert.deepEqual(
    stats.days.map((day) => day.active),
    [false, true, false],
  );
  // Une priorité prévue mais pas terminée n'est pas une activité.
  assert.equal(periodStats(days, [{ date: '2026-03-02', planned: 2, completed: 0 }], [], [], range).activeDays, 0);
});

test('périodes : jours calendaires locaux, aujourd’hui inclus', () => {
  assert.deepEqual(periodDays('7d', '2026-03-31', '2026-01-01'), [
    '2026-03-25',
    '2026-03-26',
    '2026-03-27',
    '2026-03-28',
    // Passage à l'heure d'été en France : un jour reste un jour.
    '2026-03-29',
    '2026-03-30',
    '2026-03-31',
  ]);
  assert.equal(periodDays('30d', '2026-03-31', '2026-03-30').length, 30);
  assert.deepEqual(periodDays('all', '2026-03-31', '2026-03-29'), ['2026-03-29', '2026-03-30', '2026-03-31']);
  assert.deepEqual(periodDays('all', '2026-03-31', '2026-04-02'), ['2026-03-31'], 'première utilisation « dans le futur » : aujourd’hui seul');
});

test('graphique : par jour, par semaine ou par mois selon la durée', () => {
  const stats = (count: number) =>
    periodStats(periodDays('all', '2026-12-31', addDays('2026-12-31', 1 - count)), [], [], [], { today: '2026-12-31', firstDay: '2000-01-01' });
  assert.equal(focusBuckets(stats(30).days).unit, 'day');
  assert.equal(focusBuckets(stats(31).days).buckets.length, 31);

  // 2026-12-31 est un jeudi : la dernière semaine va du lundi 28 au jeudi 31.
  const weeks = focusBuckets(stats(60).days);
  assert.equal(weeks.unit, 'week');
  assert.deepEqual(weeks.buckets.at(-1), { from: '2026-12-28', to: '2026-12-31', focusSeconds: 0 });

  const months = focusBuckets(stats(400).days);
  assert.equal(months.unit, 'month');
  assert.deepEqual(months.buckets.at(-1), { from: '2026-12-01', to: '2026-12-31', focusSeconds: 0 });

  const summed = periodStats(['2026-12-28', '2026-12-29'], [], [{ started_at: new Date(2026, 11, 29, 8).getTime(), seconds: 900 }], [], {
    today: '2026-12-29',
    firstDay: '2026-12-28',
  });
  assert.deepEqual(focusBuckets(summed.days).buckets.map((b) => b.focusSeconds), [0, 900]);
});
