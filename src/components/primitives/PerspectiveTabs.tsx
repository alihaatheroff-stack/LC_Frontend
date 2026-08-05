import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

export type Perspective = "bible" | "boc" | "good" | "ai" | "bad" | "reframe";

export const PERSPECTIVES: { value: Perspective; label: string; emoji: string }[] = [
  { value: "bible", label: "Bible", emoji: "📖" },
  { value: "boc", label: "BOC", emoji: "⛪" },
  { value: "good", label: "Good", emoji: "✨" },
  { value: "ai", label: "AI", emoji: "🤖" },
  { value: "bad", label: "Bad", emoji: "⚠️" },
  { value: "reframe", label: "Reframe", emoji: "🔄" },
];

interface PerspectiveTabsProps {
  value?: Perspective;
  defaultValue?: Perspective;
  onValueChange?: (value: Perspective) => void;
  children?: (perspective: Perspective) => ReactNode;
  content?: Partial<Record<Perspective, ReactNode>>;
  className?: string;
  perspectives?: Perspective[];
}

/**
 * Reusable 6-perspective tab selector used across stories, journals, goals,
 * devotionals, series, and any content needing multi-lens framing.
 */
export function PerspectiveTabs({
  value,
  defaultValue = "bible",
  onValueChange,
  children,
  content,
  className,
  perspectives,
}: PerspectiveTabsProps) {
  const items = perspectives
    ? PERSPECTIVES.filter((p) => perspectives.includes(p.value))
    : PERSPECTIVES;

  return (
    <Tabs
      value={value}
      defaultValue={defaultValue}
      onValueChange={(v) => onValueChange?.(v as Perspective)}
      className={cn("w-full", className)}
    >
      <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0,1fr))` }}>
        {items.map((p) => (
          <TabsTrigger key={p.value} value={p.value} className="text-xs sm:text-sm">
            <span className="mr-1">{p.emoji}</span>
            <span className="hidden sm:inline">{p.label}</span>
          </TabsTrigger>
        ))}
      </TabsList>
      {items.map((p) => (
        <TabsContent key={p.value} value={p.value}>
          {content?.[p.value] ?? children?.(p.value)}
        </TabsContent>
      ))}
    </Tabs>
  );
}
