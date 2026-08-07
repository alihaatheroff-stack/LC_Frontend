import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export type UserState = "thriving" | "persevering" | "neutral" | "challenged";

export const STATES: { value: UserState; label: string; emoji: string; tone: string }[] = [
  { value: "thriving", label: "Thriving", emoji: "🌟", tone: "bg-green-500/10 border-green-500/40 text-green-600" },
  { value: "persevering", label: "Persevering", emoji: "💪", tone: "bg-blue-500/10 border-blue-500/40 text-blue-600" },
  { value: "neutral", label: "Neutral", emoji: "🌱", tone: "bg-muted border-border text-foreground" },
  { value: "challenged", label: "Challenged", emoji: "🙏", tone: "bg-amber-500/10 border-amber-500/40 text-amber-600" },
];

interface StateSelectorProps {
  value?: UserState;
  onChange?: (value: UserState) => void;
  className?: string;
  size?: "sm" | "md";
}

export function StateSelector({ value, onChange, className, size = "md" }: StateSelectorProps) {
  return (
    <div className={cn("grid grid-cols-2 sm:grid-cols-4 gap-2", className)}>
      {STATES.map((s) => {
        const active = value === s.value;
        return (
          <Button
            key={s.value}
            type="button"
            variant="outline"
            onClick={() => onChange?.(s.value)}
            className={cn(
              "h-auto flex flex-col items-center justify-center gap-1 border-2 transition-all",
              size === "sm" ? "py-2 px-2" : "py-3 px-3",
              active ? s.tone : "bg-background"
            )}
          >
            <span className="text-2xl leading-none">{s.emoji}</span>
            <span className="text-xs font-medium">{s.label}</span>
          </Button>
        );
      })}
    </div>
  );
}
