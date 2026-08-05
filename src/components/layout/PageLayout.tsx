import { ReactNode } from "react";
import { Header } from "./Header";
import { SystemHeader } from "./SystemHeader";
import { Footer } from "./Footer";
import { LeftSidebarToggle } from "./LeftSidebarToggle";
import { LeftSidebarProvider } from "./LeftSidebarContext";

interface PageLayoutProps {
  children: ReactNode;
  showHeader?: boolean;
  showFooter?: boolean;
  headerVariant?: "default" | "system";
  defaultNavigationHidden?: boolean;
}

export const PageLayout = ({
  children,
  showHeader = true,
  showFooter = true,
  headerVariant = "default",
  defaultNavigationHidden = false,
}: PageLayoutProps) => {
  return (
    <LeftSidebarProvider>
      <div className="min-h-screen flex flex-col">
        {showHeader && (headerVariant === "system" ? <SystemHeader /> : <Header defaultNavigationHidden={defaultNavigationHidden} />)}
        <LeftSidebarToggle />
        <main className="flex-1">{children}</main>
        {showFooter && <Footer />}
      </div>
    </LeftSidebarProvider>
  );
};
