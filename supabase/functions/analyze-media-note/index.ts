import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const DEEPSEEK_API_KEY = Deno.env.get("DEEPSEEK_API_KEY")!;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const SYSTEM_PROMPT = `You are the Coordinator analyst for a faith-centered life platform.
Given a user's voice/video note transcript and its WLB category (Spirit, Soul, Body, Career, Finance, Family, Relatives, Acquaintances, Advocate, Environment), return STRICT JSON with:
{
  "summary": string,           // 1-2 sentence plain summary
  "sentiment": "thriving"|"persevering"|"neutral"|"challenged",
  "themes": string[],          // 1-5 short tags
  "wlb_signals": { "spirit"?: number, "soul"?: number, "body"?: number, "career"?: number, "finance"?: number, "family"?: number, "relatives"?: number, "acquaintances"?: number, "advocate"?: number, "environment"?: number }, // 0-1 relevance
  "spiritual_cue": string,     // short scripture or biblical reflection (1 sentence)
  "next_step": string          // one concrete encouragement or action
}
Return JSON only — no prose, no code fences.`;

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

    const { media_note_id } = await req.json();
    if (!media_note_id) return json({ error: "media_note_id required" }, 400);

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const { data: note, error: noteErr } = await admin
      .from("media_notes").select("*").eq("id", media_note_id).single();
    if (noteErr || !note) return json({ error: "Note not found" }, 404);
    if (note.user_id !== userId) return json({ error: "Forbidden" }, 403);
    if (!note.transcript) return json({ error: "Transcript not ready" }, 409);

    await admin.from("media_notes").update({ status: "analyzing" }).eq("id", media_note_id);

    const dsRes = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: `WLB category: ${note.wlb_category}\n\nTranscript:\n${note.transcript}` },
        ],
        temperature: 0.4,
      }),
    });
    if (!dsRes.ok) {
      const text = await dsRes.text().catch(() => "");
      await admin.from("media_notes").update({
        status: "error", error_message: `deepseek ${dsRes.status}: ${text}`,
      }).eq("id", media_note_id);
      return json({ error: "Analysis failed", status: dsRes.status, detail: text }, 502);
    }
    const dsJson = await dsRes.json();
    const content = dsJson.choices?.[0]?.message?.content ?? "{}";
    let analysis: unknown;
    try { analysis = JSON.parse(content); } catch { analysis = { raw: content }; }

    await admin.from("media_notes").update({
      analysis, status: "ready",
    }).eq("id", media_note_id);

    return json({ ok: true, analysis });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
