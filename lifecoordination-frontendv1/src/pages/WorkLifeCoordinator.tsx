import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import JourneySidebar from "@/components/life-coord/JourneySidebar";
import JourneyResources from "@/components/life-coord/JourneyResources";
import AICounselor from "@/components/life-coord/AICounselor";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { BookOpen, X, MessageCircle, Settings, Users } from "lucide-react";
import Bible from "./Bible";
import { Link } from "react-router-dom";
import { SystemHeader } from "@/components/layout/SystemHeader";

// Map sidebar step IDs to user_journey response keys
const STEP_TO_RESPONSE_KEY: Record<number, string> = {
  1: "current_state",
  15: "doctrinal_maturity",
  2: "wlb_category",
  25: "perspective",
  26: "spirit_assessment",
  27: "soul_assessment",
  28: "body_assessment",
  3: "az_topic",
  4: "sub_category",
  5: "learn",
  6: "instructor",
  7: "bible_foundation",
  8: "step_devotionals",
  9: "series",
  10: "reflections",
  11: "practice",
  12: "periodics",
  13: "sphere",
  14: "accountability",
  16: "advisory_teacher",
  17: "ai_settings",
};

const WorkLifeCoordinator = () => {
  const [selections, setSelections] = useState<{ [key: string]: string }>({});
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [profileData, setProfileData] = useState<any>(null);
  const [bibleOpen, setBibleOpen] = useState(false);
  const [counselorOpen, setCounselorOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchProfile();
    fetchJourneyData();
  }, []);

  const fetchProfile = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      console.log("user", user);
      if (!user) return;

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (error) throw error;
      setProfileData(data);
    } catch (error) {
      console.error("Error fetching profile:", error);
    }
  };

  const fetchJourneyData = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: journeyData, error } = await supabase
        .from("user_journey")
        .select("responses, current_step")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;

      if (journeyData?.responses) {
        const responses = journeyData.responses as Record<string, string>;

        // Restore selections from saved responses
        const restoredSelections: Record<string, string> = {};
        const restoredCompleted: number[] = [];

        Object.entries(STEP_TO_RESPONSE_KEY).forEach(
          ([stepId, responseKey]) => {
            const value = responses[responseKey];
            if (value) {
              restoredSelections[stepId] = value;
              restoredCompleted.push(parseInt(stepId));
            }
          }
        );

        setSelections(restoredSelections);
        setCompletedSteps(restoredCompleted);
      }
    } catch (error) {
      console.error("Error fetching journey data:", error);
    }
  };

  const saveJourneyData = async (newSelections: Record<string, string>) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      // Convert selections to response format (only numeric step keys)
      const responses: Record<string, string> = {};
      Object.entries(newSelections).forEach(([key, value]) => {
        const stepId = parseInt(key, 10);
        if (key !== String(stepId)) return; // skip e.g. "3_suggestion"
        const responseKey = STEP_TO_RESPONSE_KEY[stepId];
        if (responseKey) {
          responses[responseKey] = value;
        }
      });

      const { error } = await supabase.from("user_journey").upsert(
        {
          user_id: user.id,
          responses,
          current_step: Object.keys(newSelections).length,
          is_complete: false,
        },
        { onConflict: "user_id" }
      );

      if (error) throw error;
    } catch (error) {
      console.error("Error saving journey data:", error);
    }
  };

  const handleSelectionChange = async (
    stepId: number,
    value: string,
    subValue?: string
  ) => {
    const newSelections = { ...selections, [stepId.toString()]: value };
    if (stepId === 3 && value === "__anonymous_suggest__") {
      newSelections["3_suggestion"] = subValue ?? "";
    } else if (stepId === 3) {
      delete newSelections["3_suggestion"];
    }
    setSelections(newSelections);

    // Mark step as completed
    if (!completedSteps.includes(stepId)) {
      setCompletedSteps((prev) => [...prev, stepId]);
    }

    // Save to user_journey
    await saveJourneyData(newSelections);

    // Save state to profile if step 1 (current_state)
    if (stepId === 1) {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;

        const { error } = await supabase
          .from("profiles")
          .update({ current_state: value })
          .eq("user_id", user.id);

        if (error) throw error;

        toast({
          title: "State Updated",
          description: `Your current state is now: ${value.toUpperCase()}`,
        });
      } catch (error) {
        console.error("Error updating state:", error);
      }
    }

    // Show toast for selection based on step
    const stepLabels: { [key: number]: string } = {
      15: "Doctrinal Maturity",
      2: "Work Life Balance Category",
      25: "Perspective",
      26: "Spirit Assessment",
      27: "Soul Assessment",
      28: "Body Assessment",
      3: "A-Z Topic",
      4: "Sub-Category",
      17: "AI Setting",
    };

    if (stepId > 1) {
      const description =
        stepId === 3 && value === "__anonymous_suggest__"
          ? "Enter your suggestion below"
          : `${value.replace(/_/g, " ").toUpperCase()} selected`;
      toast({
        title: stepLabels[stepId] || "Selection Saved",
        description,
      });
    }
  };

  return (
    <>
      <div className="flex flex-col min-h-[calc(100vh-4rem)] h-full bg-background">
        {/* <header className="shrink-0 border-b bg-card px-4 py-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 relative">
                <Settings className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-foreground">
                  System
                </h1>
              </div>
            </div>
            <Button variant="ghost" asChild>
              <Link
                to="/system/Demographic"
                className="flex items-center gap-2"
              >
                <Users className="h-4 w-4" />
                Demographics
              </Link>
            </Button>
          </div>
        </header> */}
        <SystemHeader />
        <div className="flex flex-1 min-h-0 relative">
          <JourneySidebar
            selections={selections}
            onSelectionChange={handleSelectionChange}
            completedSteps={completedSteps}
          />
          <JourneyResources
            selections={selections}
            completedSteps={completedSteps}
          />
        </div>
      </div>

      {/* Floating Action Buttons */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col gap-3">
        <Button
          onClick={() => setCounselorOpen(true)}
          className="h-14 w-14 rounded-full shadow-lg bg-purple-600 hover:bg-purple-700"
          size="icon"
          title="AI Counselor"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
        <Button
          onClick={() => setBibleOpen(true)}
          className="h-14 w-14 rounded-full shadow-lg"
          size="icon"
          title="Open Bible"
        >
          <BookOpen className="h-6 w-6" />
        </Button>
      </div>

      {/* AI Counselor Modal */}
      <AICounselor
        isOpen={counselorOpen}
        onClose={() => setCounselorOpen(false)}
        currentStep={completedSteps.length}
        initialCategory={selections["2"]?.toLowerCase()}
      />

      {/* Bible Overlay Sheet */}
      <Sheet open={bibleOpen} onOpenChange={setBibleOpen}>
        <SheetContent
          side="right"
          className="w-full sm:w-[90vw] sm:max-w-[1200px] p-0 overflow-y-auto"
        >
          <SheetHeader className="p-4 border-b flex-row items-center justify-between">
            <SheetTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Bible
            </SheetTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setBibleOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </SheetHeader>
          <div className="h-[calc(100vh-60px)] overflow-y-auto">
            <BibleContent />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
};

// Bible content without navigation wrapper
const BibleContent = () => {
  return <Bible embedded />;
};

export default WorkLifeCoordinator;
