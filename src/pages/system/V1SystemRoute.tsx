import { useEffect, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import SystemV1 from "@/pages/SystemV1";

/**
 * /v1system/:username
 * - Unauthenticated visitors are redirected to /v1welcome (the landing).
 * - Authenticated users whose username doesn't match the URL are redirected to their own.
 * - Otherwise renders the SystemV1 workspace.
 */
const V1SystemRoute = () => {
  const { username } = useParams<{ username: string }>();
  const [state, setState] = useState<
    | { kind: "loading" }
    | { kind: "anon" }
    | { kind: "ok" }
    | { kind: "redirect"; to: string }
  >({ kind: "loading" });

  useEffect(() => {
    let active = true;
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!active) return;
      if (!session) {
        setState({ kind: "anon" });
        return;
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("username, email")
        .eq("user_id", session.user.id)
        .maybeSingle();

      let myUsername = profile?.username as string | null;
      if (!myUsername) {
        // derive from email and persist
        const derived = (profile?.email || session.user.email || "user")
          .split("@")[0]
          .toLowerCase()
          .replace(/[^a-z0-9_-]/g, "");
        const candidate = derived || `user-${session.user.id.slice(0, 6)}`;
        await supabase
          .from("profiles")
          .update({ username: candidate })
          .eq("user_id", session.user.id);
        myUsername = candidate;
      }

      if (!active) return;
      if (!username || username.toLowerCase() !== myUsername.toLowerCase()) {
        setState({ kind: "redirect", to: `/v1system/${myUsername}` });
      } else {
        setState({ kind: "ok" });
      }
    })();
    return () => { active = false; };
  }, [username]);

  if (state.kind === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-10 w-10 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
      </div>
    );
  }
  if (state.kind === "anon") return <Navigate to="/v1welcome" replace />;
  if (state.kind === "redirect") return <Navigate to={state.to} replace />;
  return <SystemV1 />;
};

export default V1SystemRoute;
