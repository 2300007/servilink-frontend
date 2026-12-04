import { Briefcase, Droplet, Hammer, PaintRoller, Snowflake, Sparkles, Wrench, Zap, Grid2x2 } from 'lucide-react';

// The handoff has no exported icon set; these lucide icons are the closest match to the frames.
const ICONS = {
  droplet: Droplet,
  zap: Zap,
  snowflake: Snowflake,
  hammer: Hammer,
  paint: PaintRoller,
  sparkles: Sparkles,
  wrench: Wrench,
  briefcase: Briefcase,
};

export default function CategoryIcon({ name, ...props }) {
  const Icon = ICONS[name] ?? Grid2x2;
  return <Icon aria-hidden="true" {...props} />;
}
