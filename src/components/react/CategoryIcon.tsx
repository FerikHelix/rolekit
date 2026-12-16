import {
  Briefcase,
  Code2,
  FlaskConical,
  Gamepad2,
  GraduationCap,
  HeartPulse,
  ListChecks,
  Music,
  Palette,
  PenLine,
  Sparkles,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import type { CategoryIconKey } from '@/data/categories';

const ICONS: Record<CategoryIconKey, LucideIcon> = {
  'trending-up': TrendingUp,
  gamepad: Gamepad2,
  music: Music,
  code: Code2,
  'graduation-cap': GraduationCap,
  flask: FlaskConical,
  'list-checks': ListChecks,
  'pen-line': PenLine,
  palette: Palette,
  briefcase: Briefcase,
  'heart-pulse': HeartPulse,
  sparkles: Sparkles,
};

export function CategoryIcon({ icon, className }: { icon: CategoryIconKey; className?: string }) {
  const Icon = ICONS[icon] ?? Sparkles;
  return <Icon className={className} aria-hidden="true" />;
}
