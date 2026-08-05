import { memo } from "react";
import { useCoordinatorBrain } from "@/hooks/useCoordinatorBrain";
import { useCoordinator, WLB_CATEGORIES, PERSPECTIVES } from "@/components/primitives";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Brain, Loader2, Sparkles, ArrowRight, AlertTriangle, RefreshCw } from "lucide-react";

function CoordinatorBrainPanelInner() {
  const { brain, loading, error, generate } = useCoordinatorBrain();
  const { setActiveWlb, setPerspective } = useCoordinator();

  return (
    <Card className="border-fuchsia-500/30 bg-fuchsia-500/5">
      <CardHeader>
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-fuchsia-600" />
              Coordinator brain
            </CardTitle>
            <CardDescription>
              Reads your WLB balance, state, maturity, and recent voice/video
              notes — returns weighted nudges, next steps, and the perspective
              you most need right now.
            </CardDescription>
          </div>
          <Button onClick={generate} disabled={loading} className="gap-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {brain ? "Refresh" : "Generate"}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {error && (
          <div className="flex items-start justify-between gap-2 text-sm text-destructive rounded-md border border-destructive/30 bg-destructive/5 p-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 mt-0.5" />
              <span>{error}</span>
            </div>
            <Button size="sm" variant="ghost" onClick={generate} className="gap-1">
              <RefreshCw className="w-3 h-3" /> Retry
            </Button>
          </div>
        )}

        {loading && !brain && (
          <div className="space-y-3" aria-busy="true">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-2/3" />
            <div className="space-y-2 pt-2">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
            <Skeleton className="h-20 w-full" />
          </div>
        )}

        {!brain && !loading && !error && (
          <p className="text-sm text-muted-foreground">
            Press <span className="font-medium">Generate</span> for a fresh reading.
          </p>
        )}

        {brain && (
          <>
            <p className="text-sm leading-relaxed">{brain.summary}</p>

            {/* Weighted nudges */}
            <div className="space-y-2">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">
                Weighted nudges
              </div>
              <div className="space-y-2">
                {brain.weighted_nudges.map((n) => {
                  const meta = WLB_CATEGORIES.find((c) => c.value === n.wlb_category);
                  const pct = Math.round(Math.max(0, Math.min(1, n.weight)) * 100);
                  return (
                    <button
                      key={n.wlb_category + n.reason.slice(0, 20)}
                      onClick={() => setActiveWlb(n.wlb_category)}
                      className="w-full text-left rounded-lg border bg-card p-3 hover:border-primary/50 transition-all"
                    >
                      <div className="flex items-center justify-between gap-3 mb-1">
                        <div className="flex items-center gap-2 font-medium text-sm">
                          <span>{meta?.emoji}</span>
                          <span>{meta?.label}</span>
                        </div>
                        <Badge variant="secondary">{pct}%</Badge>
                      </div>
                      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden mb-2">
                        <div className="h-full bg-fuchsia-500" style={{ width: `${pct}%` }} />
                      </div>
                      <p className="text-xs text-muted-foreground">{n.reason}</p>
                      <p className="text-xs mt-1 flex items-center gap-1 text-primary">
                        <ArrowRight className="w-3 h-3" /> {n.suggested_action}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Next steps */}
            <div className="space-y-2">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Next steps</div>
              <ol className="space-y-1.5 text-sm list-decimal list-inside">
                {brain.next_steps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </div>

            {/* Perspective rotation */}
            <div className="rounded-lg border bg-card p-3 flex items-start justify-between gap-3 flex-wrap">
              <div className="flex-1 min-w-[200px]">
                <div className="text-xs uppercase tracking-wide text-muted-foreground mb-1">
                  Recommended perspective
                </div>
                <div className="font-medium text-sm">
                  {PERSPECTIVES.find((p) => p.value === brain.recommended_perspective)?.emoji}{" "}
                  {PERSPECTIVES.find((p) => p.value === brain.recommended_perspective)?.label}
                </div>
                <p className="text-xs text-muted-foreground mt-1">{brain.perspective_reason}</p>
              </div>
              <Button
                size="sm" variant="outline"
                onClick={() => setPerspective(brain.recommended_perspective)}
              >
                Switch lens
              </Button>
            </div>

            {/* Encouragement */}
            <div className="rounded-lg border-l-4 border-fuchsia-500 bg-card p-3">
              <p className="text-sm italic">{brain.encouragement}</p>
            </div>

            {/* Watchlist */}
            {brain.watchlist?.length > 0 && (
              <div className="space-y-1">
                <div className="text-xs uppercase tracking-wide text-muted-foreground">Watchlist</div>
                <div className="flex flex-wrap gap-1.5">
                  {brain.watchlist.map((w, i) => (
                    <Badge key={i} variant="outline" className="border-amber-500/50">
                      {w}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

export const CoordinatorBrainPanel = memo(CoordinatorBrainPanelInner);

