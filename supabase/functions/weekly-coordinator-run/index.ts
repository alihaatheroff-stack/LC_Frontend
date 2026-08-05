import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { runBrainForUser } from "../coordinator-brain/index.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

/**
 * Weekly batch: runs the Coordinator brain for every user with activity in the
 * last 30 days and persists results to coordinator_brain_runs.
 * Invoked by pg_cron. Idempotent; safe to retry.
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  // Distinct active users in last 30 days (media notes + journals + goals + stories)
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const userIds = new Set<string>();
  for (const table of ["media_notes", "journals", "goals", "stories"]) {
    const { data } = await admin
      .from(table as any)
      .select("user_id")
      .gte("created_at", since)
      .limit(5000);
    (data ?? []).forEach((r: any) => r?.user_id && userIds.add(r.user_id));
  }

  const results: { user_id: string; ok: boolean; error?: string }[] = [];
  for (const uid of userIds) {
    try {
      // Look up latest user_state for context (best-effort)
      const { data: st } = await admin
        .from("user_states" as any)
        .select("state,maturity_level,perspective")
        .eq("user_id", uid)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      await runBrainForUser(admin, uid, {
        state: (st as any)?.state ?? "neutral",
        maturity: (st as any)?.maturity_level ?? 1,
        perspective: (st as any)?.perspective ?? "bible",
        active_wlb: "soul",
        run_kind: "weekly",
      });
      results.push({ user_id: uid, ok: true });
    } catch (e) {
      results.push({ user_id: uid, ok: false, error: (e as Error).message });
    }
  }

  return json({ ok: true, users_processed: results.length, results });
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
