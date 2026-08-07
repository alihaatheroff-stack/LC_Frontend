import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface FieldTooltipData {
  text: string;
  faqLink?: string;
}

interface FieldTooltipRow {
  field_key: string;
  tooltip_text: string;
  faq_link: string | null;
}

// Map field_key to its Q&A page slug
const AUTO_FAQ_MAP: Record<string, string> = {
  email: "why-email-needed",
  age_group: "age-group",
  marital_status: "marital-status",
  doctrine: "doctrine",
  economic_class: "economic-class",
  maturity_level: "maturity-level",
  current_state: "current-state",
  family_status: "family-status",
  denomination: "denomination",
  spiritual_background: "spiritual-background",
  full_name: "full-name",
  date_of_birth: "date-of-birth",
  password: "password",
  phone: "phone",
  nationality: "nationality",
  bible_version: "bible-version",
  bible_familiarity: "bible-familiarity",
};

const FALLBACK_TOOLTIPS: Record<string, Record<string, FieldTooltipData>> = {
  registration: {
    email: { text: "We'll never share your email. Used for login and important updates.", faqLink: "why-email-needed" },
    age_group: { text: "Used to personalize content for your life stage.", faqLink: "age-group" },
    marital_status: { text: "Helps us match you with relevant content and community.", faqLink: "marital-status" },
    doctrine: { text: "We respect your beliefs. Content will align with your tradition.", faqLink: "doctrine" },
    economic_class: { text: "Keeps guidance relevant to your situation. Private and optional.", faqLink: "economic-class" },
    maturity_level: { text: "Helps us tailor spiritual content to your journey.", faqLink: "maturity-level" },
    current_state: { text: "Lets us understand where you are right now so we can help.", faqLink: "current-state" },
    family_status: { text: "Helps connect you with the right family-oriented resources.", faqLink: "family-status" },
    denomination: { text: "Used to align content with your specific tradition.", faqLink: "denomination" },
    spiritual_background: { text: "Helps us understand your faith journey so far.", faqLink: "spiritual-background" },
    full_name: { text: "Your legal name for identity verification purposes.", faqLink: "full-name" },
    date_of_birth: { text: "Required for age verification and age-appropriate content.", faqLink: "date-of-birth" },
    password: { text: "Choose a strong password to keep your account secure.", faqLink: "password" },
    phone: { text: "Optional. Used for account recovery and notifications.", faqLink: "phone" },
    nationality: { text: "Helps us connect you with local resources and community.", faqLink: "nationality" },
    bible_version: { text: "We'll default to your preferred translation across all platforms.", faqLink: "bible-version" },
    bible_familiarity: { text: "Helps us suggest the right level of Bible study content.", faqLink: "bible-familiarity" },
  },
};

export function useFieldTooltips(pageKey: string) {
  const [tooltips, setTooltips] = useState<Record<string, FieldTooltipData>>(
    FALLBACK_TOOLTIPS[pageKey] || {}
  );

  useEffect(() => {
    supabase
      .from("field_tooltips")
      .select("field_key, tooltip_text, faq_link")
      .eq("page_key", pageKey)
      .eq("is_active", true)
      .then(({ data }) => {
        if (data && data.length > 0) {
          const map: Record<string, FieldTooltipData> = {};
          (data as FieldTooltipRow[]).forEach((t) => {
            map[t.field_key] = {
              text: t.tooltip_text,
              faqLink: t.faq_link || AUTO_FAQ_MAP[t.field_key] || undefined,
            };
          });
          setTooltips((prev) => ({ ...prev, ...map }));
        }
      });
  }, [pageKey]);

  return tooltips;
}
