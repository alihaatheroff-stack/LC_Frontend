import { useEffect, useState } from "react";
import { BadgeCheck, Inbox, Lock, MessageSquare, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

const ACK_ITEMS = [
  {
    icon: Inbox,
    title: "Confirmation Details:",
    body: "You will receive a confirmation via your chosen method (SMS/Email).",
  },
  {
    icon: RefreshCw,
    title: "Change Confirmation:",
    body: "Any updates to your pledge will be re-confirmed.",
  },
  {
    icon: MessageSquare,
    title: "Notification:",
    body: "You will always receive a message with your current pledge details.",
  },
  {
    icon: Lock,
    title: "Secure Record Keeping:",
    body: "All data is saved securely by LC.",
  },
] as const;

function formatTime(date: Date) {
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

function formatSubmissionDate(date: Date) {
  return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
}

type PledgeConfirmationSectionProps = {
  onSubmit?: () => void;
  submitDisabled?: boolean;
};

/** Confirmation & acknowledgement — sits below Pledge Form */
const PledgeConfirmationSection = ({
  onSubmit,
  submitDisabled = false,
}: PledgeConfirmationSectionProps) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="w-full space-y-5 px-4 py-5 md:px-6 text-left border-t border-zinc-200">
      <div className="space-y-4">
        <div className="text-left">
          <h4 className="inline-flex items-center gap-2 text-base font-bold uppercase tracking-wide underline underline-offset-4 decoration-2">
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-600 text-white">
              <BadgeCheck className="h-4 w-4" aria-hidden />
            </span>
            Confirmation &amp; Acknowledgement
          </h4>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            [ Joining LC&apos;s Movement – Here is my Pledge ]
          </p>
        </div>

        <ol className="space-y-2.5">
          {ACK_ITEMS.map((item, index) => {
            const Icon = item.icon;
            return (
              <li key={item.title} className="flex items-start gap-2 text-sm text-zinc-800 leading-relaxed">
                <span className="shrink-0 font-medium text-zinc-900 tabular-nums w-4 text-right">
                  {index + 1}.
                </span>
                <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
                <span>
                  <span className="font-semibold text-zinc-900">{item.title}</span> {item.body}
                </span>
              </li>
            );
          })}
        </ol>

        <div className="pt-2 space-y-1 text-center text-sm text-zinc-700">
          <p className="italic">&ldquo;The flesh is weak, but the Spirit is willing.&rdquo;</p>
          <p>👣 Walk by faith, 🚫 not by 👀 sight.</p>
        </div>

        <div className="pt-3 flex items-center gap-3 sm:gap-4">
          <p className="flex-1 shrink-0 text-xs font-semibold uppercase tracking-[0.12em] text-zinc-600">
            Time: {formatTime(now)}
          </p>
          <Button
            type="button"
            size="lg"
            disabled={submitDisabled}
            className="min-w-[10.4rem] sm:min-w-[13rem] translate-x-4 sm:translate-x-6 h-11 rounded-md bg-primary px-8 text-sm font-bold uppercase tracking-[0.14em] text-white shadow-[0_6px_18px_rgba(0,0,0,0.18)] ring-1 ring-primary/30 transition-all duration-200 hover:bg-primary/90 hover:shadow-[0_8px_24px_rgba(0,0,0,0.22)] disabled:shadow-none disabled:opacity-45"
            onClick={onSubmit}
          >
            Submit
          </Button>
          <p className="flex-1 shrink-0 text-xs font-semibold uppercase tracking-[0.12em] text-zinc-600 text-right">
            Date of Submission: {formatSubmissionDate(now)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default PledgeConfirmationSection;
