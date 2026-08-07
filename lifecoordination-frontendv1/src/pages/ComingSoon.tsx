import { PageLayout } from "@/components/layout/PageLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Construction, ArrowLeft, Bell, Sparkles } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

export default function ComingSoon() {
  const navigate = useNavigate();
  const location = useLocation();

  // Determine the page name from the pathname
  const getPageName = () => {
    const path = location.pathname.replace("/", "").replace(/-/g, " ");
    return path.charAt(0).toUpperCase() + path.slice(1);
  };

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-12 min-h-[60vh] flex items-center justify-center">
        <Card className="max-w-2xl w-full p-8 md:p-12 text-center bg-gradient-to-br from-secondary/50 to-background border-primary/20">
          {/* Construction Icon */}
          <div className="mb-8 flex justify-center">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center animate-pulse">
                <Construction className="h-12 w-12 text-primary" />
              </div>
              <div className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
            </div>
          </div>

          {/* Heading */}
          <h1 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
            {getPageName()}
          </h1>
          
          <div className="inline-block px-4 py-2 rounded-full bg-amber-500/10 text-amber-600 font-medium mb-6">
            Under Construction
          </div>

          {/* Description */}
          <p className="text-lg text-muted-foreground mb-8 max-w-md mx-auto">
            We're working hard to bring you this exciting new feature. 
            Stay tuned for updates as we build something amazing for our community.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              onClick={() => navigate(-1)} 
              variant="outline"
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Go Back
            </Button>
            <Button 
              onClick={() => navigate("/dashboard")}
              className="gap-2"
            >
              <Bell className="h-4 w-4" />
              Return to Dashboard
            </Button>
          </div>

          {/* Footer Note */}
          <p className="text-sm text-muted-foreground mt-8">
            Have suggestions? We'd love to hear from you as we develop this platform.
          </p>
        </Card>
      </div>
    </PageLayout>
  );
}
