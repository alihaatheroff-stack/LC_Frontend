import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User as UserIcon,
  LayoutDashboard,
  MessageCircle,
  Bell,
  Video,
  Info,
  LogIn,
  LogOut,
  ChevronDown,
  MoreHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { SYSTEM_FEATURES } from "./systemFeatures";

export const V1SystemPublicHeader = () => {
  const navigate = useNavigate();
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [username, setUsername] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!active) return;
      if (!session) {
        setAuthed(false);
        setUsername(null);
        return;
      }
      setAuthed(true);
      const { data: profile } = await supabase
        .from("profiles")
        .select("username, email")
        .eq("user_id", session.user.id)
        .maybeSingle();
      const u =
        profile?.username ||
        (profile?.email || session.user.email || "")
          .split("@")[0]
          .toLowerCase()
          .replace(/[^a-z0-9_-]/g, "") ||
        `user-${session.user.id.slice(0, 6)}`;
      if (active) setUsername(u);
    };
    load();
    const { data: sub } = supabase.auth.onAuthStateChange(() => load());
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const stepItems = [
    { id: "intro", label: "Intro", to: "/v1welcome" },
    ...SYSTEM_FEATURES.map((f) => ({
      id: f.slug,
      label: `${f.number}. ${f.navLabel}`,
      to: `/v1system/feature/${f.slug}`,
    })),
  ];

  const rightIcons = [
    { icon: Video, label: "Videograph (Random Chat)", to: "/random-chat", protected: false },
    { icon: LayoutDashboard, label: "Dashboard", to: "/dashboard", protected: true },
    { icon: MessageCircle, label: "Messages", to: "/messages", protected: true },
    { icon: Bell, label: "Notifications", to: "/notifications", protected: true },
  ];

  const handleIcon = (to: string, isProtected: boolean, label: string) => {
    if (isProtected && authed !== true) {
      toast({
        title: "Sign in to use " + label,
        description: "Register or log in to access this page.",
      });
      navigate("/auth");
      return;
    }
    navigate(to);
  };

  return (
    <div className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/70">
      <div className="container mx-auto px-4 py-4 flex items-center gap-4">
        {/* Logo */}
        <div className="flex flex-col leading-tight shrink-0">
          <a
            href="https://www.lifecoordination.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-bold tracking-widest uppercase text-foreground hover:text-primary transition-colors"
          >
            LIFE COORDINATION
          </a>
          <Link
            to={authed && username ? `/v1system/${username}` : "/v1welcome"}
            className="text-left text-xs font-semibold tracking-wide uppercase text-muted-foreground hover:text-primary transition-colors mt-0.5"
          >
            V1 SYSTEM
          </Link>
        </div>

        {/* Center: step nav */}
        <nav className="flex items-center gap-1 justify-center min-w-0 overflow-x-auto flex-1">
          {stepItems.map((item) => (
            <Link
              key={item.id}
              to={item.to}
              className="px-2.5 py-1.5 rounded-md text-sm font-medium text-foreground hover:bg-muted transition-colors flex items-center gap-1 whitespace-nowrap"
            >
              {item.id === "intro" && <Info className="w-3.5 h-3.5" />}
              {item.label}
            </Link>
          ))}

          {/* Extra dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="px-2.5 py-1.5 rounded-md text-sm font-medium text-foreground hover:bg-muted transition-colors flex items-center gap-1 whitespace-nowrap">
                <MoreHorizontal className="w-3.5 h-3.5" />
                Extra
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52 bg-popover">
              <DropdownMenuItem onClick={() => navigate("/v1system/a-z-testimony")}>
                A-Z Testimony
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/v1system/index")}>
                Index
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/v1system/contact")}>
                Contact
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>

        {/* Right side icons + profile dropdown */}
        <div className="flex items-center gap-0.5 shrink-0">
          {rightIcons.map(({ icon: Icon, label, to, protected: isProtected }) => (
            <Button
              key={label}
              variant="ghost"
              size="icon"
              title={label}
              onClick={() => handleIcon(to, isProtected, label)}
            >
              <Icon className="w-5 h-5" />
            </Button>
          ))}

          {/* Profile dropdown — far right */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" title="Profile">
                <UserIcon className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 bg-popover">
              {authed ? (
                <DropdownMenuItem
                  onClick={async () => {
                    await supabase.auth.signOut();
                    navigate("/v1welcome");
                  }}
                >
                  <LogOut className="h-4 w-4 mr-2" /> Sign Out
                </DropdownMenuItem>
              ) : (
                <>
                  <DropdownMenuItem onClick={() => navigate("/auth")}>
                    <LogIn className="h-4 w-4 mr-2" /> Sign In
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/auth/register-extended")}>
                    <LogIn className="h-4 w-4 mr-2" /> Register
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
};

export default V1SystemPublicHeader;
