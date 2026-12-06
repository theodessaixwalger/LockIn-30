/**
 * Dossier de revue visuelle DAYMARK : parcourt l'app web avec Playwright (Chromium), capture chaque écran et ses états,
 * puis assemble DAYMARK-REVIEW.pdf (rendu HTML → PDF par Chromium, aucune autre dépendance).
 *
 * Deux sources, chacune dans un contexte de navigateur isolé et neuf (aucune donnée réelle touchée) :
 *  - PREVIEW_URL (build publié) : onboarding et paywall. Sans abonnement, un build publié ne montre rien d'autre.
 *  - LOCAL_URL (serveur de dev, EXPO_PUBLIC_DEV_UNLOCK_PREMIUM=1) : le paywall y est contourné (réservé au dev,
 *    sans effet en release), et l'horloge de Playwright fait vivre six jours de données saisies par l'interface.
 *
 * Usage :
 *   1. EXPO_PUBLIC_DEV_UNLOCK_PREMIUM=1 npx expo start --web --port 8081   (laisser tourner)
 *   2. npx tsx scripts/capture-daymark-review.ts
 * Aucun achat : le paywall est seulement affiché, jamais validé.
 */
import { chromium, type Browser, type BrowserContext, type Locator, type Page } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const PREVIEW_URL = process.env.DAYMARK_PREVIEW_URL ?? 'https://lockin-30--zkq4mjd6zj.expo.app';
const LOCAL_URL = process.env.DAYMARK_LOCAL_URL ?? 'http://localhost:8081';
const OUT_DIR = path.resolve('review-output');
const PDF_PATH = path.resolve('DAYMARK-REVIEW.pdf');
const MOBILE = { width: 390, height: 844 };
const DESKTOP = { width: 1440, height: 1000 };
const DAY = 86_400_000;

type Source = 'Prévisualisation publiée' | 'Serveur de dev local (paywall contourné)';
interface Shot {
  section: string;
  name: string;
  path: string;
  state: string;
  source: Source;
  file: string;
  desktop?: boolean;
  secondary?: boolean;
}

const shots: Shot[] = [];
const consoleErrors: string[] = [];
const networkErrors: string[] = [];
const untested: string[] = [];
const notReached: string[] = [];
let interactions = 0;
let counter = 0;

const tid = (page: Page, id: string) => page.getByTestId(id).first();
const settle = (page: Page, ms = 900) => page.waitForTimeout(ms);
/** Clic réel au centre de l'écran : la barre d'onglets flottante masque le bas de la page. */
async function press(target: Locator) {
  await target.waitFor({ state: 'visible', timeout: 15_000 });
  await target.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await target.click({ timeout: 15_000 });
}
const tap = (page: Page, id: string) => press(tid(page, id));

function watch(page: Page, source: Source) {
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(`[${source}] ${m.text().slice(0, 300)}`);
  });
  page.on('pageerror', (e) => consoleErrors.push(`[${source}] Exception : ${e.message.slice(0, 300)}`));
  page.on('requestfailed', (r) => {
    // Le websocket de rechargement du serveur de dev n'est pas une erreur de l'app.
    if (r.failure()?.errorText !== 'net::ERR_ABORTED' && !/hot|websocket|expo-dev-plugins|symbolicate/.test(r.url())) networkErrors.push(`[${source}] ${r.failure()?.errorText} — ${r.url().slice(0, 160)}`);
  });
  page.on('response', (r) => {
    if (r.status() >= 400) networkErrors.push(`[${source}] HTTP ${r.status()} — ${r.url().slice(0, 160)}`);
  });
}

/** Une interaction réelle : comptée si elle aboutit, notée « non testée » sinon. Le parcours continue. */
async function act(label: string, fn: () => Promise<unknown>) {
  try {
    await fn();
    interactions += 1;
    return true;
  } catch (e) {
    untested.push(`${label} — ${(e as Error).message.split('\n')[0].slice(0, 160)}`);
    return false;
  }
}

/** `bottom` : l'app défile dans un conteneur interne (pas la page) ; il est amené en bas avant la capture. */
async function shot(page: Page, s: Omit<Shot, 'file'>, bottom = false) {
  if (bottom) {
    const v = page.viewportSize()!;
    await page.mouse.move(v.width / 2, v.height / 3);
    for (let k = 0; k < 8; k++) {
      await page.mouse.wheel(0, 1200);
      await page.waitForTimeout(150);
    }
  }
  await settle(page);
  const file = path.join(OUT_DIR, `${String(++counter).padStart(2, '0')}-${s.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.jpg`);
  await page.screenshot({ path: file, type: 'jpeg', quality: 72 });
  shots.push({ ...s, file });
}

