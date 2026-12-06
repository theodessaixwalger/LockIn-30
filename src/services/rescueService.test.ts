import assert from 'node:assert/strict';
import test from 'node:test';
import { RESCUE_ACTION_MAX } from '@/constants';
import { suggestionFor, validateRescue } from './rescueService';

test('suggestions prédéfinies par catégorie, « Projet » pour Autre et pour une tâche libre', () => {
  assert.equal(suggestionFor('studies'), 'Ouvrir le cours et lire deux pages');
  assert.equal(suggestionFor('sport'), 'Préparer mes affaires de sport');
  assert.equal(suggestionFor('other'), 'Ouvrir mon projet et avancer cinq minutes');
  assert.equal(suggestionFor(null), suggestionFor('other'));
});

test('une tâche et une première action non vides, dans les limites', () => {
  assert.deepEqual(validateRescue({ title: 'Mémoire', firstAction: 'Ouvrir le plan' }), {});
  assert.ok(validateRescue({ title: '  ', firstAction: 'Ouvrir' }).title);
  assert.ok(validateRescue({ title: 'Mémoire', firstAction: ' ' }).firstAction);
  assert.ok(validateRescue({ title: 'Mémoire', firstAction: 'x'.repeat(RESCUE_ACTION_MAX + 1) }).firstAction);
});
