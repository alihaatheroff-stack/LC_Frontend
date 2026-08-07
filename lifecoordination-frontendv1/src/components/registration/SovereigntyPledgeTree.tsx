import { useMemo } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type PledgeNode = {
  id: string;
  label: string;
  children?: PledgeNode[];
};

/** Nested selection tree from product sovereignty doc */
export const PLEDGE_TREE: PledgeNode[] = [
  {
    id: "features",
    label: "Feature's",
    children: [
      { id: "features-sync", label: "Sync" },
      { id: "features-rag", label: "RAG + PgVector (Personalization & Memorization)" },
      { id: "features-profile", label: "Profile" },
      { id: "features-newsfeed", label: "Newsfeed-Sync" },
      { id: "features-notification", label: "Notification-Sync" },
      { id: "features-messenger", label: "Messenger-Sync" },
      { id: "features-membership", label: "Membership" },
      { id: "features-ads", label: "Revive AdServer" },
      { id: "features-analytics", label: "Analytic's" },
    ],
  },
  {
    id: "system",
    label: "System",
    children: [
      { id: "system-past", label: "Story-Telling (Past)" },
      { id: "system-present", label: "Journaling (Present)" },
      { id: "system-future", label: "Future" },
      { id: "system-coordinator", label: "Coordinator" },
      { id: "system-jitsi", label: "Jitsi" },
      { id: "system-calls", label: "Call's (Google Voice)" },
      { id: "system-omegle", label: "Omegle Clone" },
      { id: "system-ymessenger", label: "Y Messenger Clone" },
      { id: "system-sphere", label: "Sphere" },
    ],
  },
  {
    id: "directory",
    label: "Directory",
    children: [
      { id: "directory-search", label: "Search Engine" },
      { id: "directory-browser", label: "Browser" },
    ],
  },
  {
    id: "career",
    label: "Career",
    children: [
      { id: "career-freelance", label: "Remote Freelance" },
      { id: "career-lifeleverage", label: "LifeLeverage" },
      { id: "career-re", label: "RE Network" },
      { id: "career-employer", label: "Employer Connection's" },
    ],
  },
  {
    id: "outdoor",
    label: "Out-Door",
    children: [
      { id: "outdoor-calendar", label: "Event Calendar" },
      { id: "outdoor-field", label: "Field Trip's" },
      { id: "outdoor-camp", label: "Camp-Hiking" },
      { id: "outdoor-re", label: "Real Estate" },
    ],
  },
  {
    id: "dating",
    label: "Dating",
    children: [
      { id: "dating-pets", label: "Pets, Exotic's" },
      { id: "dating-people", label: "People" },
    ],
  },
  {
    id: "ecommerce",
    label: "E-Commerce",
    children: [
      { id: "ecom-merch", label: "Our Merchandise" },
      {
        id: "ecom-dropship",
        label: "Dropshipper's",
        children: [
          { id: "ecom-ali", label: "AliDropship Plug In" },
          { id: "ecom-shopify", label: "Shopify Plug In" },
        ],
      },
      { id: "ecom-phase", label: "Phase Merchandise" },
      { id: "ecom-tech", label: "Tech" },
      { id: "ecom-ev", label: "E Vehicles" },
      { id: "ecom-mfr", label: "Manufacturers" },
      {
        id: "ecom-suppliers",
        label: "Supplier's",
        children: [
          { id: "ecom-retailers", label: "Retailers" },
          { id: "ecom-food", label: "Food" },
          { id: "ecom-services", label: "Services" },
          { id: "ecom-corps", label: "Corporation's" },
          { id: "ecom-agents", label: "Agent's" },
        ],
      },
      { id: "ecom-memberships", label: "Membership's" },
      { id: "ecom-free", label: "Free" },
      { id: "ecom-used", label: "Used" },
      { id: "ecom-betting", label: "Betting" },
      { id: "ecom-affiliate", label: "Affiliate's" },
      { id: "ecom-multivendor", label: "Multi Vendor" },
      {
        id: "ecom-stores",
        label: "Store's",
        children: [
          { id: "ecom-store-donation", label: "Store Donation" },
          { id: "ecom-appstore", label: "App Store" },
        ],
      },
    ],
  },
  {
    id: "office",
    label: "Office",
    children: [
      { id: "office-docs", label: "Doc Creation" },
      { id: "office-esign", label: "E-Sign" },
      { id: "office-voting", label: "Voting" },
      { id: "office-maps", label: "Map's" },
      { id: "office-note", label: "Note-Sync" },
      { id: "office-calendar", label: "Calendar-Sync" },
      { id: "office-messenger", label: "Messenger-Sync" },
      { id: "office-notif", label: "Notification's-Sync" },
      { id: "office-remote", label: "Remote" },
      { id: "office-crm", label: "CRM" },
      { id: "office-cms", label: "CMS" },
      { id: "office-email", label: "Email" },
      { id: "office-editor", label: "Image and Video Editor" },
    ],
  },
  {
    id: "communications",
    label: "Communications",
    children: [
      { id: "comm-phone", label: "Live Phone and Messaging" },
      { id: "comm-stranger", label: "Meet Stranger (Omegle Alternative)" },
      { id: "comm-rooms", label: "Manually Choose by Room's" },
      { id: "comm-video", label: "Video-Conferencing (Zoom/Google Alternative)" },
      { id: "comm-stream", label: "Stream" },
      { id: "comm-golive", label: "Go-Live" },
      { id: "comm-remote", label: "Remote" },
      { id: "comm-yt", label: "Video (YouTube Alternative)" },
      { id: "comm-automation", label: "Automation's" },
      { id: "comm-software", label: "Software's" },
      { id: "comm-hosting", label: "Hosting" },
      { id: "comm-analytics", label: "Analytic's" },
      { id: "comm-drive", label: "Drive" },
      { id: "comm-gadgets", label: "Gadget's" },
      { id: "comm-cloud", label: "Cloud" },
      { id: "comm-satellite", label: "Satellite and Edge Cloud" },
      { id: "comm-databank", label: "Data-Bank" },
    ],
  },
  { id: "news", label: "New's" },
  { id: "sso", label: "SSO" },
  {
    id: "treasury",
    label: "Treasury",
    children: [
      { id: "treasury-donations", label: "Donation's" },
      { id: "treasury-banking", label: "Banking System" },
    ],
  },
  { id: "seo", label: "SEO" },
];

