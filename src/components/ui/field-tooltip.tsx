import { Info } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface FieldTooltipProps {
  text: string;
  faqLink?: string;
}

export const FieldTooltip = ({ text, faqLink }: FieldTooltipProps) => {
  const navigate = useNavigate();

  if (!text) return null;

  // Auto-generate slug from field key pattern if no explicit faqLink
  const resolvedLink = faqLink || null;

  const handleReadMore = (e: React.MouseEvent) => {
    e.preventDefault();
    const slug = resolvedLink || "what-is-life-coordination";
    navigate(`/faq#question-${slug}`);
    setTimeout(() => {
      const el = document.getElementById(`question-${slug}`);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            className="inline-flex items-center justify-center w-4 h-4 rounded-full text-muted-foreground hover:text-foreground transition-colors ml-1"
            aria-label="More info"
          >
            <Info className="w-3.5 h-3.5" />
          </button>
        </TooltipTrigger>
        <TooltipContent
          side="top"
          className="bg-foreground text-background rounded-lg px-3 py-2 text-xs max-w-[250px] shadow-lg"
        >
          <span>{text}</span>
          <button
            type="button"
            onClick={handleReadMore}
            className="block mt-1 text-[11px] underline text-white hover:text-white transition-colors cursor-pointer"
          >
            Read More
          </button>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
