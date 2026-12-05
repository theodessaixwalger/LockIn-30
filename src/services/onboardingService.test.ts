import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  EMPTY_ANSWERS,
  isValidTime,
  parseAnswers,
  resumeStep,
  selectionCount,
  summarize,
  toggleObstacle,
  type OnboardingAnswers,
  type OnboardingRow,
} from './onboardingService';

const row = (fields: Partial<OnboardingRow>): OnboardingRow => ({
  main_goal: null,
  main_obstacles_json: null,
  daily_availability_minutes: null,
  planning_preference: null,
  planning_time: null,
  current_onboarding_step: 0,
  ...fields,
});

const full: OnboardingAnswers = {
  goal: 'discipline',
  obstacles: ['distractions', 'phone_overuse'],
  minutes: 30,
  preference: 'morning',
  time: '07:00',
};

test('heures : HH:mm sur 24 h seulement', () => {
  for (const ok of ['00:00', '07:05', '13:00', '23:59']) assert.ok(isValidTime(ok), ok);
  for (const bad of ['24:00', '7:00', '12:60', '12h30', '', null, 700]) assert.ok(!isValidTime(bad), String(bad));
});

test('réponses lues en base : valeurs inconnues ignorées, obstacles bornés à deux', () => {
  assert.deepEqual(parseAnswers(null), EMPTY_ANSWERS);
  assert.deepEqual(
    parseAnswers(
      row({
        main_goal: 'discipline',
        main_obstacles_json: '["distractions","distractions","nope","phone_overuse","poor_organization"]',
        daily_availability_minutes: 30,
        planning_preference: 'morning',
        planning_time: '07:00',
      }),
    ),
    full,
  );
  assert.deepEqual(
    parseAnswers(row({ main_goal: 'Gagner en discipline', main_obstacles_json: '{oops', daily_availability_minutes: 45 })),
    EMPTY_ANSWERS,
  );
  assert.deepEqual(parseAnswers(row({ main_obstacles_json: '"distractions"' })).obstacles, []);
});

test('moment de la journée : cohérent avec son heure, sinon heure personnalisée', () => {
  assert.equal(parseAnswers(row({ planning_preference: 'morning', planning_time: '08:30' })).preference, 'custom');
  assert.equal(parseAnswers(row({ planning_preference: 'custom', planning_time: '21:15' })).preference, 'custom');
  assert.equal(parseAnswers(row({ planning_preference: 'evening', planning_time: '20:00' })).preference, 'evening');
  // Sans heure valide, pas de préférence.
  assert.equal(parseAnswers(row({ planning_preference: 'morning', planning_time: '7h' })).preference, null);
});

test('reprise : étape enregistrée, jamais après une question sans réponse', () => {
  assert.equal(resumeStep(0, EMPTY_ANSWERS), 0);
  assert.equal(resumeStep(1, EMPTY_ANSWERS), 1);
  assert.equal(resumeStep(4, EMPTY_ANSWERS), 1);
  assert.equal(resumeStep(3, { ...EMPTY_ANSWERS, goal: 'studies', obstacles: ['distractions'] }), 3);
  assert.equal(resumeStep(5, { ...full, time: null }), 4);
  assert.equal(resumeStep(5, full), 5);
  assert.equal(resumeStep(42, full), 5);
  assert.equal(resumeStep(-3, full), 0);
  assert.equal(resumeStep(Number.NaN, full), 0);
});

test('obstacles : deux au plus, un troisième est refusé sans rien changer', () => {
  let state = toggleObstacle([], 'distractions');
  assert.deepEqual(state, { obstacles: ['distractions'], rejected: false });
  state = toggleObstacle(state.obstacles, 'phone_overuse');
  assert.deepEqual(state.obstacles, ['distractions', 'phone_overuse']);
  const refused = toggleObstacle(state.obstacles, 'poor_organization');
  assert.deepEqual(refused, { obstacles: ['distractions', 'phone_overuse'], rejected: true });
  assert.deepEqual(toggleObstacle(state.obstacles, 'distractions').obstacles, ['phone_overuse']);
  assert.deepEqual([0, 1, 2].map(selectionCount), ['0 / 2 sélectionné', '1 / 2 sélectionné', '2 / 2 sélectionnés']);
});

test('résumé final : tiré des réponses, jamais d’exemple codé en dur', () => {
  assert.deepEqual(summarize(full), {
    goal: 'Devenir plus discipliné',
    obstacles: 'Distractions et téléphone',
    minutes: '30 minutes par jour',
    planning: 'Le matin — 07:00',
  });
  const custom = summarize({ ...full, obstacles: ['poor_organization'], minutes: 120, preference: 'custom', time: '21:30' });
  assert.equal(custom.obstacles, 'Organisation');
  assert.equal(custom.minutes, '2 heures ou plus par jour');
  assert.equal(custom.planning, 'Horaire personnalisé — 21:30');
  assert.deepEqual(summarize(EMPTY_ANSWERS), { goal: '—', obstacles: '—', minutes: '—', planning: '—' });
});
