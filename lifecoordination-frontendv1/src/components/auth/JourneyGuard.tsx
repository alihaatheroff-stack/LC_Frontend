import { useEffect, useState, ReactNode } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

interface JourneyGuardProps {
  children: ReactNode;
}

// Pages that don't require journey completion check
const PUBLIC_PATHS = [
  "/",
  "/landing",
  "/welcome",
  "/v1welcome",
  "/auth",
  "/register",
  "/auth/register-extended",
  // "/journey",
  "/system",
  "/system/Demographic",
  "/donation",
];

export const JourneyGuard = ({ children }: JourneyGuardProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  // const [isChecking, setIsChecking] = useState(true);
  // const [isAllowed, setIsAllowed] = useState(false);

  // useEffect(() => {
  //   checkJourneyCompletion();
  // }, [location.pathname]);

  // const checkJourneyCompletion = async () => {
  //   // Skip check for public paths
  //   if (PUBLIC_PATHS.includes(location.pathname)) {
  //     setIsAllowed(true);
  //     setIsChecking(false);
  //     return;
  //   }

  //   try {
  //     const {
  //       data: { user },
  //     } = await supabase.auth.getUser();

  //     // If not logged in, allow (other auth guards will handle redirect)
  //     if (!user) {
  //       setIsAllowed(true);
  //       setIsChecking(false);
  //       return;
  //     }

  //     // Check user_journey table
  //     const { data: journeyData, error } = await supabase
  //       .from("user_journey")
  //       .select("is_complete")
  //       .eq("user_id", user.id)
  //       .maybeSingle();

  //     if (error) {
  //       console.error("Error checking journey:", error);
  //       setIsAllowed(true);
  //       setIsChecking(false);
  //       return;
  //     }

  //     // If no journey row exists, create one and redirect
  //     if (!journeyData) {
  //       console.log("No journey found, creating and redirecting to /journey");
  //       await supabase.from("user_journey").insert({
  //         user_id: user.id,
  //         current_step: 1,
  //         responses: {},
  //         is_complete: false,
  //       });
  //       navigate("/system", { replace: true });
  //       return;
  //     }

  //     // If journey is not complete, redirect
  //     if (!journeyData.is_complete) {
  //       console.log("Journey incomplete, redirecting to /system");
  //       navigate("/system", { replace: true });
  //       return;
  //     }

  //     // Journey is complete, allow access
  //     setIsAllowed(true);
  //   } catch (err) {
  //     console.error("Journey guard error:", err);
  //     setIsAllowed(true);
  //   } finally {
  //     setIsChecking(false);
  //   }
  // };

  // if (isChecking) {
  //   return (
  //     <div className="min-h-screen flex items-center justify-center bg-background">
  //       <div className="text-center">
  //         <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
  //         <p className="text-muted-foreground">Loading...</p>
  //       </div>
  //     </div>
  //   );
  // }

  // if (!isAllowed) {
  //   return null;
  // }

  return <>{children}</>;
};
