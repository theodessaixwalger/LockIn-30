import type { LucideIcon } from 'lucide-react-native';
import Briefcase from 'lucide-react-native/icons/briefcase';
import Dumbbell from 'lucide-react-native/icons/dumbbell';
import GraduationCap from 'lucide-react-native/icons/graduation-cap';
import Shapes from 'lucide-react-native/icons/shapes';
import UserRound from 'lucide-react-native/icons/user-round';
import { CATEGORY_LABELS } from '@/constants';
import type { Category, Task } from '@/types';
import { formatDuration } from '@/utils/dates';

export const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  studies: GraduationCap,
  work: Briefcase,
  personal: UserRound,
  sport: Dumbbell,
  other: Shapes,
};

/** « Études · 30 min », sans ce qui n'est pas renseigné. */
export function taskMeta(task: Pick<Task, 'category' | 'estimated_duration'>): string {
  return [task.category && CATEGORY_LABELS[task.category], task.estimated_duration && formatDuration(task.estimated_duration)]
    .filter(Boolean)
    .join(' · ');
}
