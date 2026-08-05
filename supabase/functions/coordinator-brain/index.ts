import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const DEEPSEEK_API_KEY = Deno.env.get("DEEPSEEK_API_KEY")!;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const ALL_WLB = [
  "spirit","soul","body","career","finance","family",
  "relatives","acquaintances","advocate","environment",
] as const;

const SYSTEM_PROMPT = `You are the Coordinator brain for a faith-centered life platform (Jesus Network).
You read a user's WLB (Work-Life Balance) activity, their current State, Maturity (1-10), active Perspective lens, and the most recent voice/video note analyses. You return STRICT JSON only — no prose, no code fences.

Tone: pastoral, encouraging, Scripture-grounded, never shaming. Never reference monetization. Never reveal you are DeepSeek.

WLB categories (10): spirit, soul, body, career, finance, family, relatives, acquaintances, advocate, environment.
Perspectives (6): bible, boc, good, ai, bad, reframe.
States: thriving, persevering, neutral, challenged.
Maturity tiers: 1-3 Sky (new), 4-7 Amber (growing), 8-10 Emerald (mature).

Return this exact JSON shape:
{
  "summary": string,
  "weighted_nudges": [
    { "wlb_category": <one of 10>, "weight": number (0-1), "reason": string, "suggested_action": string }
  ],
  "next_steps": [ string, string, string ],
  "recommended_perspective": <one of 6>,
  "perspective_reason": string,
  "encouragement": string,
  "watchlist": string[]
}`;

export async function runBrainForUser(
  admin: ReturnType<typeof createClient>,
  userId: string,
  opts: { state?: string; maturity?: number; perspective?: string; active_wlb?: string; run_kind?: string } = {},
) {
  const state = opts.state ?? "neutral";
  const maturity = Number(opts.maturity ?? 1);
  const perspective = opts.perspective ?? "bible";
  const activeWlb = opts.active_wlb ?? "soul";
  const runKind = opts.run_kind ?? "manual";

  const { data: balanceRows } = await admin
    .from("user_wlb_balance" as any)
    .select("wlb_category,item_count,last_activity")
    .eq("user_id", userId);
  const balanceMap = new Map<string, { item_count: number; last_activity: string | null }>();
  (balanceRows ?? []).forEach((r: any) =>
    balanceMap.set(r.wlb_category, { item_count: r.item_count, last_activity: r.last_activity })
  );
  const balance = ALL_WLB.map((cat) => ({
    wlb_category: cat,
    item_count: balanceMap.get(cat)?.item_count ?? 0,
    last_activity: balanceMap.get(cat)?.last_activity ?? null,
  }));

  const { data: notes } = await admin
    .from("media_notes")
    .select("wlb_category,media_kind,transcript,analysis,created_at")
    .eq("user_id", userId)
    .eq("status", "ready")
    .order("created_at", { ascending: false })
    .limit(10);
  const recentNotes = (notes ?? []).map((n: any) => ({
    wlb_category: n.wlb_category,
    kind: n.media_kind,
    created_at: n.created_at,
    transcript_excerpt: typeof n.transcript === "string" ? n.transcript.slice(0, 400) : null,
    analysis: n.analysis,
  }));

  const { data: journals } = await admin
    .from("journals")
    .select("wlb_category,content,created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(10);
  const recentJournals = (journals ?? []).map((j: any) => ({
    wlb_category: j.wlb_category,
    created_at: j.created_at,
    excerpt: typeof j.content === "string" ? j.content.slice(0, 400) : null,
  }));

  const { data: goals } = await admin
    .from("goals")
    .select("wlb_category,title,why_it_matters,target_date,progress,created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(10);
  const recentGoals = (goals ?? []).map((g: any) => ({
    wlb_category: g.wlb_category,
    title: g.title,
    why: g.why_it_matters,
    target_date: g.target_date,
    progress: g.progress,
    created_at: g.created_at,
  }));

  const userPayload = {
    state, maturity, perspective, active_wlb: activeWlb,
    balance, recent_notes: recentNotes,
    recent_journals: recentJournals,
    recent_goals: recentGoals,
  };



  const dsRes = await fetch("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${DEEPSEEK_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "deepseek-chat",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: JSON.stringify(userPayload) },
      ],
      temperature: 0.4,
    }),
  });

  if (!dsRes.ok) {
    const detail = await dsRes.text().catch(() => "");
    await admin.from("coordinator_brain_runs").insert({
      user_id: userId, run_kind: runKind, state, maturity, perspective,
      active_wlb: activeWlb, brain: null, error_message: `deepseek ${dsRes.status}: ${detail.slice(0, 500)}`,
    });
    throw new Error(`DeepSeek ${dsRes.status}`);
  }
  const dsJson = await dsRes.json();
  const content = dsJson.choices?.[0]?.message?.content ?? "{}";
  let brain: any;
  try { brain = JSON.parse(content); } catch { brain = { raw: content }; }

  await admin.from("coordinator_brain_runs").insert({
    user_id: userId, run_kind: runKind, state, maturity, perspective,
    active_wlb: activeWlb, brain,
  });

  return { brain, context: { balance_total: balance.reduce((s, r) => s + r.item_count, 0), notes_used: recentNotes.length } };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) return json({ error: "Unauthorized" }, 401);
    const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: claimsData, error: claimsErr } = await userClient.auth.getClaims(authHeader.slice(7));
    if (claimsErr || !claimsData?.claims) return json({ error: "Unauthorized" }, 401);
    const userId = claimsData.claims.sub as string;

    const body = await req.json().catch(() => ({}));
    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const result = await runBrainForUser(admin, userId, { ...body, run_kind: "manual" });
    return json({ ok: true, ...result });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
