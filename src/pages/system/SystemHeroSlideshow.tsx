import { useEffect, useState } from "react";
import { HERO_SLIDES } from "./systemFeatures";

export const SystemHeroSlideshow = () => {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActive((i) => (i + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="w-full">
      {/* Full-width slideshow */}
      <div className="relative w-full h-[60vh] min-h-[420px] max-h-[720px] overflow-hidden bg-black">
        {HERO_SLIDES.map((src, i) => (
          <img
            key={src}
            src={src}
            alt=""
            loading={i === 0 ? "eager" : "lazy"}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
              i === active ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/70" />
        <div className="absolute inset-0 flex items-end">
          <div className="container mx-auto px-6 pb-12 text-white">
            <p className="text-xs tracking-[0.3em] uppercase opacity-80">
              V1 System · Life Coordination
            </p>
            <h1 className="mt-3 text-4xl md:text-6xl font-bold leading-tight max-w-4xl">
              Your story. Your balance. Your future — read as one picture.
            </h1>
            <p className="mt-4 max-w-2xl text-lg opacity-90">
              Five connected steps designed to help you tell, see, plan, hear,
              and meet — in faith, with discretion, end to end.
            </p>
          </div>
        </div>
      </div>

      {/* Full-width thumbnail strip */}
      <div className="w-full bg-card border-y border-border">
        <div className="flex w-full overflow-x-auto">
          {HERO_SLIDES.map((src, i) => (
            <button
              key={src}
              onClick={() => setActive(i)}
              className={`relative flex-1 min-w-[110px] aspect-[16/9] overflow-hidden border-r border-border last:border-r-0 transition-opacity ${
                i === active ? "opacity-100" : "opacity-60 hover:opacity-90"
              }`}
              aria-label={`Slide ${i + 1}`}
            >
              <img
                src={src}
                alt=""
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover"
              />
              {i === active && (
                <span className="absolute inset-x-0 bottom-0 h-1 bg-primary" />
              )}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
