import { Link } from "react-router-dom";
import { Coins, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";

type LivePledgeActionsProps = {
  onPledge?: () => void;
  /** Internal route for Live; falls back to external Life Coordination URL */
  liveTo?: string;
};

const baseClassName =
  "group h-11 flex-1 w-full rounded-md border-2 bg-transparent font-bold shadow-none transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99]";

const liveClassName = `${baseClassName} border-primary text-primary hover:bg-primary/[0.06] hover:border-primary hover:text-primary`;

const pledgeClassName = `${baseClassName} border-zinc-900 text-zinc-900 hover:bg-zinc-900/[0.05] hover:border-zinc-900 hover:text-zinc-900`;

const labelClassName =
  "text-[11px] md:text-xs uppercase tracking-[0.2em] font-extrabold";

const LiveContent = () => (
  <span className="inline-flex items-center justify-center gap-2.5">
    <span className="relative flex h-2 w-2 shrink-0">
      <span className="absolute inline-flex h-full w-full rounded-full bg-primary/70 animate-ping" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
    </span>
    <Radio className="h-4 w-4 opacity-85 transition-transform duration-200 group-hover:scale-105" />
    <span className={labelClassName}>
      Live<span className="tracking-normal">:</span>
    </span>
  </span>
);

const PledgeContent = () => (
  <span className="inline-flex items-center justify-center gap-2.5">
    <Coins className="h-4 w-4 opacity-85 transition-transform duration-200 group-hover:scale-105" />
    <span className={labelClassName}>
      Pledge<span className="tracking-normal">:</span>
    </span>
  </span>
);

export const LivePledgeActions = ({ onPledge, liveTo }: LivePledgeActionsProps) => (
  <div className="mt-4 md:mt-5 flex flex-col sm:flex-row items-stretch justify-stretch gap-2.5 md:gap-3 w-full">
    <Button asChild size="lg" className={liveClassName}>
      {liveTo ? (
        <Link to={liveTo}>
          <LiveContent />
        </Link>
      ) : (
        <a
          href="https://www.lifecoordination.com"
          target="_blank"
          rel="noreferrer"
        >
          <LiveContent />
        </a>
      )}
    </Button>

    {onPledge ? (
      <Button type="button" size="lg" onClick={onPledge} className={pledgeClassName}>
        <PledgeContent />
      </Button>
    ) : (
      <Button asChild size="lg" className={pledgeClassName}>
        <Link to="/pledge">
          <PledgeContent />
        </Link>
      </Button>
    )}
  </div>
);
