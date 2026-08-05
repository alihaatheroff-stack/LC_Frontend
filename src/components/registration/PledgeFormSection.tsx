import { useState } from "react";
import { Link } from "react-router-dom";
import { FilePenLine } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";

const underlineInputClass =
  "h-7 min-w-0 flex-1 rounded-none border-0 border-b-2 border-zinc-400 bg-transparent px-1 shadow-none focus-visible:ring-0 focus-visible:border-zinc-700";

const LEGAL_LINKS = [
  { id: "terms", label: "I have read and agreed to Terms Of Service", to: "/terms" },
  { id: "rules", label: "I have read and agreed to Rule's", to: "/rules" },
  { id: "privacy", label: "I have read and agreed to Privacy Policy", to: "/privacy" },
  {
    id: "all",
    label: "I have read and agreed to Terms of Service, Rules, Privacy Policy.",
    to: "/legal",
  },
] as const;

const POSITION_OPTIONS = [
  { id: "ceo", label: "Chief Executive Officer (CEO)" },
  { id: "cto", label: "Chief Technology Officer (CTO)" },
  { id: "president", label: "President" },
  { id: "treasury", label: "Treasury" },
  { id: "executive", label: "Executive" },
  { id: "council", label: "Council" },
  { id: "staff", label: "Staff:" },
  { id: "doctrinal", label: "Doctrinal Leader" },
  { id: "counselor", label: "Counselor" },
  { id: "investor", label: "Investor" },
] as const;

const GEOGRAPHY_OPTIONS = [
  { id: "intl-hq", label: "International Headquarters" },
  { id: "country", label: "Country" },
  { id: "state", label: "State" },
  { id: "region", label: "Region" },
  { id: "county", label: "County" },
  { id: "city", label: "City" },
  { id: "cdp", label: "CDP" },
] as const;

const UnderlineField = ({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) => (
  <div className="grid grid-cols-[minmax(0,11.5rem)_1fr] sm:grid-cols-[minmax(0,14rem)_1fr] items-center gap-x-2 min-w-0 w-full">
    <Label className="text-sm whitespace-nowrap text-left justify-self-start">{label}</Label>
    <Input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder=""
      className={underlineInputClass}
    />
  </div>
);

/** Legal disclosures + pledge form — sits below Soul/Tithe columns */
const PledgeFormSection = () => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mailingAddress, setMailingAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [church, setChurch] = useState("");
  const [commitmentDate, setCommitmentDate] = useState("");
  const [signature, setSignature] = useState("");
  const [formDate, setFormDate] = useState("");
  const [legalChecked, setLegalChecked] = useState<Record<string, boolean>>({});
  const [positionChecked, setPositionChecked] = useState<Record<string, boolean>>({});
  const [geographyChecked, setGeographyChecked] = useState<Record<string, boolean>>({});

  const toggleLegal = (id: string) => {
    setLegalChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const togglePosition = (id: string) => {
    setPositionChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleGeography = (id: string) => {
    setGeographyChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="w-full space-y-5 px-4 py-5 md:px-6 text-left">
      <div className="w-full rounded-lg border-2 border-zinc-300 bg-white px-4 py-4 shadow-sm space-y-3">
        <p className="text-base md:text-lg font-bold uppercase tracking-[0.08em] text-zinc-900 text-center">
          Board of Directors
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          <div className="space-y-2.5">
            <p className="text-sm md:text-base font-semibold text-zinc-900">
              Position <span className="text-red-600">*</span>
            </p>
            <div className="space-y-2">
              {POSITION_OPTIONS.map((opt) => (
                <div key={opt.id} className="flex items-center gap-2.5">
                  <Checkbox
                    id={`position-${opt.id}`}
                    checked={!!positionChecked[opt.id]}
                    onCheckedChange={() => togglePosition(opt.id)}
                    className="shrink-0 rounded-none"
                  />
                  <Label
                    htmlFor={`position-${opt.id}`}
                    className="text-sm font-normal cursor-pointer leading-tight"
                  >
                    {opt.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-2.5">
            <p className="text-sm md:text-base font-semibold text-zinc-900">
              Geography <span className="text-red-600">*</span>
            </p>
            <div className="space-y-2">
              {GEOGRAPHY_OPTIONS.map((opt) => (
                <div key={opt.id} className="flex items-center gap-2.5">
                  <Checkbox
                    id={`geography-${opt.id}`}
                    checked={!!geographyChecked[opt.id]}
                    onCheckedChange={() => toggleGeography(opt.id)}
                    className="shrink-0 rounded-none"
                  />
                  <Label
                    htmlFor={`geography-${opt.id}`}
                    className="text-sm font-normal cursor-pointer leading-tight"
                  >
                    {opt.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-semibold text-foreground text-left">Legal Disclosures:</p>
        <div className="space-y-2">
          {LEGAL_LINKS.map((item) => (
            <div key={item.id} className="flex items-center gap-2.5">
              <Checkbox
                id={`legal-${item.id}`}
                checked={!!legalChecked[item.id]}
                onCheckedChange={() => toggleLegal(item.id)}
                className="shrink-0 rounded-none"
              />
              <Link
                to={item.to}
                className="text-sm underline underline-offset-2 hover:text-primary"
              >
                {item.label}
              </Link>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4 text-left">
        <div className="text-left">
          <h4 className="inline-flex items-center gap-2 text-base font-bold uppercase tracking-wide underline underline-offset-4 decoration-2">
            <FilePenLine className="h-5 w-5 shrink-0" />
            Pledge Form
          </h4>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed text-left">
            By signing, I choose to be part of a global revival led by Jesus Christ. I stand with
            Jesus Network.
          </p>
        </div>

        <div className="space-y-2.5 text-left w-full">
          <p className="text-sm font-semibold text-left">Personal Information:</p>
          <div className="space-y-2.5 w-full">
            <UnderlineField label="Full Name:" value={fullName} onChange={setFullName} />
            <UnderlineField label="Email Address:" value={email} onChange={setEmail} type="email" />
            <UnderlineField
              label="Mailing Address:"
              value={mailingAddress}
              onChange={setMailingAddress}
            />
            <UnderlineField
              label="Phone Number (Optional):"
              value={phone}
              onChange={setPhone}
              type="tel"
            />
            <UnderlineField
              label="Church/Denomination (Optional):"
              value={church}
              onChange={setChurch}
            />
            <UnderlineField
              label="Date of Commitment:"
              value={commitmentDate}
              onChange={setCommitmentDate}
            />
          </div>

          <div className="space-y-2.5 pt-1 w-full">
            <UnderlineField label="Signature:" value={signature} onChange={setSignature} />
            <UnderlineField label="Date:" value={formDate} onChange={setFormDate} />
          </div>
        </div>

        <p className="text-xs text-muted-foreground leading-relaxed text-left">
          Agreement copies will be sent to your e-mail and accessible at your profile available for
          review at{" "}
          <a
            href="https://www.jesus-network.com"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2 hover:text-primary"
          >
            www.Jesus-Network.com
          </a>{" "}
          website.
        </p>
      </div>
    </div>
  );
};

export default PledgeFormSection;