async function waitApp(page: Page) {
  await page.waitForFunction(() => (document.getElementById('root')?.innerText.trim().length ?? 0) > 20, null, { timeout: 90_000 });
  await settle(page, 1500);
}

async function newContext(browser: Browser, viewport = MOBILE): Promise<BrowserContext> {
  return browser.newContext({ viewport, deviceScaleFactor: 2, locale: 'fr-FR', timezoneId: 'Europe/Paris', serviceWorkers: 'allow' });
}

/** Onboarding complet par l'interface ; `capture` photographie chaque étape et ses états. */
async function onboarding(page: Page, source: Source, capture: boolean) {
  const s = (name: string, state: string, nav: string, secondary = false) =>
    capture ? shot(page, { section: 'Onboarding', name, state, path: nav, source, secondary }) : Promise.resolve();

  await s('01 · Bienvenue', 'Premier lancement, orbe du parcours au repos.', 'Ouverture de l’URL');
  await act('Onboarding : Commencer mon parcours', () => tap(page, 'onboarding-start'));
  await tid(page, 'onboarding-goal').waitFor();
  await s('02 · Objectif (vide)', 'Aucun objectif choisi, bouton Continuer inactif.', 'Bienvenue › Commencer mon parcours');
  await act('Onboarding : choisir un objectif', () => tap(page, 'goal-discipline'));
  await s('02 · Objectif sélectionné', 'Objectif « Devenir plus discipliné » sélectionné.', 'Étape 02 › tap sur une carte', true);
  await act('Onboarding : Continuer (objectif)', () => tap(page, 'onboarding-next'));
  await tid(page, 'onboarding-obstacles').waitFor();
  await act('Onboarding : obstacle 1', () => tap(page, 'obstacle-distractions'));
  await act('Onboarding : obstacle 2', () => tap(page, 'obstacle-phone_overuse'));
  await s('03 · Obstacles', 'Deux obstacles sélectionnés (maximum autorisé).', 'Étape 02 › Continuer');
  if (capture) {
    await act('Onboarding : 3e obstacle refusé', () => tap(page, 'obstacle-poor_organization'));
    await s('03 · Obstacles (limite)', 'Tentative de sélection d’un troisième obstacle.', 'Étape 03 › tap sur un 3e obstacle', true);
  }
  await act('Onboarding : Continuer (obstacles)', () => tap(page, 'onboarding-next'));
  await tid(page, 'onboarding-commitment').waitFor();
  await act('Onboarding : durée quotidienne', () => tap(page, 'duration-60'));
  await s('04 · Engagement quotidien', '« 1 heure par jour » sélectionné.', 'Étape 03 › Continuer');
  await act('Onboarding : Continuer (engagement)', () => tap(page, 'onboarding-next'));
  await tid(page, 'onboarding-rhythm').waitFor();
  if (capture) {
    if (await act('Onboarding : heure personnalisée', () => tap(page, 'rhythm-custom'))) {
      await s('05 · Heure précise (panneau)', 'Panneau de choix d’une heure précise ouvert.', 'Étape 05 › Choisir une heure précise', true);
      await act('Onboarding : annuler l’heure personnalisée', () => tap(page, 'rhythm-cancel'));
    }
  }
  await act('Onboarding : moment de planification', () => tap(page, 'rhythm-evening'));
  await s('05 · Rythme', '« Le soir » sélectionné, lumière du soir.', 'Étape 04 › Continuer');
  if (capture) {
    await act('Onboarding : retour arrière', () => tap(page, 'onboarding-back'));
    await tid(page, 'onboarding-commitment').waitFor();
    await act('Onboarding : revenir au rythme', () => tap(page, 'onboarding-next'));
    await tid(page, 'onboarding-rhythm').waitFor();
  }
  await act('Onboarding : Continuer (rythme)', () => tap(page, 'onboarding-next'));
  await tid(page, 'onboarding-completion').waitFor();
  await s('06 · Profil prêt', 'Récapitulatif des réponses, orbe finale.', 'Étape 05 › Continuer');
  if (capture) await shot(page, { section: 'Onboarding', name: '06 · Profil prêt (bas de l’écran)', state: 'Écran défilé jusqu’en bas : récapitulatif et bouton final.', path: 'Étape 06 › défilement', source, secondary: true }, true);
  await act('Onboarding : Construire ma discipline', () => tap(page, 'onboarding-finish'));
}

