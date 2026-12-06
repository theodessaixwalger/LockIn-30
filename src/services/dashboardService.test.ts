import assert from 'node:assert/strict';
import { test } from 'node:test';
import { momentPhrase, personalFocus } from './dashboardService';

const at = (hour: number, minute = 0) => new Date(2026, 11, 4, hour, minute);

test('phrase du moment : matin, après-midi, soir', () => {
  assert.equal(momentPhrase(at(0)), 'Une nouvelle journée commence.');
  assert.equal(momentPhrase(at(11, 59)), 'Une nouvelle journée commence.');
  assert.equal(momentPhrase(at(12)), 'Continue de construire ton momentum.');
  assert.equal(momentPhrase(at(17, 59)), 'Continue de construire ton momentum.');
  assert.equal(momentPhrase(at(18)), 'Chaque effort compte.');
});

test('Personal Focus : objectif et premier obstacle de l’onboarding, rien d’inventé', () => {
  assert.deepEqual(personalFocus({ goal: 'procrastination', obstacles: ['phone_overuse', 'distractions'] }), {
    phrase: 'Commence petit, mais commence maintenant.',
    tip: 'Pendant ta session, pose ton téléphone face contre la table.',
  });
  assert.deepEqual(personalFocus({ goal: null, obstacles: [] }), { phrase: null, tip: null });
});
