import { Link, Navigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check } from "lucide-react";
import { SYSTEM_FEATURES } from "./systemFeatures";
import V1SystemPublicHeader from "./V1SystemPublicHeader";

const SystemFeatureDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const feature = SYSTEM_FEATURES.find((f) => f.slug === slug);

  if (!feature) return <Navigate to="/v1welcome" replace />;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <V1SystemPublicHeader />


      {/* Hero */}
      <section className="relative h-[40vh] min-h-[280px] overflow-hidden">
        <img
          src={feature.image}
          alt={feature.title}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-black/80" />
        <div className="absolute inset-0 flex items-end">
          <div className="container mx-auto px-6 pb-10 text-white">
            <p className="text-xs tracking-[0.3em] uppercase opacity-80">
              Step {feature.number}
            </p>
            <h1 className="mt-2 text-4xl md:text-5xl font-bold flex items-center gap-3">
              <span aria-hidden>{feature.emoji}</span>
              <span>{feature.title}</span>
            </h1>
            <p className="mt-3 text-lg opacity-90 max-w-2xl">
              {feature.detail.intro}
            </p>
          </div>
        </div>
      </section>

      <main className="container mx-auto px-4 py-12 max-w-3xl space-y-10">
        <section>
          <h2 className="text-2xl font-bold">The reality</h2>
          <div className="mt-4 space-y-3 text-muted-foreground leading-relaxed">
            {feature.detail.problem.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold">Solution</h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            {feature.detail.solution}
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold">How it works</h2>
          <ol className="mt-4 space-y-3">
            {feature.detail.howItWorks.map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex-shrink-0 w-7 h-7 rounded-full bg-primary text-primary-foreground text-sm font-semibold flex items-center justify-center">
                  {i + 1}
                </span>
                <span className="pt-1 text-muted-foreground leading-relaxed">
                  {step}
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className="text-2xl font-bold">Key benefits</h2>
          <ul className="mt-4 space-y-2">
            {feature.detail.benefits.map((b, i) => (
              <li
                key={i}
                className="flex gap-3 text-muted-foreground leading-relaxed"
              >
                <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-border bg-card p-8">
          <h2 className="text-2xl font-bold">Invitation</h2>
          <p className="mt-3 text-muted-foreground leading-relaxed">
            {feature.detail.invitation}
          </p>
          <div className="mt-6">
            <Button asChild size="lg">
              <Link to="/auth/register-extended">
                Use this feature <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
};

export default SystemFeatureDetail;
