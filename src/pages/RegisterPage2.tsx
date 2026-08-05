import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Slider } from "@/components/ui/slider";
import { ChevronLeft, ChevronRight, PartyPopper } from "lucide-react";

// ── Question data types ──────────────────────────────────────────────
interface QuestionOption {
  label: string;
  emoji: string;
}

interface Question {
  id: string;
  emoji: string;
  text: string;
  type: "single" | "multi" | "slider" | "text";
  options?: QuestionOption[];
  required?: boolean;
  sliderMin?: number;
  sliderMax?: number;
}

interface Section {
  id: string;
  emoji: string;
  title: string;
  questions: Question[];
}

// ── First 20 MUST questions grouped into accordion sections ──────────
const SECTIONS: Section[] = [
  {
    id: "religion",
    emoji: "📖",
    title: "Religion & Relationship",
    questions: [
      {
        id: "doctrine_selection",
        emoji: "✝️",
        text: "What doctrine or denomination do you identify with?",
        type: "single",
        options: [
          { label: "Apostolic", emoji: "✝️" },
          { label: "Baptist", emoji: "💧" },
          { label: "Catholic", emoji: "⛪" },
          { label: "Faith", emoji: "🙌" },
          { label: "Grace", emoji: "🕊️" },
          { label: "Pentecostal", emoji: "🔥" },
          { label: "Jehovah's Witness", emoji: "📘" },
          { label: "LDS (Mormon)", emoji: "🏛️" },
          { label: "Non-Denominational", emoji: "❤️" },
          { label: "Presbyterian", emoji: "🎓" },
        ],
      },
      {
        id: "suggestion_box",
        emoji: "📮",
        text: "Don't see yours? Submit a suggestion!",
        type: "text",
      },
    ],
  },
  {
    id: "belief",
    emoji: "🙏",
    title: "Belief & Testimony",
    questions: [
      {
        id: "believe_god",
        emoji: "🙏",
        text: "Do you believe in God?",
        type: "single",
        required: true,
        options: [
          { label: "Yes", emoji: "✅" },
          { label: "No", emoji: "❌" },
        ],
      },
      {
        id: "believe_only_god",
        emoji: "🕯️",
        text: "Do you believe in ONLY God?",
        type: "single",
        options: [
          { label: "Yes", emoji: "✅" },
          { label: "No", emoji: "❌" },
        ],
      },
      {
        id: "believe_jesus",
        emoji: "👑",
        text: "Do you believe in Jesus?",
        type: "single",
        required: true,
        options: [
          { label: "Yes", emoji: "✅" },
          { label: "No", emoji: "❌" },
        ],
      },
      {
        id: "testimony",
        emoji: "🎤",
        text: "Do you have a spiritual testimony?",
        type: "single",
        options: [
          { label: "Yes", emoji: "✅" },
          { label: "No", emoji: "❌" },
        ],
      },
    ],
  },
  {
    id: "church",
    emoji: "⛪",
    title: "Church & Role",
    questions: [
      {
        id: "attending_church",
        emoji: "⛪",
        text: "Are you currently attending a church?",
        type: "single",
        options: [
          { label: "Yes", emoji: "✅" },
          { label: "No", emoji: "❌" },
        ],
      },
      {
        id: "church_role",
        emoji: "🪑",
        text: "Choose your role in the church",
        type: "single",
        options: [
          { label: "Priest", emoji: "🕯️" },
          { label: "Bishop", emoji: "👑" },
          { label: "Member", emoji: "👥" },
          { label: "Leader", emoji: "🧭" },
        ],
      },
    ],
  },
  {
    id: "maturity",
    emoji: "📈",
    title: "Doctrinal Maturity",
    questions: [
      {
        id: "maturity_rating",
        emoji: "📊",
        text: "Rate your spiritual maturity (1-10)",
        type: "slider",
        sliderMin: 1,
        sliderMax: 10,
        required: true,
      },
      {
        id: "doctrinal_maturity",
        emoji: "📈",
        text: "Rate your doctrinal maturity (1-10)",
        type: "slider",
        sliderMin: 1,
        sliderMax: 10,
      },
    ],
  },
  {
    id: "faith_journey",
    emoji: "🌱",
    title: "Faith Journey & Deliverance",
    questions: [
      {
        id: "mark_practice",
        emoji: "🙌",
        text: "Do you practice Mark 16:17-18?",
        type: "single",
        options: [
          { label: "Yes", emoji: "✅" },
          { label: "No", emoji: "❌" },
          { label: "Open to the idea", emoji: "🌱" },
        ],
      },
      {
        id: "explore_jesus",
        emoji: "🔍",
        text: "Where are you on your faith journey?",
        type: "single",
        options: [
          { label: "Need to explore Jesus", emoji: "🔍" },
          { label: "Elevate my faith", emoji: "⬆️" },
          { label: "Open to accept Jesus", emoji: "🤍" },
        ],
      },
      {
        id: "healing_interest",
        emoji: "💊",
        text: "Interested in healing testimonies?",
        type: "single",
        options: [
          { label: "Yes", emoji: "✅" },
          { label: "No", emoji: "❌" },
        ],
      },
      {
        id: "tag_for_outreach",
        emoji: "🏷️",
        text: "Tag me for other members to reach out?",
        type: "single",
        options: [
          { label: "Yes", emoji: "✅" },
          { label: "No", emoji: "❌" },
        ],
      },
    ],
  },
];

