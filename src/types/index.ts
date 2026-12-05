/** Lignes SQLite telles que lues (booléens en 0/1, horodatages en ms epoch, jours en 'YYYY-MM-DD' local). */

export type Category = 'studies' | 'work' | 'personal' | 'sport' | 'other';
export type Mood = 'great' | 'good' | 'average' | 'difficult';
export type SessionStatus = 'active' | 'completed' | 'cancelled';

/** Valeurs brutes : services/onboardingService.ts les valide (parseAnswers) avant usage. */
export interface Profile {
  name: string;
  main_goal: string | null;
  /** Tableau JSON des obstacles, deux au plus. */
  main_obstacles_json: string | null;
  daily_availability_minutes: number | null;
  planning_preference: string | null;
  /** 'HH:MM' */
  planning_time: string | null;
  /** Étape de l'onboarding à rouvrir, de 0 à 5. */
  current_onboarding_step: number;
  onboarding_started: number;
  onboarding_completed: number;
  completed_at: number | null;
}

export interface Task {
  id: number;
  title: string;
  description: string | null;
  category: Category;
  /** Minutes. */
  estimated_duration: number;
  task_date: string;
  completed: number;
  completed_at: number | null;
  created_at: number;
  updated_at: number;
}

export interface FocusSession {
  id: number;
  task_id: number | null;
  /** Durée prévue. */
  duration_seconds: number;
  started_at: number;
  ended_at: number | null;
  status: SessionStatus;
  /** Début de la pause en cours, sinon null. */
  paused_at: number | null;
  /** Total des pauses terminées. */
  paused_ms: number;
  rescue_action: string | null;
  created_at: number;
}

export interface Review {
  id: number;
  review_date: string;
  accomplishment: string;
  improvement: string;
  mood: Mood | null;
  created_at: number;
  updated_at: number;
}
