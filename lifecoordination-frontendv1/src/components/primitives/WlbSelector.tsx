import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export type WlbCategory =
  | "spirit" | "soul" | "body"
  | "career" | "finance" | "family"
  | "relatives" | "acquaintances" | "advocate" | "environment";

export const WLB_CATEGORIES: { value: WlbCategory; label: string; emoji: string; group: "ssb" | "life" }[] = [
  { value: "spirit", label: "Spirit", emoji: "🕊️", group: "ssb" },
  { value: "soul", label: "Soul", emoji: "💗", group: "ssb" },
  { value: "body", label: "Body", emoji: "💪", group: "ssb" },
  { value: "career", label: "Career", emoji: "💼", group: "life" },
  { value: "finance", label: "Finance", emoji: "💰", group: "life" },
  { value: "family", label: "Family", emoji: "👨‍👩‍👧", group: "life" },
  { value: "relatives", label: "Relatives", emoji: "👪", group: "life" },
  { value: "acquaintances", label: "Acquaintances", emoji: "🤝", group: "life" },
  { value: "advocate", label: "Advocate", emoji: "📣", group: "life" },
  { value: "environment", label: "Environment", emoji: "🌍", group: "life" },
];

interface WlbSelectorProps {
  value?: WlbCategory;
  onChange?: (value: WlbCategory) => void;
  className?: string;
  /** Optional: highlight low-activity categories (driven by user_wlb_balance) */
  lowActivity?: WlbCategory[];
  /** Restrict selectable set (e.g. only SSB or only Life) */
  filter?: "ssb" | "life" | "all";
}

/**
 * Selector for the 10 Work-Life Balance categories — the organizing spine
 * of every content surface. `lowActivity` surfaces Coordinator nudges.
 */
export function WlbSelector({
  value,
  onChange,
  className,
  lowActivity = [],
  filter = "all",
}: WlbSelectorProps) {
  const items = WLB_CATEGORIES.filter(
    (c) => filter === "all" || c.group === (filter === "ssb" ? "ssb" : "life")
  );
  return (
    <div className={cn("grid grid-cols-3 sm:grid-cols-5 gap-2", className)}>
      {items.map((c) => {
        const active = value === c.value;
        const nudge = lowActivity.includes(c.value);
        return (
          <Button
            key={c.value}
            type="button"
            variant="outline"
            onClick={() => onChange?.(c.value)}
            className={cn(
              "h-auto flex flex-col items-center justify-center gap-1 py-2 px-2 border-2 transition-all relative",
              active && "border-primary bg-primary/10 text-primary",
              !active && nudge && "border-amber-500/50 bg-amber-500/5"
            )}
          >
            {nudge && !active && (
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
            )}
            <span className="text-xl leading-none">{c.emoji}</span>
            <span className="text-[10px] sm:text-xs font-medium">{c.label}</span>
          </Button>
        );
      })}
    </div>
  );
}
