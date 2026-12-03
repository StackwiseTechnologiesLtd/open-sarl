import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleX,
  Eye,
  HardHat,
  Landmark,
  Menu,
  Ruler,
  X,
  type LucideIcon,
} from "lucide-react";

const icons = {
  arrow_right_alt: ArrowRight,
  arrow_forward: ArrowRight,
  visibility: Eye,
  account_balance: Landmark,
  construction: HardHat,
  domain: Building2,
  rule: Ruler,
  check_circle: CheckCircle2,
  cancel: CircleX,
  chevron_right: ChevronRight,
  chevron_left: ChevronLeft,
  verified: BadgeCheck,
  menu: Menu,
  close: X,
} as const satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof icons;

export function Icon({
  name,
  className = "h-6 w-6",
}: {
  name: IconName;
  className?: string;
}) {
  const Lucide = icons[name];
  return <Lucide className={className} aria-hidden strokeWidth={1.75} />;
}