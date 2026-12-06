import assert from 'node:assert/strict';
import test from 'node:test';
import { draftStatus, isComplete, isEmpty, monthsOf, preview, sameFields, wasEdited } from './journalService';

const fields = (accomplishment: string, improvement: string, mood: 'good' | null = null) => ({ accomplishment, improvement, mood });

test('complet seulement avec les deux réponses ; vide sans texte ni humeur', () => {
  assert.equal(isComplete(fields('Fini le rapport', 'Commencer plus tôt')), true);
  assert.equal(isComplete(fields('Fini le rapport', '   ')), false);
  assert.equal(isEmpty(fields(' ', '')), true);
  assert.equal(isEmpty(fields('', '', 'good')), false);
  assert.equal(sameFields(fields(' a ', 'b'), fields('a', 'b ')), true);
});

test('une sauvegarde automatique ne complète jamais un bilan, et garde complété un bilan qui le reste', () => {
  assert.equal(draftStatus(undefined, fields('a', 'b')), 'draft');
  assert.equal(draftStatus('draft', fields('a', 'b')), 'draft');
  assert.equal(draftStatus('completed', fields('a', 'b')), 'completed');
  assert.equal(draftStatus('completed', fields('a', '')), 'draft');
});

test('aperçu, modification et mois de l’historique', () => {
  assert.equal(preview('  Une\n\nbelle   journée '), 'Une belle journée');
  const long = preview('mot '.repeat(60), 20);
  assert.ok(long.length <= 21 && long.endsWith('…'));
  const day = new Date(2026, 11, 4, 21).getTime();
  assert.equal(wasEdited({ created_at: day, updated_at: day + 3_600_000 }), false);
  assert.equal(wasEdited({ created_at: day, updated_at: day + 86_400_000 }), true);
  assert.deepEqual(monthsOf([{ review_date: '2026-11-30' }, { review_date: '2026-12-04' }, { review_date: '2026-12-01' }]), ['2026-12', '2026-11']);
});
