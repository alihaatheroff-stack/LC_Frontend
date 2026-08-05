import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, BookOpen } from "lucide-react";
import { SystemHeroSlideshow } from "./SystemHeroSlideshow";
import { SYSTEM_FEATURES } from "./systemFeatures";
import V1SystemPublicHeader from "./V1SystemPublicHeader";

const SystemLanding = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <V1SystemPublicHeader />


      <SystemHeroSlideshow />

      {/* Alternating feature sections */}
      <main className="container mx-auto px-4 py-16 space-y-24">
        {SYSTEM_FEATURES.map((f, i) => {
          const imageFirst = i % 2 === 0;
          return (
            <section
              key={f.slug}
              id={f.slug}
              className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center"
            >
              <div className={imageFirst ? "md:order-1" : "md:order-2"}>
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border shadow-lg">
                  <img
                    src={f.image}
                    alt={f.title}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                </div>
              </div>
              <div className={imageFirst ? "md:order-2" : "md:order-1"}>
                <p className="text-xs tracking-[0.25em] uppercase text-muted-foreground">
                  Step {f.number}
                </p>
                <h2 className="mt-2 text-3xl md:text-4xl font-bold flex items-center gap-3">
                  <span aria-hidden>{f.emoji}</span>
                  <span>{f.title}</span>
                </h2>
                <p className="mt-2 text-lg text-primary font-medium">
                  {f.tagline}
                </p>
                <p className="mt-4 text-muted-foreground leading-relaxed">
                  {f.shortBody}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button asChild size="lg">
                    <Link to="/auth/register-extended">
                      Register to use <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="outline">
                    <Link to={`/v1system/feature/${f.slug}`}>
                      <BookOpen className="mr-2 h-4 w-4" /> Read more
                    </Link>
                  </Button>
                </div>
              </div>
            </section>
          );
        })}

        {/* Closing CTA */}
        <section className="rounded-2xl border border-border bg-card p-10 text-center">
          <h3 className="text-2xl md:text-3xl font-bold">
            Ready to start your V1 System journey?
          </h3>
          <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">
            Register once and the Coordinator begins reading your story, your
            present, and your future — together.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button asChild size="lg">
              <Link to="/auth/register-extended">Register now</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/auth">I already have an account</Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        <a
          href="https://www.lifecoordination.com"
          target="_blank"
          rel="noreferrer"
          className="hover:text-foreground"
        >
          www.lifecoordination.com
        </a>
      </footer>
    </div>
  );
};

export default SystemLanding;
