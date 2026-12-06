import {
  Calendar,
  CheckCircle2,
  Clock,
  Database,
  Globe,
  Layers,
  MapPin,
  Sparkles,
  Users,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { type FC } from 'react';

export type AppIconName =
  | 'calendar'
  | 'clock'
  | 'location'
  | 'users'
  | 'sparkles'
  | 'database'
  | 'layers'
  | 'globe'
  | 'check'
  | 'zap';

const APP_ICONS: Record<AppIconName, LucideIcon> = {
  calendar: Calendar,
  clock: Clock,
  location: MapPin,
  users: Users,
  sparkles: Sparkles,
  database: Database,
  layers: Layers,
  globe: Globe,
  check: CheckCircle2,
  zap: Zap,
};

export const AppIcon: FC<{
  name: AppIconName;
  className?: string;
}> = ({ name, className }) => {
  const Icon = APP_ICONS[name] ?? Sparkles;
  return <Icon className={className} />;
};
