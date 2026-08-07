import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const Balance = () => {
  const navigate = useNavigate();
  const [bodyRating, setBodyRating] = useState([5]);
  const [soulRating, setSoulRating] = useState([5]);
  const [spiritRating, setSpiritRating] = useState([5]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadLatestBalance();
  }, []);

  const loadLatestBalance = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("work_life_balance_selections")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (data) {
      setBodyRating([data.body_rating || 5]);
      setSoulRating([data.soul_rating || 5]);
      setSpiritRating([data.spirit_rating || 5]);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      await supabase.from("work_life_balance_selections").insert({
        user_id: user.id,
        body_rating: bodyRating[0],
        soul_rating: soulRating[0],
        spirit_rating: spiritRating[0],
      });

      toast.success("Balance updated!");
    } catch (error: any) {
      toast.error(error.message || "Failed to save");
    } finally {
      setLoading(false);
    }
  };

  const averageRating = Math.round((bodyRating[0] + soulRating[0] + spiritRating[0]) / 3);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <Button variant="ghost" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-3xl font-bold mb-8">Work-Life Balance Assessment</h1>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Overall Balance Score</CardTitle>
            <CardDescription>Average of all three dimensions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className="text-6xl font-bold text-primary mb-2">{averageRating}/10</div>
              <p className="text-muted-foreground">
                {averageRating >= 8 ? "Excellent!" : averageRating >= 6 ? "Good" : averageRating >= 4 ? "Fair" : "Needs Attention"}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Rate Each Dimension</CardTitle>
            <CardDescription>How are you doing in each area of your life?</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Label className="text-lg">Body (Physical Health)</Label>
                <span className="text-2xl font-bold text-primary">{bodyRating[0]}/10</span>
              </div>
              <Slider
                value={bodyRating}
                onValueChange={setBodyRating}
                min={1}
                max={10}
                step={1}
                className="w-full"
              />
              <p className="text-sm text-muted-foreground">
                Exercise, nutrition, sleep, physical wellness
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Label className="text-lg">Soul (Mental/Emotional)</Label>
                <span className="text-2xl font-bold text-primary">{soulRating[0]}/10</span>
              </div>
              <Slider
                value={soulRating}
                onValueChange={setSoulRating}
                min={1}
                max={10}
                step={1}
                className="w-full"
              />
              <p className="text-sm text-muted-foreground">
                Relationships, emotions, mental clarity, purpose
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Label className="text-lg">Spirit (Spiritual Health)</Label>
                <span className="text-2xl font-bold text-primary">{spiritRating[0]}/10</span>
              </div>
              <Slider
                value={spiritRating}
                onValueChange={setSpiritRating}
                min={1}
                max={10}
                step={1}
                className="w-full"
              />
              <p className="text-sm text-muted-foreground">
                Faith, prayer, connection with God, spiritual growth
              </p>
            </div>

            <Button onClick={handleSave} disabled={loading} className="w-full">
              {loading ? "Saving..." : "Save Assessment"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Balance;