// ——— A. Prévisualisation publiée : onboarding + paywall ———
async function capturePreview(browser: Browser) {
  const source: Source = 'Prévisualisation publiée';
  const context = await newContext(browser);
  const page = await context.newPage();
  watch(page, source);
  await page.goto(PREVIEW_URL);
  await waitApp(page);
  await tid(page, 'onboarding-welcome').waitFor({ timeout: 60_000 });
  await onboarding(page, source, true);
  if (await tid(page, 'paywall').waitFor({ timeout: 20_000 }).then(() => true, () => false)) {
    await shot(page, { section: 'Paywall', name: 'Paywall', state: 'Seul écran d’un build publié sans abonnement actif. Aucun achat effectué.', path: 'Onboarding › Construire ma discipline', source });
    await shot(page, { section: 'Paywall', name: 'Paywall (bas de l’écran)', state: 'Écran défilé jusqu’en bas.', path: 'Paywall', source, secondary: true }, true);
  } else notReached.push('Paywall (prévisualisation) : non affiché après l’onboarding.');

  // Desktop : même contexte isolé, vue large.
  await page.setViewportSize(DESKTOP);
  await shot(page, { section: 'Desktop', name: 'Paywall — desktop', state: '1440 × 1000.', path: 'Paywall', source, desktop: true });
  const fresh = await newContext(browser, DESKTOP);
  const p2 = await fresh.newPage();
  watch(p2, source);
  await p2.goto(PREVIEW_URL);
  await waitApp(p2);
  await shot(p2, { section: 'Desktop', name: 'Onboarding 01 — desktop', state: '1440 × 1000, premier lancement.', path: 'Ouverture de l’URL', source, desktop: true });
  await fresh.close();
  await context.close();
}

// ——— B. Serveur de dev : données de démonstration saisies par l'interface, puis tous les écrans ———
const DEMO: { title: string; category: string; minutes: number; done: boolean }[][] = [
  [
    { title: 'Réviser le chapitre 4 de stats', category: 'studies', minutes: 45, done: true },
    { title: 'Envoyer le devis client', category: 'work', minutes: 15, done: true },
  ],
  [
    { title: 'Séance de course 5 km', category: 'sport', minutes: 30, done: true },
    { title: 'Préparer la réunion de lundi', category: 'work', minutes: 30, done: false },
  ],
  [
    { title: 'Rédiger l’introduction du mémoire', category: 'studies', minutes: 60, done: true },
    { title: 'Ranger le bureau', category: 'personal', minutes: 15, done: true },
    { title: 'Appeler la banque', category: 'other', minutes: 5, done: false },
  ],
  [],
  [
    { title: 'Maquettes de l’écran Progress', category: 'work', minutes: 60, done: true },
    { title: 'Lire 20 pages', category: 'personal', minutes: 30, done: true },
  ],
  [
    { title: 'Corriger les exercices de maths', category: 'studies', minutes: 45, done: true },
    { title: 'Renforcement musculaire', category: 'sport', minutes: 30, done: false },
  ],
];
const REVIEWS = [
  ['J’ai tenu mes deux priorités sans me disperser.', 'Couper les notifications dès le matin.'],
  ['Je suis allé courir malgré la fatigue.', 'Préparer la réunion avant midi.'],
  ['L’introduction du mémoire est enfin écrite.', 'Commencer plus tôt pour garder de l’énergie.'],
  null,
  ['Les maquettes avancent bien.', 'Faire une vraie pause entre deux sessions.'],
  null,
];

async function goHome(page: Page, base: string) {
  await page.goto(base + '/');
  await waitApp(page);
  await tid(page, 'today').waitFor({ timeout: 30_000 });
}

async function addTask(page: Page, t: { title: string; category: string; minutes: number }) {
  const first = await tid(page, 'define-priorities').isVisible().catch(() => false);
  await tap(page, first ? 'define-priorities' : 'add-task');
  await tid(page, 'priority-form').waitFor();
  await tid(page, 'task-title').fill(t.title);
  await tap(page, `category-${t.category}`);
  await tap(page, `duration-${t.minutes}`);
  await tap(page, 'task-save');
  await tid(page, 'today').waitFor();
}

async function focusFor(page: Page, minutes: 15 | 25 | 50, clockMs: { now: number }) {
  await tap(page, 'tab-focus');
  await tid(page, 'focus-start').waitFor();
  await tid(page, 'focus-duration').getByText(`${minutes} min`, { exact: true }).click();
  await tap(page, 'focus-start');
  await tid(page, 'focus-pause').waitFor();
  // Le temps passe : la session arrive à échéance et l'app l'enregistre comme terminée.
  clockMs.now += (minutes + 1) * 60_000;
  await page.clock.setSystemTime(clockMs.now);
  await settle(page, 1500);
}