export function collectLeafIds(node: PledgeNode): string[] {
  if (!node.children?.length) return [node.id];
  return node.children.flatMap(collectLeafIds);
}

export function NestedNode({
  node,
  depth,
  selected,
  onToggle,
  openIds,
  setOpenIds,
  idPrefix = "",
}: {
  node: PledgeNode;
  depth: number;
  selected: Set<string>;
  onToggle: (id: string, checked: boolean, subtree: string[]) => void;
  openIds: Set<string>;
  setOpenIds: (next: Set<string>) => void;
  idPrefix?: string;
}) {
  const hasChildren = !!node.children?.length;
  const leafIds = useMemo(() => collectLeafIds(node), [node]);
  const selectedCount = leafIds.filter((id) => selected.has(id)).length;
  const allSelected = selectedCount === leafIds.length;
  const someSelected = selectedCount > 0 && !allSelected;
  const isOpen = openIds.has(node.id);
  const domId = idPrefix ? `${idPrefix}-${node.id}` : node.id;

  return (
    <div className={cn(depth > 0 && "ml-3 border-l border-zinc-200 pl-3")}>
      <div className="flex items-center gap-2 py-1.5">
        {hasChildren ? (
          <button
            type="button"
            aria-label={isOpen ? "Collapse" : "Expand"}
            onClick={() => {
              const next = new Set(openIds);
              if (isOpen) next.delete(node.id);
              else next.add(node.id);
              setOpenIds(next);
            }}
            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100"
          >
            <ChevronRight
              className={cn("h-4 w-4 transition-transform", isOpen && "rotate-90")}
            />
          </button>
        ) : (
          <span className="inline-block w-6" />
        )}

        <button
          type="button"
          role="checkbox"
          aria-checked={allSelected ? true : someSelected ? "mixed" : false}
          id={domId}
          onClick={() => onToggle(node.id, !allSelected, leafIds)}
          className={cn(
            "relative inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[3px] border-2 transition-colors",
            allSelected
              ? "border-primary bg-primary shadow-[0_0_0_3px_rgba(48,40,138,0.2)]"
              : someSelected
                ? "border-primary bg-primary/5"
                : "border-primary/40 bg-white hover:border-primary hover:bg-primary/5"
          )}
        >
          {allSelected && (
            <svg viewBox="0 0 12 12" className="h-3 w-3 text-white" aria-hidden>
              <path
                d="M2 6.2L4.8 9 10 3"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
          {someSelected && !allSelected && (
            <span
              className="h-2 w-2 rounded-[2px] bg-primary"
              title="Partially selected"
              aria-hidden
            />
          )}
        </button>
        <label
          htmlFor={domId}
          onClick={(e) => {
            e.preventDefault();
            onToggle(node.id, !allSelected, leafIds);
          }}
          className={cn(
            "cursor-pointer select-none text-sm leading-snug",
            depth === 0 ? "font-bold uppercase tracking-wide text-zinc-900" : "font-medium text-zinc-800",
            depth >= 2 && "text-zinc-600 font-normal normal-case tracking-normal"
          )}
        >
          {node.label}
          {hasChildren && selectedCount > 0 && (
            <span className="ml-2 text-[11px] font-semibold text-primary">
              ({selectedCount}/{leafIds.length})
            </span>
          )}
        </label>
      </div>

      {hasChildren && isOpen && (
        <div className="pb-1">
          {node.children!.map((child) => (
            <NestedNode
              key={child.id}
              node={child}
              depth={depth + 1}
              selected={selected}
              onToggle={onToggle}
              openIds={openIds}
              setOpenIds={setOpenIds}
              idPrefix={idPrefix}
            />
          ))}
        </div>
      )}
    </div>
  );
}

type SovereigntyPledgeTreeProps = {
  selected: Set<string>;
  onToggle: (id: string, checked: boolean, subtree: string[]) => void;
  openIds: Set<string>;
  setOpenIds: (next: Set<string>) => void;
  idPrefix?: string;
};

const SovereigntyPledgeTree = ({
  selected,
  onToggle,
  openIds,
  setOpenIds,
  idPrefix = "",
}: SovereigntyPledgeTreeProps) => (
  <div className="rounded-lg border border-zinc-200 bg-zinc-50/60 p-2.5 mt-1.5">
    <p className="mb-2 text-[10px] text-muted-foreground">
      Expand each category to select the feature&apos;s and platforms you want to support.
    </p>
    {PLEDGE_TREE.map((node) => (
      <NestedNode
        key={node.id}
        node={node}
        depth={0}
        selected={selected}
        onToggle={onToggle}
        openIds={openIds}
        setOpenIds={setOpenIds}
        idPrefix={idPrefix}
      />
    ))}
  </div>
);

export default SovereigntyPledgeTree;
