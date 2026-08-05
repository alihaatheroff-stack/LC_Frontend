import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { UserState } from "./StateSelector";
import type { WlbCategory } from "./WlbSelector";
import type { Perspective } from "./PerspectiveTabs";

export interface WlbBalanceRow {
  wlb_category: WlbCategory;
  item_count: number;
  last_activity: string | null;
}

export interface CoordinatorValue {
  userId: string | null;
  state: UserState;
  setState: (s: UserState) => void;
  maturity: number;
  setMaturity: (n: number) => void;
  perspective: Perspective;
  setPerspective: (p: Perspective) => void;
  activeWlb: WlbCategory;
  setActiveWlb: (c: WlbCategory) => void;
  balance: WlbBalanceRow[];
  lowActivity: WlbCategory[];
  refreshBalance: () => Promise<void>;
  loading: boolean;
}

const CoordinatorCtx = createContext<CoordinatorValue | null>(null);

const ALL_WLB: WlbCategory[] = [
  "spirit","soul","body","career","finance","family",
  "relatives","acquaintances","advocate","environment",
];

interface CoordinatorProviderProps {
  children: ReactNode;
  /** How many bottom-ranked categories to surface as "nudge" */
  lowActivityCount?: number;
}

/**
 * Cross-cutting context: holds the user's current State, Maturity,
 * Perspective, active WLB category, and per-category activity balance.
 * Used by every Phase 1+ feature (stories, journals, goals, devotionals,
 * series, coordinator dashboard) so they share one source of truth.
 */
export function CoordinatorProvider({ children, lowActivityCount = 3 }: CoordinatorProviderProps) {
  const [userId, setUserId] = useState<string | null>(null);
  const [state, setState] = useState<UserState>("neutral");
  const [maturity, setMaturity] = useState<number>(1);
  const [perspective, setPerspective] = useState<Perspective>("bible");
  const [activeWlb, setActiveWlb] = useState<WlbCategory>("soul");
  const [balance, setBalance] = useState<WlbBalanceRow[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshBalance = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }
    setUserId(user.id);

    const { data } = await supabase
      .from("user_wlb_balance" as any)
      .select("wlb_category,item_count,last_activity")
      .eq("user_id", user.id);

    const rows = (data as unknown as WlbBalanceRow[] | null) ?? [];
    // Ensure every category is present (0 if missing)
    const merged: WlbBalanceRow[] = ALL_WLB.map((cat) => {
      const found = rows.find((r) => r.wlb_category === cat);
      return found ?? { wlb_category: cat, item_count: 0, last_activity: null };
    });
    setBalance(merged);
    setLoading(false);
  }, []);

  useEffect(() => { refreshBalance(); }, [refreshBalance]);

  const lowActivity = [...balance]
    .sort((a, b) => a.item_count - b.item_count)
    .slice(0, lowActivityCount)
    .map((r) => r.wlb_category);

  return (
    <CoordinatorCtx.Provider
      value={{
        userId, state, setState, maturity, setMaturity,
        perspective, setPerspective, activeWlb, setActiveWlb,
        balance, lowActivity, refreshBalance, loading,
      }}
    >
      {children}
    </CoordinatorCtx.Provider>
  );
}

export function useCoordinator() {
  const ctx = useContext(CoordinatorCtx);
  if (!ctx) throw new Error("useCoordinator must be used within <CoordinatorProvider>");
  return ctx;
}
