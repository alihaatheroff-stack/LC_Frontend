import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { FieldTooltip } from "@/components/ui/field-tooltip";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import SovereigntyPledgeTree, {
  PLEDGE_TREE,
} from "@/components/registration/SovereigntyPledgeTree";

interface TithePledgeSectionProps {
  sectionNumber: string;
  onSovereigntyChange?: (selectedIds: string[]) => void;
}

const underlineInputClass =
  "h-7 min-w-0 flex-1 rounded-none border-0 border-b-2 border-zinc-400 bg-transparent px-1 shadow-none focus-visible:ring-0 focus-visible:border-zinc-700";

const DEFAULT_TREE_OPEN = () =>
  new Set(PLEDGE_TREE.filter((n) => n.children?.length).map((n) => n.id));

const CircleCheck = ({ checked, onToggle, id }: { checked: boolean; onToggle: () => void; id: string }) => (
  <button
    type="button"
    id={id}
    onClick={onToggle}
    className={`flex items-center justify-center w-5 h-5 shrink-0 rounded-full border-2 transition-colors ${checked ? "border-foreground bg-background" : "border-muted-foreground bg-background"
      }`}
    aria-pressed={checked}
  >
    {checked && (
      <svg className="w-3 h-3 text-foreground" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M2 6l3 3 5-5" />
      </svg>
    )}
  </button>
);

type SovereigntyNestedProps = {
  optionKey: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selected: Set<string>;
  onToggle: (id: string, checked: boolean, subtree: string[]) => void;
  openIds: Set<string>;
  setOpenIds: (next: Set<string>) => void;
};

const SovereigntyNestedDropdown = ({
  optionKey,
  open,
  onOpenChange,
  selected,
  onToggle,
  openIds,
  setOpenIds,
}: SovereigntyNestedProps) => {
  const count = selected.size;

  return (
    <Collapsible open={open} onOpenChange={onOpenChange} className="pl-7 mt-1">
      <div className="flex items-start gap-2">
        <CollapsibleTrigger asChild>
          <button
            type="button"
            className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 mt-0.5"
            aria-label={open ? `Collapse Sovereignty for ${optionKey}` : `Expand Sovereignty for ${optionKey}`}
          >
            <ChevronRight
              className={cn("h-4 w-4 transition-transform", open && "rotate-90")}
            />
          </button>
        </CollapsibleTrigger>
        <div className="flex-1 min-w-0">
          <CollapsibleTrigger asChild>
            <button
              type="button"
              className="text-left text-sm font-medium text-foreground leading-tight pt-0.5 hover:text-primary"
            >
              Sovereignty — (Choose feature or platform)
              {count > 0 && (
                <span className="ml-2 text-[11px] font-semibold text-primary">
                  ({count} selected)
                </span>
              )}
            </button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <SovereigntyPledgeTree
              selected={selected}
              onToggle={onToggle}
              openIds={openIds}
              setOpenIds={setOpenIds}
              idPrefix={optionKey}
            />
          </CollapsibleContent>
        </div>
      </div>
    </Collapsible>
  );
};