async function writeReview(page: Page, a: string, b: string) {
  await tap(page, 'open-review');
  await tid(page, 'review-editor').waitFor();
  await tid(page, 'review-accomplishment').fill(a);
  await tid(page, 'review-improvement').fill(b);
  await tap(page, 'review-save');
  await settle(page, 1200);
}

async function captureApp(browser: Browser) {
  const source: Source = 'Serveur de dev local (paywall contourné)';
  const context = await newContext(browser);
  const page = await context.newPage();
  watch(page, source);
  const S = (s: Omit<Shot, 'file' | 'source'>, full = false) => shot(page, { ...s, source }, full);

  // Six jours avant aujourd'hui, 9 h : l'horloge de Playwright avance ensuite comme une vraie horloge.
  const realNow = Date.now();
  const start = new Date(realNow - DEMO.length * DAY);
  start.setHours(9, 0, 0, 0);
  const clock = { now: start.getTime() };
  await page.clock.install({ time: clock.now });
  await page.clock.resume();

  await page.goto(LOCAL_URL);
  await waitApp(page);
  await tid(page, 'onboarding-welcome').waitFor({ timeout: 60_000 });
  await onboarding(page, source, false);
  await tid(page, 'today').waitFor({ timeout: 30_000 });

  // États vides, au premier jour (aucune donnée).
  await S({ section: 'Today', name: 'Today — état vide', state: 'Premier jour, aucune priorité. Date affichée : premier jour de la démo.', path: 'Fin de l’onboarding', secondary: true });
  await act('Onglet Progress (vide)', () => tap(page, 'tab-progress'));
  await S({ section: 'Progress', name: 'Progress — état vide', state: 'Aucune donnée.', path: 'Barre d’onglets › Progress', secondary: true });
  await act('Onglet Journal (vide)', () => tap(page, 'tab-journal'));
  await S({ section: 'Journal', name: 'Journal — état vide', state: 'Aucun bilan, invitation à écrire le premier.', path: 'Barre d’onglets › Journal', secondary: true });
  await act('Onglet Focus (vide)', () => tap(page, 'tab-focus'));
  await S({ section: 'Focus', name: 'Focus — sans priorité', state: 'Configuration d’une session libre, aucune priorité du jour.', path: 'Barre d’onglets › Focus', secondary: true });

  // Six jours de données, saisies par l'interface.
  for (let d = 0; d < DEMO.length; d++) {
    if (d > 0) {
      clock.now = start.getTime() + d * DAY;
      await page.clock.setSystemTime(clock.now);
    }
    await goHome(page, LOCAL_URL);
    for (const t of DEMO[d]) await act(`Démo J${d + 1} : créer « ${t.title} »`, () => addTask(page, t));
    for (const [i, t] of DEMO[d].entries())
      if (t.done) await act(`Démo J${d + 1} : terminer « ${t.title} »`, () => press(tid(page, 'today').locator('[data-testid$="-toggle"]').nth(i)));
    if (DEMO[d].length) await act(`Démo J${d + 1} : session de focus`, () => focusFor(page, d % 2 ? 25 : 50, clock));
    const r = REVIEWS[d];
    if (r) {
      await goHome(page, LOCAL_URL);
      await act(`Démo J${d + 1} : bilan`, () => writeReview(page, r[0], r[1]));
    }
  }

  // Aujourd'hui, à l'heure réelle.
  clock.now = realNow;
  await page.clock.setSystemTime(clock.now);
  await goHome(page, LOCAL_URL);

  // ——— Create Priority ———
  await act('Today : Définir mes priorités', () => tap(page, 'define-priorities'));
  await tid(page, 'priority-form').waitFor().catch(() => undefined);
  await S({ section: 'Create Priority', name: 'Create Priority — vide', state: 'Formulaire neuf, priorité 1 sur 3.', path: 'Today › Définir mes priorités' });
  await act('Priorité : titre', () => tid(page, 'task-title').fill('Finaliser le dossier de candidature'));
  await act('Priorité : catégorie', () => tap(page, 'category-work'));
  await act('Priorité : durée 45 min', () => tap(page, 'duration-45'));
  await act('Priorité : ajouter une description', () => tap(page, 'add-description'));
  await act('Priorité : description', () => tid(page, 'task-description').fill('Relire la lettre, joindre le CV et envoyer avant 18 h.'));
  await S({ section: 'Create Priority', name: 'Create Priority — rempli', state: 'Titre, catégorie Travail, 45 min et description.', path: 'Create Priority › saisie', secondary: true });
  if (await act('Priorité : durée personnalisée', () => tap(page, 'duration-custom'))) {
    await S({ section: 'Create Priority', name: 'Durée personnalisée (panneau)', state: 'Panneau de saisie des minutes.', path: 'Create Priority › Durée personnalisée', secondary: true });
    await act('Priorité : saisir 40 minutes', () => tid(page, 'minutes-input').fill('40'));
    await act('Priorité : valider la durée', () => tap(page, 'minutes-confirm'));
    await settle(page);
  }
  await act('Priorité : enregistrer', () => tap(page, 'task-save'));
  await tid(page, 'today').waitFor().catch(() => undefined);
  await act('Today : 2e priorité', () => addTask(page, { title: 'Séance de yoga', category: 'sport', minutes: 30 }));
  await act('Today : 3e priorité', () => addTask(page, { title: 'Appeler Léa pour le projet', category: 'personal', minutes: 15 }));
  await act('Today : cocher une priorité', () => press(tid(page, 'today').locator('[data-testid$="-toggle"]').nth(1)));

  // ——— Today ———
  await S({ section: 'Today', name: 'Today Dashboard', state: 'Trois priorités (une terminée), carte Focus, Rescue, Bilan.', path: 'Barre d’onglets › Today' });
  await S({ section: 'Today', name: 'Today — bas de l’écran', state: 'Écran défilé jusqu’en bas.', path: 'Today', secondary: true }, true);
  if (await act('Today : modifier une priorité', () => press(page.getByLabel(/^Priorité 1 :/).first()))) {
    if (await tid(page, 'priority-form').waitFor({ timeout: 10_000 }).then(() => true, () => false)) {
      await S({ section: 'Create Priority', name: 'Modifier une priorité', state: 'Priorité existante ouverte en édition, avec suppression.', path: 'Today › tap sur une priorité', secondary: true });
      await page.goBack();
      await tid(page, 'today').waitFor().catch(() => undefined);
    } else untested.push('Today : édition d’une priorité — le tap n’a pas ouvert le formulaire.');
  }

  // ——— Focus ———
  await act('Today : Commencer une session', () => tap(page, 'open-focus'));
  await tid(page, 'focus-start').waitFor().catch(() => undefined);
  await act('Focus : durée 25 min', () => tid(page, 'focus-duration').getByText('25 min', { exact: true }).click());
  await S({ section: 'Focus Mode', name: 'Focus — configuration', state: 'Session de 25 min, priorité associée proposée.', path: 'Today › Commencer une session' });
  if (await act('Focus : choisir la priorité', () => tap(page, 'focus-pick-task'))) {
    await S({ section: 'Focus Mode', name: 'Focus — choix de la priorité', state: 'Panneau de sélection de la priorité associée.', path: 'Focus › Priorité associée', secondary: true });
    await act('Focus : choisir la 1re priorité', () => page.getByText('Finaliser le dossier de candidature').last().click());
  }
  await act('Focus : démarrer', () => tap(page, 'focus-start'));
  await tid(page, 'focus-pause').waitFor().catch(() => undefined);
  await page.waitForTimeout(3000);
  await S({ section: 'Focus Mode', name: 'Focus — timer en cours', state: 'Session lancée, minuteur qui défile.', path: 'Focus › Démarrer ma session', secondary: true });
  await act('Focus : pause', () => tap(page, 'focus-pause'));
  await S({ section: 'Focus Mode', name: 'Focus — en pause', state: 'Session en pause, progression conservée.', path: 'Focus › Mettre en pause', secondary: true });
  await act('Focus : reprendre', () => tap(page, 'focus-resume'));
  clock.now += 26 * 60_000;
  await page.clock.setSystemTime(clock.now);
  await settle(page, 2000);
  if (!(await tid(page, 'focus-new').isVisible().catch(() => false))) await act('Focus : terminer', () => tap(page, 'focus-stop'));
  await S({ section: 'Focus Mode', name: 'Focus — session terminée', state: 'Écran de fin : temps de focus et priorité à cocher.', path: 'Focus › fin du minuteur', secondary: true });

  // ——— Rescue ———
  await goHome(page, LOCAL_URL);
  await act('Today : ouvrir Rescue', () => tap(page, 'open-rescue'));
  if (await tid(page, 'rescue-identify').waitFor({ timeout: 10_000 }).then(() => true, () => false)) {
    await S({ section: 'Rescue Mode', name: 'Rescue — identifier', state: 'Choix de la tâche qui bloque.', path: 'Today › carte Rescue' });
    await act('Rescue : choisir une tâche', () => page.locator('[data-testid^="rescue-task-"]').first().click());
    await act('Rescue : suivant', () => tap(page, 'rescue-identify-next'));
    await tid(page, 'rescue-simplify').waitFor().catch(() => undefined);
    await act('Rescue : première action', () => tid(page, 'rescue-action').fill('Ouvrir le formulaire et remplir la première section'));
    await S({ section: 'Rescue Mode', name: 'Rescue — simplifier', state: 'Plus petit pas possible saisi.', path: 'Rescue › Suivant', secondary: true });
    await act('Rescue : lancer', () => tap(page, 'rescue-start'));
    await page.waitForTimeout(3000);
    await S({ section: 'Rescue Mode', name: 'Rescue — cinq minutes en cours', state: 'Minuteur de 5 minutes en cours.', path: 'Rescue › Commencer', secondary: true });
    await act('Rescue : pause', () => tap(page, 'rescue-pause'));
    await S({ section: 'Rescue Mode', name: 'Rescue — en pause', state: 'Rescue en pause.', path: 'Rescue › Mettre en pause', secondary: true });
    await act('Rescue : reprendre', () => tap(page, 'rescue-resume'));
    clock.now += 6 * 60_000;
    await page.clock.setSystemTime(clock.now);
    await settle(page, 2500);
    await S({ section: 'Rescue Mode', name: 'Rescue — terminé', state: 'Fin des cinq minutes : continuer ou revenir à la journée.', path: 'Rescue › fin du minuteur', secondary: true });
  } else notReached.push('Rescue : l’étape « identifier » ne s’est pas affichée.');

  // ——— Journal / bilan du jour ———
  await goHome(page, LOCAL_URL);
  await act('Today : Écrire mon bilan', () => tap(page, 'open-review'));
  await tid(page, 'review-editor').waitFor().catch(() => undefined);
  await S({ section: 'Daily Journal', name: 'Bilan du jour — vide', state: 'Deux questions, bouton désactivé tant qu’elles sont vides.', path: 'Today › Écrire mon bilan', secondary: true });
  await act('Bilan : réponse 1', () => tid(page, 'review-accomplishment').fill('J’ai envoyé le dossier de candidature à temps.'));
  await S({ section: 'Daily Journal', name: 'Bilan du jour — brouillon', state: 'Une seule réponse : brouillon, consigne visible.', path: 'Bilan › saisie', secondary: true });
  await act('Bilan : réponse 2', () => tid(page, 'review-improvement').fill('Bloquer une heure sans téléphone demain matin.'));
  await act('Bilan : enregistrer', () => tap(page, 'review-save'));
  await S({ section: 'Daily Journal', name: 'Bilan du jour — enregistré', state: 'Deux réponses, bilan enregistré.', path: 'Bilan › Enregistrer', secondary: true });
  await goHome(page, LOCAL_URL);
  await act('Onglet Journal', () => tap(page, 'tab-journal'));
  await tid(page, 'journal').waitFor().catch(() => undefined);
  await S({ section: 'Daily Journal', name: 'Journal', state: 'Bilan du jour et historique des jours précédents.', path: 'Barre d’onglets › Journal' });
  await S({ section: 'Daily Journal', name: 'Journal — bas de l’écran', state: 'Défilé jusqu’en bas de l’historique.', path: 'Journal', secondary: true }, true);
  const month = page.locator('[data-testid^="journal-month-"]:not([data-testid="journal-month-all"])').first();
  if (await act('Journal : filtre par mois', () => month.click())) await S({ section: 'Daily Journal', name: 'Journal — filtre mois', state: 'Historique filtré sur un mois.', path: 'Journal › filtre', secondary: true });
  if (await act('Journal : ouvrir un bilan passé', () => page.locator('[data-testid^="review-2"]').nth(1).click())) {
    await tid(page, 'review-editor').waitFor().catch(() => undefined);
    await S({ section: 'Daily Journal', name: 'Relecture d’un bilan passé', state: 'Bilan d’un jour précédent rouvert.', path: 'Journal › tap sur une entrée', secondary: true });
  }

  // ——— Progress ———
  await goHome(page, LOCAL_URL);
  await act('Onglet Progress', () => tap(page, 'tab-progress'));
  await tid(page, 'progress').waitFor().catch(() => undefined);
  await S({ section: 'Progress', name: 'Progress — 7 jours', state: 'Anneaux, priorités terminées, temps de focus sur 7 jours de démo.', path: 'Barre d’onglets › Progress' });
  await S({ section: 'Progress', name: 'Progress — bas de l’écran', state: 'Défilé jusqu’en bas : Focus Activity, Bilans, détail du jour.', path: 'Progress', secondary: true }, true);
  if (await act('Progress : 30 jours', () => tid(page, 'progress-period').getByText('30 jours', { exact: true }).click()))
    await S({ section: 'Progress', name: 'Progress — 30 jours', state: 'Période de 30 jours.', path: 'Progress › 30 jours', secondary: true });
  if (await act('Progress : Tout', () => tid(page, 'progress-period').getByText('Tout', { exact: true }).click()))
    await S({ section: 'Progress', name: 'Progress — Tout', state: 'Toute la période.', path: 'Progress › Tout', secondary: true });
  if (await act('Progress : aller au calendrier', () => tap(page, 'progress-calendar')))
    await S({ section: 'Progress', name: 'Progress — calendrier', state: 'Défilement jusqu’au calendrier et au détail du jour.', path: 'Progress › icône calendrier', secondary: true });

  // ——— Settings ———
  await goHome(page, LOCAL_URL);
  await act('Today : Réglages', () => tap(page, 'open-settings'));
  if (await tid(page, 'settings-save').waitFor({ timeout: 10_000 }).then(() => true, () => false)) {
    await S({ section: 'Settings', name: 'Settings', state: 'Objectif, heure de planification, abonnement, version.', path: 'Today › icône Réglages' });
    await S({ section: 'Settings', name: 'Settings — bas de l’écran', state: 'Écran défilé jusqu’en bas.', path: 'Settings', secondary: true }, true);
  } else notReached.push('Settings : l’écran ne s’est pas ouvert.');

  // ——— Offers : accessible seulement par le rappel de fin d'essai ———
  await goHome(page, LOCAL_URL);
  if (await tid(page, 'trial-reminder').isVisible().catch(() => false)) {
    await act('Today : Voir les offres', () => tap(page, 'trial-reminder-offers'));
    await S({ section: 'Paywall', name: 'Offres (abonné)', state: 'Offres ouvertes depuis le rappel de fin d’essai.', path: 'Today › Voir les offres' });
  } else notReached.push('Offres (/offers) : ne s’ouvre que depuis le rappel de fin d’essai, affiché seulement à un abonné en période d’essai (pas le cas avec le contournement de dev).');

  // ——— Desktop ———
  await page.setViewportSize(DESKTOP);
  for (const [tab, name] of [['index', 'Today'], ['progress', 'Progress'], ['focus', 'Focus'], ['journal', 'Journal']] as const) {
    await goHome(page, LOCAL_URL);
    if (tab !== 'index') await act(`Desktop : onglet ${name}`, () => tap(page, `tab-${tab}`));
    await S({ section: 'Desktop', name: `${name} — desktop`, state: '1440 × 1000, mêmes données.', path: `Barre d’onglets › ${name}`, desktop: true });
  }
  await context.close();
}