// ── Helpers ──────────────────────────────────────────────────────────
function totalQuestions(sections: Section[]) {
  return sections.reduce((sum, s) => sum + s.questions.length, 0);
}

function answeredCount(answers: Record<string, any>, sections: Section[]) {
  let count = 0;
  for (const s of sections) {
    for (const q of s.questions) {
      const val = answers[q.id];
      if (val !== undefined && val !== "" && val !== null) count++;
    }
  }
  return count;
}

// ── Component ────────────────────────────────────────────────────────
const RegisterPage2 = () => {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [completedSections, setCompletedSections] = useState<string[]>([]);
  const [showCelebration, setShowCelebration] = useState(false);

  const total = totalQuestions(SECTIONS);
  const answered = answeredCount(answers, SECTIONS);
  const progress = Math.round((answered / total) * 100);

  const setAnswer = useCallback((id: string, value: any) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  }, []);

  const fireConfetti = () => {
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.7 },
      colors: ["#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#a855f7"],
    });
  };

  const handleSectionComplete = (sectionId: string) => {
    if (!completedSections.includes(sectionId)) {
      setCompletedSections((prev) => [...prev, sectionId]);
      fireConfetti();
    }
  };

  const handleFinish = () => {
    confetti({
      particleCount: 200,
      spread: 100,
      origin: { y: 0.5 },
      colors: ["#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#a855f7"],
    });
    setShowCelebration(true);
    setTimeout(() => navigate("/dashboard"), 3000);
  };

  const isSectionAnswered = (section: Section) => {
    return section.questions.every((q) => {
      const val = answers[q.id];
      return val !== undefined && val !== "" && val !== null;
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 via-background to-blue-50 dark:from-background dark:to-background">
      {/* Progress Bar */}
      <div className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b px-4 py-3">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/register")}
              className="gap-1"
            >
              <ChevronLeft className="h-4 w-4" /> Back
            </Button>
            <span className="text-sm font-semibold text-muted-foreground">
              {answered}/{total} answered
            </span>
          </div>
          <Progress value={progress} className="h-3 bg-muted" />
          <p className="text-xs text-center mt-1 text-muted-foreground">
            {progress}% complete — keep going! 🎯
          </p>
        </div>
      </div>

      {/* Celebration overlay */}
      <AnimatePresence>
        {showCelebration && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-md"
          >
            <div className="text-center space-y-4">
              <PartyPopper className="h-20 w-20 mx-auto text-yellow-500 animate-bounce" />
              <h1 className="text-4xl font-bold">🎉 You did it!</h1>
              <p className="text-xl text-muted-foreground">
                Welcome to the family!
              </p>
              <p className="text-sm text-muted-foreground">
                Redirecting to dashboard...
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">
            😇 Let's get to know you better!
          </h1>
          <p className="text-muted-foreground">
            Answer what feels right. Skip anything you're not ready for.
          </p>
        </div>

        <Accordion type="single" collapsible className="space-y-4">
          {SECTIONS.map((section) => {
            const sectionDone = isSectionAnswered(section);
            const isCompleted = completedSections.includes(section.id);

            return (
              <AccordionItem
                key={section.id}
                value={section.id}
                className={cn(
                  "border rounded-2xl overflow-hidden transition-all",
                  sectionDone
                    ? "border-green-400 bg-green-50/50 dark:bg-green-950/20"
                    : "border-border bg-card"
                )}
              >
                <AccordionTrigger className="px-5 py-4 hover:no-underline">
                  <div className="flex items-center gap-3 text-left">
                    <span className="text-2xl">{section.emoji}</span>
                    <span className="text-lg font-semibold">
                      {section.title}
                    </span>
                    {sectionDone && (
                      <span className="ml-2 text-green-500 text-sm font-medium">
                        ✅ Done!
                      </span>
                    )}
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-5 pb-5">
                  <div className="space-y-6">
                    {section.questions.map((q) => (
                      <QuestionCard
                        key={q.id}
                        question={q}
                        value={answers[q.id]}
                        onChange={(val) => setAnswer(q.id, val)}
                      />
                    ))}

                    <div className="flex justify-between items-center pt-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-muted-foreground"
                        onClick={() => {
                          // Skip — mark section as seen but don't require answers
                        }}
                      >
                        ⏩ Skip section
                      </Button>
                      {sectionDone && !isCompleted && (
                        <Button
                          size="sm"
                          className="bg-green-500 hover:bg-green-600 text-white gap-2"
                          onClick={() => handleSectionComplete(section.id)}
                        >
                          🎉 Complete Section
                        </Button>
                      )}
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>

        {/* Finish Button */}
        <div className="mt-8 text-center">
          <Button
            size="lg"
            className="text-lg px-8 py-6 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white shadow-lg gap-2"
            onClick={handleFinish}
          >
            ✅ Submit & Continue <ChevronRight className="h-5 w-5" />
          </Button>
          <p className="text-xs text-muted-foreground mt-2">
            You can always update your answers later
          </p>
        </div>
      </div>
    </div>
  );
};

// ── Question Card ────────────────────────────────────────────────────
function QuestionCard({
  question,
  value,
  onChange,
}: {
  question: Question;
  value: any;
  onChange: (val: any) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-start gap-2">
        <span className="text-xl mt-0.5">{question.emoji}</span>
        <div>
          <p className="text-base font-semibold">
            {question.text}
            {question.required && (
              <span className="text-red-500 ml-1">*</span>
            )}
          </p>
          {!question.required && (
            <span className="text-xs text-muted-foreground">
              ⭐ Optional
            </span>
          )}
        </div>
      </div>

      {question.type === "single" && question.options && (
        <div className="flex flex-wrap gap-2 pl-8">
          {question.options.map((opt) => (
            <motion.button
              key={opt.label}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onChange(opt.label)}
              className={cn(
                "px-4 py-2.5 rounded-xl border-2 text-sm font-medium transition-all min-h-[44px]",
                value === opt.label
                  ? "border-green-500 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 shadow-md"
                  : "border-border bg-card hover:border-primary/50 hover:bg-accent"
              )}
            >
              {opt.emoji} {opt.label}
            </motion.button>
          ))}
        </div>
      )}

      {question.type === "slider" && (
        <div className="pl-8 pr-4 space-y-2">
          <Slider
            value={[value ?? question.sliderMin ?? 1]}
            onValueChange={([v]) => onChange(v)}
            min={question.sliderMin ?? 1}
            max={question.sliderMax ?? 10}
            step={1}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>
              {question.sliderMin ?? 1} — Just beginning
            </span>
            <span className="font-semibold text-foreground">
              {value ?? question.sliderMin ?? 1}
            </span>
            <span>
              {question.sliderMax ?? 10} — Very mature
            </span>
          </div>
        </div>
      )}

      {question.type === "text" && (
        <div className="pl-8">
          <input
            type="text"
            value={value ?? ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Type here..."
            className="w-full rounded-xl border-2 border-border bg-card px-4 py-2.5 text-sm focus:border-primary focus:outline-none min-h-[44px]"
          />
        </div>
      )}
    </div>
  );
}

export default RegisterPage2;