const TithePledgeSection = ({
  sectionNumber,
  onSovereigntyChange,
}: TithePledgeSectionProps) => {
  const [selectedTithes, setSelectedTithes] = useState<string[]>([]);
  const [otherAmount, setOtherAmount] = useState("");
  const [codingHours, setCodingHours] = useState("");
  const [codingPlatforms, setCodingPlatforms] = useState("");
  const [codingBackEnd, setCodingBackEnd] = useState("");
  const [codingOther, setCodingOther] = useState("");
  const [otherAssets, setOtherAssets] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState<Record<string, boolean>>({});
  const [selections, setSelections] = useState<Record<string, Set<string>>>({});
  const [treeOpenIds, setTreeOpenIds] = useState<Record<string, Set<string>>>({});

  const toggle = (key: string) => {
    setSelectedTithes((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const titheOptions = [
    { key: "10pct_personal", label: "10% of my last year's earnings (Monthly / Yearly)" },
    { key: "10pct_business", label: "10% of my business's last year's earnings (Monthly / Yearly)" },
    { key: "10pct_company", label: "10% of my company's last year's earnings (Monthly / Yearly)" },
  ];

  const fixedOptions = [
    { key: "1_day", label: "$1/day ($30/month)", withSovereignty: false },
    { key: "5000", label: "$5,000 (Fund an MVP platform)", withSovereignty: true },
    { key: "10,000", label: "$10,000 (Fund a Full-scale platform)", withSovereignty: true },
    { key: "420,000", label: "$420,000 (Fund all 84 MVP platforms)", withSovereignty: true },
    { key: "840,000", label: "$840,000 (Fund all 84 Full-scale platforms)", withSovereignty: true },
  ];

  useEffect(() => {
    if (!onSovereigntyChange) return;
    const ids = Object.entries(selections).flatMap(([optionKey, set]) =>
      Array.from(set).map((id) => `${optionKey}:${id}`)
    );
    onSovereigntyChange(ids);
  }, [selections, onSovereigntyChange]);

  const getSelected = (key: string) => selections[key] ?? new Set<string>();
  const getTreeOpen = (key: string) => treeOpenIds[key] ?? DEFAULT_TREE_OPEN();

  const handleSovereigntyToggle = (
    optionKey: string,
    _id: string,
    checked: boolean,
    subtree: string[]
  ) => {
    setSelections((prev) => {
      const next = new Set(prev[optionKey] ?? []);
      subtree.forEach((leaf) => {
        if (checked) next.add(leaf);
        else next.delete(leaf);
      });
      return { ...prev, [optionKey]: next };
    });
  };

  const setOptionTreeOpenIds = (optionKey: string, next: Set<string>) => {
    setTreeOpenIds((prev) => ({ ...prev, [optionKey]: next }));
  };

  const setOptionDropdownOpen = (optionKey: string, open: boolean) => {
    setDropdownOpen((prev) => ({ ...prev, [optionKey]: open }));
    if (open) {
      setTreeOpenIds((prev) =>
        prev[optionKey] ? prev : { ...prev, [optionKey]: DEFAULT_TREE_OPEN() }
      );
    }
  };

  return (
    <Card className="flex flex-col border-0 shadow-none rounded-none bg-transparent">
      <CardHeader className="shrink-0">
        <CardTitle className="flex items-center justify-between w-full">
          <span className="flex items-center gap-2">🙏 {sectionNumber}. Tithe Pledge</span>
          <FieldTooltip text="Your tithe pledge helps fund the 2.4B+ Disciple Movement — choose financial, skills, or asset commitments." faqLink="tithe-pledge" />
        </CardTitle>
        <CardDescription>
          Pledge; to pledge, Join 2.4B+ Disciple Movement
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6 pb-2">
        <div className="space-y-6">
          <div className="space-y-3">
            <Label className="text-base font-semibold">Pledge Amount (Choose One or More):</Label>

            <p className="text-sm font-medium text-muted-foreground">Tithing Commitment:</p>
            <div className="space-y-2 pl-2">
              {titheOptions.map((opt) => (
                <div key={opt.key} className="flex items-start gap-2">
                  <CircleCheck
                    id={`tithe-${opt.key}`}
                    checked={selectedTithes.includes(opt.key)}
                    onToggle={() => toggle(opt.key)}
                  />
                  <Label
                    htmlFor={`tithe-${opt.key}`}
                    className="text-sm cursor-pointer leading-tight pt-0.5"
                    onClick={() => toggle(opt.key)}
                  >
                    {opt.label}
                  </Label>
                </div>
              ))}
              <p className="text-[10px] text-muted-foreground italic pl-7">
                AI suggestion: based on your profile, calculate your personalized tithe commitment.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-medium text-muted-foreground">Fixed Amount:</p>
            <div className="space-y-2 pl-2">
              {fixedOptions.map((opt) => (
                <div key={opt.key}>
                  <div className="flex items-start gap-2">
                    <CircleCheck
                      id={`tithe-${opt.key}`}
                      checked={selectedTithes.includes(opt.key)}
                      onToggle={() => toggle(opt.key)}
                    />
                    <Label
                      htmlFor={`tithe-${opt.key}`}
                      className="text-sm cursor-pointer leading-tight pt-0.5"
                      onClick={() => toggle(opt.key)}
                    >
                      {opt.label}
                    </Label>
                  </div>
                  {opt.withSovereignty && (
                    <SovereigntyNestedDropdown
                      optionKey={opt.key}
                      open={!!dropdownOpen[opt.key]}
                      onOpenChange={(open) => setOptionDropdownOpen(opt.key, open)}
                      selected={getSelected(opt.key)}
                      onToggle={(id, checked, subtree) =>
                        handleSovereigntyToggle(opt.key, id, checked, subtree)
                      }
                      openIds={getTreeOpen(opt.key)}
                      setOpenIds={(next) => setOptionTreeOpenIds(opt.key, next)}
                    />
                  )}
                </div>
              ))}

              <div>
                <div className="flex items-start gap-2">
                  <CircleCheck
                    id="tithe-other-amount"
                    checked={selectedTithes.includes("other_amount")}
                    onToggle={() => toggle("other_amount")}
                  />
                  <div className="flex items-center gap-1.5 flex-1 min-w-0">
                    <Label className="text-sm whitespace-nowrap shrink-0">Other: $</Label>
                    <Input
                      value={otherAmount}
                      onChange={(e) => {
                        setOtherAmount(e.target.value);
                        if (!selectedTithes.includes("other_amount")) toggle("other_amount");
                      }}
                      placeholder=""
                      className={underlineInputClass}
                    />
                  </div>
                </div>
                <SovereigntyNestedDropdown
                  optionKey="other_amount"
                  open={!!dropdownOpen.other_amount}
                  onOpenChange={(open) => setOptionDropdownOpen("other_amount", open)}
                  selected={getSelected("other_amount")}
                  onToggle={(id, checked, subtree) =>
                    handleSovereigntyToggle("other_amount", id, checked, subtree)
                  }
                  openIds={getTreeOpen("other_amount")}
                  setOpenIds={(next) => setOptionTreeOpenIds("other_amount", next)}
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-medium text-muted-foreground">Coding/Programming:</p>
            <div className="space-y-2 pl-2">
              <div className="flex items-start gap-2">
                <CircleCheck
                  id="tithe-coding"
                  checked={selectedTithes.includes("coding")}
                  onToggle={() => toggle("coding")}
                />
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <Label className="text-sm whitespace-nowrap shrink-0">I pledge</Label>
                      <Input
                        value={codingHours}
                        onChange={(e) => {
                          setCodingHours(e.target.value);
                          if (!selectedTithes.includes("coding")) toggle("coding");
                        }}
                        placeholder=""
                        className={underlineInputClass}
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Label className="text-sm whitespace-nowrap shrink-0 invisible select-none" aria-hidden>
                        I pledge
                      </Label>
                      <Input
                        value={codingHours}
                        onChange={(e) => {
                          setCodingHours(e.target.value);
                          if (!selectedTithes.includes("coding")) toggle("coding");
                        }}
                        placeholder=""
                        aria-label="Coding hours (underline)"
                        className={underlineInputClass}
                      />
                    </div>
                    <span className="text-sm block">hours of my coding/programming skills.</span>
                    <div className="flex items-center gap-1.5">
                      <Label className="text-sm whitespace-nowrap shrink-0">Details:</Label>
                      <Input
                        value={codingHours}
                        onChange={(e) => {
                          setCodingHours(e.target.value);
                          if (!selectedTithes.includes("coding")) toggle("coding");
                        }}
                        placeholder=""
                        aria-label="Coding hours (details)"
                        className={underlineInputClass}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Label className="text-sm whitespace-nowrap shrink-0">Platform(s):</Label>
                    <Input
                      value={codingPlatforms}
                      onChange={(e) => setCodingPlatforms(e.target.value)}
                      placeholder=""
                      className={underlineInputClass}
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Label className="text-sm whitespace-nowrap shrink-0">Back-End:</Label>
                    <Input
                      value={codingBackEnd}
                      onChange={(e) => setCodingBackEnd(e.target.value)}
                      placeholder=""
                      className={underlineInputClass}
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Label className="text-sm whitespace-nowrap shrink-0">Other (Ex. Innovative for BOC):</Label>
                    <Input
                      value={codingOther}
                      onChange={(e) => setCodingOther(e.target.value)}
                      placeholder=""
                      className={underlineInputClass}
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground italic">
                    AI suggestion: based on your profile, calculate your personalized tithe commitment.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-medium text-muted-foreground">Other:</p>
            <div className="space-y-2 pl-2">
              <div className="flex items-start gap-2">
                <CircleCheck
                  id="tithe-other-assets"
                  checked={selectedTithes.includes("other_assets")}
                  onToggle={() => toggle("other_assets")}
                />
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <Label className="text-sm whitespace-nowrap shrink-0">
                      I pledge other assets (e.g., car, house). Details:
                    </Label>
                    <Input
                      value={otherAssets}
                      onChange={(e) => {
                        setOtherAssets(e.target.value);
                        if (!selectedTithes.includes("other_assets")) toggle("other_assets");
                      }}
                      placeholder=""
                      className={underlineInputClass}
                    />
                  </div>
                  <Input
                    value={otherAssets}
                    onChange={(e) => {
                      setOtherAssets(e.target.value);
                      if (!selectedTithes.includes("other_assets")) toggle("other_assets");
                    }}
                    placeholder=""
                    aria-label="Other assets details (underline)"
                    className="h-7 w-full rounded-none border-0 border-b-2 border-zinc-400 bg-transparent px-1 shadow-none focus-visible:ring-0 focus-visible:border-zinc-700"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default TithePledgeSection;
