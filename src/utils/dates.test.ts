import assert from 'node:assert/strict';
import { test } from 'node:test';

// Un fuseau avec changements d'heure, fixé avant de charger le module (ses formats Intl le lisent au chargement).
process.env.TZ = 'Europe/Paris';

test('dates', async (t) => {
  const d = await import('./dates');

  await t.test('jour local et décalages de calendrier', () => {
    assert.equal(d.dayKey(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
    assert.equal(d.addDays('2026-12-31', 1), '2027-01-01');
    assert.equal(d.addDays('2026-03-01', -1), '2026-02-28');
    assert.deepEqual(d.lastDays('2026-03-02', 3), ['2026-02-28', '2026-03-01', '2026-03-02']);
  });

  await t.test("passages à l'heure d'été et d'hiver", () => {
    assert.equal(d.addDays('2026-03-28', 1), '2026-03-29');
    assert.equal(d.addDays('2026-03-29', 1), '2026-03-30');
    assert.equal(d.addDays('2026-10-25', 1), '2026-10-26');
    const [springStart, springEnd] = d.dayRange('2026-03-29');
    assert.equal(springEnd - springStart, 23 * 3600_000);
    const [fallStart, fallEnd] = d.dayRange('2026-10-25');
    assert.equal(fallEnd - fallStart, 25 * 3600_000);
  });

  await t.test('affichage en français', () => {
    assert.equal(d.formatLongDate('2026-12-07', '2026-12-04'), 'Lundi 7 décembre');
    assert.equal(d.formatLongDate('2025-12-07', '2026-12-04'), 'Dimanche 7 décembre 2025');
    assert.equal(d.formatMonth('2026-12'), 'Décembre 2026');
    assert.equal(d.formatDuration(45), '45 min');
    assert.equal(d.formatDuration(65), '1 h 05');
    assert.equal(d.formatDuration(120), '2 h');
    assert.equal(d.formatTime('08:05'), '8 h 05');
    assert.equal(d.dateToTime(d.timeToDate('21:40')), '21:40');
    assert.equal(d.greeting(new Date(2026, 0, 1, 9)), 'Bonjour');
    assert.equal(d.greeting(new Date(2026, 0, 1, 18)), 'Bonsoir');
  });
});
