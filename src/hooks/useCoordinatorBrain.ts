import { useCallback, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useCoordinator } from "@/components/primitives";
import type { WlbCategory } from "@/components/primitives";
import type { Perspective } from "@/components/primitives/PerspectiveTabs";

export interface WeightedNudge {
  wlb_category: WlbCategory;
  weight: number;
  reason: string;
  suggested_action: string;
}

export interface CoordinatorBrain {
  summary: string;
  weighted_nudges: WeightedNudge[];
  next_steps: string[];
  recommended_perspective: Perspective;
  perspective_reason: string;
  encouragement: string;
  watchlist: string[];
}

export function useCoordinatorBrain() {
  const { state, maturity, perspective, activeWlb } = useCoordinator();
  const [brain, setBrain] = useState<CoordinatorBrain | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: invErr } = await supabase.functions.invoke("coordinator-brain", {
        body: { state, maturity, perspective, active_wlb: activeWlb },
      });
      if (invErr) throw invErr;
      const payload = data as { brain?: CoordinatorBrain; error?: string };
      if (!payload?.brain) throw new Error(payload?.error ?? "No brain returned");
      setBrain(payload.brain);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [state, maturity, perspective, activeWlb]);

  return { brain, loading, error, generate };
}
