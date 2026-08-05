import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import SystemV1 from "@/pages/SystemV1";
import SystemLanding from "./SystemLanding";

/**
 * /system entry point.
 * - Signed-in users see the existing V1 System workspace (SystemV1).
 * - Visitors see the public landing page with hero slideshow + feature sections.
 */
const SystemGate = () => {
  const [status, setStatus] = useState<"loading" | "in" | "out">("loading");

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setStatus(data.session ? "in" : "out");
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setStatus(session ? "in" : "out");
    });
    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-10 w-10 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
      </div>
    );
  }

  return status === "in" ? <SystemV1 /> : <SystemLanding />;
};

export default SystemGate;