// ——— PDF ———
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const img = (f: string) => `data:image/jpeg;base64,${fs.readFileSync(f).toString('base64')}`;
const ORDER = ['Onboarding', 'Paywall', 'Today', 'Create Priority', 'Focus Mode', 'Progress', 'Daily Journal', 'Rescue Mode', 'Settings', 'Desktop'];

async function buildPdf(browser: Browser, started: Date) {
  const mobile = shots.filter((s) => !s.desktop).sort((a, b) => ORDER.indexOf(a.section) - ORDER.indexOf(b.section) || Number(!!a.secondary) - Number(!!b.secondary));
  const desktop = shots.filter((s) => s.desktop);
  const list = (items: string[], empty: string) => (items.length ? `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : `<p class="muted">${empty}</p>`);
  const page = (s: Shot, i: number) => `
    <section class="page shot ${s.desktop ? 'wide' : ''}">
      <header><span class="tag">${esc(s.section)}${s.secondary ? ' · état secondaire' : ''}</span><span class="num">${i + 1}</span></header>
      <h2>${esc(s.name)}</h2>
      <dl><dt>Parcours</dt><dd>${esc(s.path)}</dd><dt>État</dt><dd>${esc(s.state)}</dd><dt>Source</dt><dd>${esc(s.source)}</dd></dl>
      <div class="frame"><img src="${img(s.file)}"></div>
    </section>`;
  const all = [...mobile, ...desktop];
  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>
    @page { size: A4; margin: 0 }
    * { box-sizing: border-box } body { margin: 0; font: 11pt/1.45 -apple-system, 'Segoe UI', Roboto, sans-serif; color: #15131c }
    .page { width: 210mm; height: 297mm; padding: 14mm 16mm; page-break-after: always; display: flex; flex-direction: column; overflow: hidden }
    .cover { background: #0b0a10; color: #f2f0fa; justify-content: center }
    .cover h1 { font-size: 46pt; letter-spacing: .08em; margin: 0 } .cover .sub { color: #9785ff; font-size: 14pt; margin: 4mm 0 16mm }
    .cover table td { padding: 1.5mm 6mm 1.5mm 0; vertical-align: top } .cover td:first-child { color: #8d89a3 }
    h2 { margin: 1mm 0 2mm; font-size: 17pt } h3 { margin: 6mm 0 2mm }
    header { display: flex; justify-content: space-between; font-size: 9pt; color: #6b6780 } .tag { text-transform: uppercase; letter-spacing: .06em; color: #6b4dff }
    dl { display: grid; grid-template-columns: 22mm 1fr; gap: .6mm 3mm; margin: 0 0 3mm; font-size: 9.5pt } dt { color: #6b6780 } dd { margin: 0 }
    .frame { flex: 1; min-height: 0; display: flex; justify-content: center; align-items: flex-start }
    .frame img { max-height: 100%; max-width: 100%; border-radius: 4mm; box-shadow: 0 1mm 4mm rgba(0,0,0,.25) }
    .wide .frame img { border-radius: 1.5mm }
    .toc ol { columns: 2; column-gap: 10mm; font-size: 9.5pt; padding-left: 5mm } .toc li { margin-bottom: 1mm; break-inside: avoid }
    .muted { color: #6b6780 } ul { font-size: 9.5pt; padding-left: 5mm } li { margin-bottom: 1mm; word-break: break-word }
    .report { height: auto; min-height: 297mm }
  </style></head><body>
    <section class="page cover">
      <h1>DAYMARK</h1><div class="sub">Dossier de revue visuelle UX/UI</div>
      <table>
        <tr><td>URL inspectée</td><td>${esc(PREVIEW_URL)}</td></tr>
        <tr><td>Écrans de l’app</td><td>${esc(LOCAL_URL)} (serveur de dev, paywall contourné par EXPO_PUBLIC_DEV_UNLOCK_PREMIUM=1)</td></tr>
        <tr><td>Date</td><td>${started.toLocaleString('fr-FR', { dateStyle: 'full', timeStyle: 'short' })}</td></tr>
        <tr><td>Navigateur</td><td>Playwright · Chromium ${browser.version()}</td></tr>
        <tr><td>Mobile</td><td>390 × 844, deviceScaleFactor 2</td></tr>
        <tr><td>Desktop</td><td>1440 × 1000, deviceScaleFactor 2</td></tr>
        <tr><td>Données</td><td>Contextes isolés et neufs ; six jours de démo saisis par l’interface (horloge simulée).</td></tr>
        <tr><td>Captures</td><td>${all.length}</td></tr>
      </table>
    </section>
    <section class="page toc"><h2>Sommaire</h2><ol>${all.map((s) => `<li>${esc(s.section)} — ${esc(s.name)}</li>`).join('')}</ol></section>
    ${all.map(page).join('')}
    <section class="page report">
      <h2>Annexes</h2>
      <h3>Écrans non accessibles</h3>${list(notReached, 'Aucun.')}
      <h3>Interactions non testées ou en échec</h3>${list(untested, 'Aucune.')}
      <h3>Erreurs JavaScript (console)</h3>${list([...new Set(consoleErrors)], 'Aucune erreur relevée.')}
      <h3>Erreurs réseau</h3>${list([...new Set(networkErrors)], 'Aucune erreur relevée.')}
    </section>
  </body></html>`;
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  await p.setContent(html, { waitUntil: 'load' });
  await p.pdf({ path: PDF_PATH, format: 'A4', printBackground: true, preferCSSPageSize: true });
  await ctx.close();
}

async function main() {
  const started = new Date();
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const browser = await chromium.launch();
  try {
    await capturePreview(browser).catch((e) => notReached.push(`Prévisualisation : parcours interrompu — ${(e as Error).message.split('\n')[0]}`));
    await captureApp(browser).catch((e) => notReached.push(`App (serveur local) : parcours interrompu — ${(e as Error).message.split('\n')[0]}`));
    await buildPdf(browser, started);
  } finally {
    await browser.close();
  }
  const report = {
    capturesTotal: shots.length,
    ecransPrincipaux: [...new Set(shots.filter((s) => !s.secondary && !s.desktop).map((s) => s.name))],
    etatsSecondaires: shots.filter((s) => s.secondary).length,
    desktop: shots.filter((s) => s.desktop).length,
    interactionsReussies: interactions,
    nonTestees: untested,
    nonAccessibles: notReached,
    erreursConsole: [...new Set(consoleErrors)].length,
    erreursReseau: [...new Set(networkErrors)].length,
    pdf: PDF_PATH,
  };
  fs.writeFileSync(path.join(OUT_DIR, 'report.json'), JSON.stringify({ ...report, consoleErrors, networkErrors }, null, 2));
  console.log(JSON.stringify(report, null, 2));
}

void main();
