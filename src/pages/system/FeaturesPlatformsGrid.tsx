import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useFloatingNotesOptional } from "@/components/notes/FloatingNoteContext";

type FeatureTile = {
  title: string;
  path: string;
  image: string;
  /** When true, opens the floating yellow sticky note (same as header Notes) */
  openQuickNote?: boolean;
};

/**
 * Bento showcase — matches product mock:
 * Row 1: wide + 3 narrow (E-sign, Note-Sync, Calendar-Sync, Spreadsheets)
 * Row 2: narrow + 2 wide (Presentations, Drive, Email)
 */
const ROW_1: FeatureTile[] = [
  {
    title: "E-sign",
    path: "/e-sign",
    image:
      "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=1200&q=80&auto=format&fit=crop",
  },
  {
    title: "Note-Sync",
    path: "/note-sync",
    openQuickNote: true,
    image:
      "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&q=80&auto=format&fit=crop",
  },
  {
    title: "Calendar-Sync",
    path: "/calendar-sync",
    image:
      "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=800&q=80&auto=format&fit=crop",
  },
  {
    title: "Spreadsheets",
    path: "/spreadsheet",
    image:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80&auto=format&fit=crop",
  },
];

const ROW_2: FeatureTile[] = [
  {
    title: "Presentations",
    path: "/presentation",
    image:
      "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&q=80&auto=format&fit=crop",
  },
  {
    title: "Drive",
    path: "/drive",
    image:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&q=80&auto=format&fit=crop",
  },
  {
    title: "Email",
    path: "/email",
    image:
      "https://images.unsplash.com/photo-1596526131083-e8c633c948d2?w=1200&q=80&auto=format&fit=crop",
  },
];

const cardClassName =
  "group relative block h-full min-h-[150px] overflow-hidden rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 text-left w-full cursor-pointer";

const FeatureCardVisual = ({ tile }: { tile: FeatureTile }) => (
  <>
    <img
      src={tile.image}
      alt={tile.title}
      loading="lazy"
      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
    />
    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
    <span className="absolute bottom-3 left-3 md:bottom-4 md:left-4 text-sm md:text-[15px] font-bold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)] tracking-tight">
      {tile.title}
    </span>
  </>
);

const FeatureCard = ({ tile }: { tile: FeatureTile }) => {
  const navigate = useNavigate();
  const floatingNotes = useFloatingNotesOptional();

  if (tile.openQuickNote) {
    return (
      <button
        type="button"
        className={cardClassName}
        onClick={() =>
          floatingNotes ? floatingNotes.toggleQuickNote() : navigate(tile.path)
        }
        title={tile.title}
      >
        <FeatureCardVisual tile={tile} />
      </button>
    );
  }

  return (
    <Link to={tile.path} className={cardClassName}>
      <FeatureCardVisual tile={tile} />
    </Link>
  );
};

const FeaturesPlatformsGrid = () => {
  return (
    <section className="bg-white py-10 md:py-12 border-b border-zinc-200">
      <div className="container mx-auto px-4">
        <h2 className="text-center text-xl md:text-2xl lg:text-[1.75rem] font-black uppercase tracking-[0.04em] text-zinc-900">
          Present all feature&apos;s and platforms:
        </h2>

        <div className="mt-6 md:mt-8 flex flex-col gap-3 md:gap-4">
          {/* Row 1: 2fr 1fr 1fr 1fr */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-[2fr_1fr_1fr_1fr] gap-3 md:gap-4 md:h-[210px]">
            {ROW_1.map((tile) => (
              <FeatureCard key={tile.title} tile={tile} />
            ))}
          </div>

          {/* Row 2: 1fr 2fr 2fr */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-[1fr_2fr_2fr] gap-3 md:gap-4 md:h-[210px]">
            {ROW_2.map((tile) => (
              <FeatureCard key={tile.title} tile={tile} />
            ))}
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <Link
            to="/platforms"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
          >
            View All Features
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FeaturesPlatformsGrid;
