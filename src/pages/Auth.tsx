import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import {
  LogIn,
  UserPlus,
  KeyRound,
  ArrowLeft,
  Lock,
  Code,
  FlaskConical,
  Eye,
  EyeOff,
  AlertTriangle,
} from "lucide-react";
import { TestSignUp } from "@/components/auth/TestSignUp";
import { MainLayout } from "@/components/layout/MainLayout";

const Auth = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [view, setView] = useState<
    "choice" | "signin" | "forgot-password" | "reset-password" | "test-signup"
  >("choice");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);

  // Check journey status and redirect accordingly
  const checkJourneyStatus = async (userId: string) => {
    try {
      const { data: journeyData, error } = await supabase
        .from("user_journey")
        .select("is_complete")
        .eq("user_id", userId)
        .maybeSingle();

      if (error) {
        console.error("Error checking journey:", error);
        // navigate("/journey");
        return;
      }

      // If no journey row exists, create one and redirect to journey
      if (!journeyData) {
        await supabase.from("user_journey").insert({
          user_id: userId,
          current_step: 1,
          responses: {},
          is_complete: false,
        });
        // navigate("/journey");
        return;
      }

      // If journey is not complete, redirect to journey
      if (!journeyData.is_complete) {
        // navigate("/journey");
        return;
      }

      // Journey is complete — shared landing for all users
      navigate("/v1welcome");
    } catch (err) {
      console.error("Journey check error:", err);
      // navigate("/journey");
    }
  };

  // Check for password reset flow on mount
  useEffect(() => {
    const checkResetFlow = async () => {
      // Check URL hash for recovery token (Supabase uses hash fragments)
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      const type = hashParams.get("type");
      const accessToken = hashParams.get("access_token");

      if (type === "recovery" && accessToken) {
        setView("reset-password");
      } else if (searchParams.get("reset") === "true") {
        setView("reset-password");
      }
    };

    checkResetFlow();

    // Listen for auth state changes (handles the recovery event)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") {
        setView("reset-password");
      }
    });

    return () => subscription.unsubscribe();
  }, [searchParams, navigate]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const cleanEmail = email.trim().toLowerCase();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error) {
        if (error.message?.toLowerCase().includes("invalid")) {
          throw new Error(
            "Invalid email or password. Check spelling and caps lock, or use Forgot password.",
          );
        }
        if (error.message?.toLowerCase().includes("confirm")) {
          throw new Error(
            "Your email isn't confirmed yet. Please check your inbox.",
          );
        }
        throw error;
      }

      toast.success("Welcome back!");
      navigate("/v1welcome");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter your email address");
      return;
    }
    setLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) throw error;

      toast.success("Password reset email sent! Check your inbox.");
      setView("signin");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: password,
      });

      if (error) throw error;

      toast.success("Password updated successfully! You can now sign in.");
      setPassword("");
      setConfirmPassword("");
      setView("signin");

      // Clear the hash from URL
      window.history.replaceState(null, "", "/auth");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Test Sign Up form
  if (view === "test-signup") {
    return (
      <MainLayout>
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
          <div className="w-full max-w-md">
            <TestSignUp />
            <Button
              variant="ghost"
              onClick={() => setView("choice")}
              className="w-full mt-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </div>
        </div>
      </MainLayout>
    );
  }

  // Reset Password form (after clicking email link)
  if (view === "reset-password") {
    return (
      <MainLayout>
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="w-5 h-5" />
                Set New Password
              </CardTitle>
              <CardDescription>Enter your new password below</CardDescription>
            </CardHeader>
            <form onSubmit={handleResetPassword}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="new-password">New Password</Label>
                  <Input
                    id="new-password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm Password</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Updating..." : "Update Password"}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      </MainLayout>
    );
  }

  // Choice screen - Sign In or Register
  if (view === "choice") {
    return (
      <MainLayout>
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
          <Card className="w-full max-w-lg">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">
                Welcome to Life Coordination
              </CardTitle>
              <CardDescription>
                Sign in to your account or create a new one
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                onClick={() => setView("signin")}
                variant="outline"
                className="w-full h-20 flex items-center justify-start gap-4 px-6"
              >
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <LogIn className="w-6 h-6 text-primary" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-foreground">Sign In</p>
                  <p className="text-sm text-muted-foreground">
                    Access your existing account
                  </p>
                </div>
              </Button>

              <Button
                onClick={() => navigate("/auth/register-extended")}
                variant="outline"
                className="w-full h-20 flex items-center justify-start gap-4 px-6"
              >
                <div className="w-12 h-12 rounded-lg bg-green-500/10 flex items-center justify-center">
                  <UserPlus className="w-6 h-6 text-green-600" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-foreground">Register</p>
                  <p className="text-sm text-muted-foreground">
                    Create a new account
                  </p>
                </div>
              </Button>

              <Button
                onClick={() => setView("test-signup")}
                variant="outline"
                className="w-full h-16 flex items-center justify-start gap-4 px-6 border-dashed border-blue-500/50 bg-blue-500/5 hover:bg-blue-500/10"
              >
                <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                  <FlaskConical className="w-5 h-5 text-blue-600" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-foreground">Test Sign Up</p>
                  <p className="text-xs text-muted-foreground">
                    Test Supabase connection
                  </p>
                </div>
              </Button>
            </CardContent>
            <CardFooter className="justify-center">
              <Button
                onClick={() => setView("forgot-password")}
                variant="link"
                className="text-muted-foreground underline hover:text-primary"
              >
                Forgot Password?
              </Button>
            </CardFooter>
          </Card>
        </div>
      </MainLayout>
    );
  }

  // Forgot Password form
  if (view === "forgot-password") {
    return (
      <MainLayout>
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <KeyRound className="w-5 h-5" />
                Reset Password
              </CardTitle>
              <CardDescription>
                Enter your email address and we'll send you a link to reset your
                password
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleForgotPassword}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="reset-email">Email</Label>
                  <Input
                    id="reset-email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Sending..." : "Send Reset Link"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setView("choice")}
                  className="w-full"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      </MainLayout>
    );
  }

  // Sign In form
  return (
    <MainLayout>
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Welcome Back</CardTitle>
            <CardDescription>Sign in to your account</CardDescription>
          </CardHeader>
          <form onSubmit={handleSignIn}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Button
                    type="button"
                    variant="link"
                    className="px-0 h-auto text-sm text-muted-foreground hover:text-primary"
                    onClick={() => setView("forgot-password")}
                  >
                    Forgot password?
                  </Button>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyUp={(e) =>
                      setCapsLockOn(
                        (e as React.KeyboardEvent<HTMLInputElement>).getModifierState?.(
                          "CapsLock",
                        ) ?? false,
                      )
                    }
                    onKeyDown={(e) =>
                      setCapsLockOn(
                        (e as React.KeyboardEvent<HTMLInputElement>).getModifierState?.(
                          "CapsLock",
                        ) ?? false,
                      )
                    }
                    required
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {capsLockOn && (
                  <p className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-500">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Caps Lock is ON
                  </p>
                )}
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
              </Button>
              <Button
                type="button"
                variant="link"
                onClick={() => setView("choice")}
                className="w-full"
              >
                ← Back to options
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </MainLayout>
  );
};

export default Auth;
