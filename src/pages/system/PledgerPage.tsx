import { Link } from "react-router-dom";
import { ArrowLeft, Heart, Target, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/layout/Header";
import { LeftSidebarProvider } from "@/components/layout/LeftSidebarContext";
import { MainLayout } from "@/components/layout/MainLayout";

const GOAL = 2_400_000_000;
const CURRENT = 1;

const PLEDGERS = [
  {
    id: "1",
    name: "Founding Soul",
    level: "L1+",
    note: "First soul pledge toward purifying digital and physical life for Christ.",
    date: "07-24-2026",
  },
];

const PledgerPage = () => {
  const percent = (CURRENT / GOAL) * 100;

  return (
    <LeftSidebarProvider>
      <div className="min-h-screen bg-background text-foreground">
        <Header />
        <MainLayout skipProvider>
          <section className="relative overflow-hidden border-b border-zinc-200">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,rgba(48,40,138,0.12),transparent_55%)]"
            />
            <div className="relative container mx-auto px-4 py-10 md:py-14">
              <Link
                to="/v1welcome"
                className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary/80"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to welcome
              </Link>

              <div className="mt-6 max-w-3xl">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-primary">
                  Pledger page
                </p>
                <h1 className="mt-2 font-display text-3xl font-black tracking-tight text-zinc-900 md:text-5xl">
                  Soul pledgers
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600 md:text-base">
                  Every soul who pledges joins the movement toward{" "}
                  <span className="font-semibold text-zinc-900">2.4 billion Christians</span>{" "}
                  living with aligned values across Life Coordination.
                </p>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-500">
                    <Users className="h-3.5 w-3.5 text-primary" />
                    Current
                  </div>
                  <div className="mt-2 font-display text-3xl font-black tabular-nums text-zinc-900">
                    {CURRENT.toLocaleString()}
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">Soul pledgers so far</p>
                </div>
                <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-500">
                    <Target className="h-3.5 w-3.5 text-primary" />
                    Goal
                  </div>
                  <div className="mt-2 font-display text-3xl font-black tabular-nums text-zinc-900">
                    2.4B+
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">Christians worldwide</p>
                </div>
                <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-500">
                    <Heart className="h-3.5 w-3.5 text-primary" />
                    Progress
                  </div>
                  <div className="mt-2 font-display text-3xl font-black tabular-nums text-zinc-900">
                    ≈{percent < 0.01 ? "0" : percent.toFixed(2)}%
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">Toward the global goal</p>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-zinc-200 bg-zinc-900 p-5 text-white shadow-sm md:p-6">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/70">
                      Pledger&apos;s
                    </div>
                    <div className="mt-1 font-display text-2xl font-black tabular-nums md:text-3xl">
                      {CURRENT} / 2.4B
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/70">
                      Goal
                    </div>
                    <div className="mt-1 font-display text-2xl font-black tabular-nums text-indigo-200 md:text-3xl">
                      2.4B+
                    </div>
                  </div>
                </div>
                <div className="relative mt-4 h-3 w-full overflow-hidden rounded-full border border-white/40 bg-black/50">
                  <div
                    className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-indigo-400 via-primary to-indigo-800"
                    style={{ width: `${Math.max(percent, 1.5)}%` }}
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="container mx-auto px-4 py-10 md:py-12">
            <h2 className="font-display text-xl font-bold text-zinc-900 md:text-2xl">
              Who has pledged
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Early pledgers leading the way for the rest of the body.
            </p>

            <ul className="mt-6 space-y-3">
              {PLEDGERS.map((p) => (
                <li
                  key={p.id}
                  className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Heart className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-semibold text-zinc-900">{p.name}</div>
                      <p className="mt-0.5 text-sm text-zinc-500">{p.note}</p>
                      <div className="mt-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
                        Joined {p.date}
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex w-fit items-center rounded-full border border-primary/25 bg-primary/5 px-3 py-1 text-xs font-bold text-primary">
                    {p.level}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-10 rounded-3xl bg-gradient-to-br from-zinc-900 via-zinc-900 to-primary px-6 py-10 text-center text-white md:px-10">
              <h3 className="font-display text-2xl font-bold md:text-3xl">
                Become the next soul pledger
              </h3>
              <p className="mx-auto mt-2 max-w-xl text-sm text-white/75 md:text-base">
                Your pledge moves the count from {CURRENT} toward 2.4 billion.
              </p>
              <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button
                  asChild
                  size="lg"
                  className="h-11 rounded-full bg-primary px-8 font-bold text-white hover:bg-primary/90"
                >
                  <Link to="/pledge">Pledge now</Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="h-11 rounded-full border-white/40 bg-transparent px-8 font-bold text-white hover:bg-white/10 hover:text-white"
                >
                  <Link to="/v1welcome">Return to landing</Link>
                </Button>
              </div>
            </div>
          </section>
        </MainLayout>
      </div>
    </LeftSidebarProvider>
  );
};

export default PledgerPage;
