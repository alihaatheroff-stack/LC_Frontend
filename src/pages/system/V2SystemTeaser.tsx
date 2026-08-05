import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import V1SystemPublicHeader from "./V1SystemPublicHeader";

const V2SystemTeaser = () => {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <V1SystemPublicHeader />
      <div className="border-b bg-muted/40">
        <div className="container mx-auto px-4 py-2 text-xs tracking-[0.25em] uppercase text-muted-foreground">
          V2 System · Sneak peek
        </div>
      </div>


      <main className="flex-1 container mx-auto px-4 py-20 max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-xs tracking-[0.25em] uppercase text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5" /> Coming next
        </div>
        <h1 className="mt-6 text-4xl md:text-6xl font-bold">V2 System</h1>
        <p className="mt-4 text-lg text-primary font-medium">
          A sneak peek at the next chapter of Life Coordination.
        </p>
        <p className="mt-6 text-muted-foreground leading-relaxed">
          V1 is the foundation — Story, Current, Future, Coordinator, Encounter.
          V2 layers on real-time companions, deeper Coordinator memory, and
          ambient guidance across every platform you use.
        </p>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
          {[
            { t: "Always-on Coordinator", d: "Quietly listens across Journal, Planner, and Story to coach in real time." },
            { t: "Living timeline", d: "Past, present, and future presented as one continuous, navigable thread." },
            { t: "Encounters that endure", d: "Connections from V1 grow into structured, recurring rhythms." },
          ].map((c) => (
            <div key={c.t} className="rounded-xl border border-border bg-card p-5">
              <p className="font-semibold">{c.t}</p>
              <p className="mt-2 text-sm text-muted-foreground">{c.d}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex justify-center gap-3">
          <Button asChild size="lg">
            <Link to="/v1welcome">Start with V1 today</Link>
          </Button>
        </div>
      </main>
    </div>
  );
};

export default V2SystemTeaser;
