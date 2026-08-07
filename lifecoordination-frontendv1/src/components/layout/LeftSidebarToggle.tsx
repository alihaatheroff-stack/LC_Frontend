import { LeftSidebar } from "./LeftSidebar";
import { useLeftSidebar } from "./LeftSidebarContext";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export const LeftSidebarToggle = () => {
  const {
    isOpen: isSidebarOpen,
    toggleSidebar,
    closeSidebar,
  } = useLeftSidebar();

  return (
    <>
      {/* Centered Trigger Button */}
      <div className="w-full flex justify-center bg-muted/30">
        <button
          className={cn(
            "fixed top-1/3 z-[60]",
            "w-8 h-96 px-3",
            "bg-primary/80 hover:bg-primary",
            "flex flex-col items-center justify-center gap-3",
            "shadow-lg backdrop-blur-sm",
            "rounded-r-full"
          )}
          style={{
            left: isSidebarOpen ? "calc(80%)" : "0",
          }}
          onClick={toggleSidebar}
        >
          {isSidebarOpen ? (
            <ChevronLeft className="w-5 h-5" color="#fff" />
          ) : (
            <ChevronRight className="w-5 h-5" color="#fff" />
          )}
          <span className="text-xs font-semibold text-primary-foreground whitespace-nowrap [writing-mode:vertical-rl] transform rotate-180">
            {isSidebarOpen
              ? "HIDE ALL LC FEATURES AND PLATFORMS"
              : "SHOW ALL LC FEATURES AND PLATFORMS"}
          </span>
          {isSidebarOpen ? (
            <ChevronLeft className="w-5 h-5" color="#fff" />
          ) : (
            <ChevronRight className="w-5 h-5" color="#fff" />
          )}
        </button>
      </div>

      {/* Left Sidebar */}
      <LeftSidebar isOpen={isSidebarOpen} onClose={closeSidebar} />
    </>
  );
};
