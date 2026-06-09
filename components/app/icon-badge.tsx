import {
  BriefcaseBusiness,
  Building2,
  Flame,
  Folder,
  Sparkles,
  WalletCards,
  type LucideIcon
} from "lucide-react";
import { cn } from "@/lib/utils";

const icons: Record<string, LucideIcon> = {
  building: Building2,
  sparkles: Sparkles,
  briefcase: BriefcaseBusiness,
  wallet: WalletCards,
  folder: Folder,
  flame: Flame
};

type IconBadgeProps = {
  icon: string;
  color: string;
  className?: string;
};

export function IconBadge({ icon, color, className }: IconBadgeProps) {
  const Icon = icons[icon] ?? Folder;

  return (
    <span
      className={cn("grid size-10 shrink-0 place-items-center rounded-md text-white", className)}
      style={{ backgroundColor: color }}
    >
      <Icon className="size-5" />
    </span>
  );
}
