import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

export type MaturityValue = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export const MATURITY_TIERS: { range: [number, number]; label: string; color: string }[] = [
  { range: [1, 3], label: "Seedling", color: "text-sky-500" },
  { range: [4, 6], label: "Growing", color: "text-amber-500" },
  { range: [7, 10], label: "Fruitful", color: "text-emerald-500" },
];

export function tierFor(level: number) {
  return MATURITY_TIERS.find(t => level >= t.range[0] && level <= t.range[1]) ?? MATURITY_TIERS[0];
}

interface MaturityLevelProps {
  value?: number;
  onChange?: (value: MaturityValue) => void;
  label?: string;
  className?: string;
  readOnly?: boolean;
}

/**
 * 1–10 spiritual maturity selector with 3-tier color coding
 * (Sky / Amber / Emerald). Used everywhere a user self-reports level.
 */
export function MaturityLevel({
  value = 1,
  onChange,
  label = "Maturity Level",
  className,
  readOnly,
}: MaturityLevelProps) {
  const tier = tierFor(value);
  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
        <span className={cn("text-sm font-semibold", tier.color)}>
          {value} / 10 · {tier.label}
        </span>
      </div>
      <Slider
        value={[value]}
        min={1}
        max={10}
        step={1}
        disabled={readOnly}
        onValueChange={(v) => onChange?.(v[0] as MaturityValue)}
      />
    </div>
  );
}
