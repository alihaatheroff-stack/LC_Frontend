import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { PageLayout } from "@/components/layout/PageLayout";
import { ArrowLeft, Heart, Target, Users, Calendar } from "lucide-react";
import { format } from "date-fns";

interface Campaign {
  id: string;
  user_id: string;
  type: string;
  title: string;
  story: string;
  goal_amount: number;
  current_amount: number;
  status: string;
  image_url: string | null;
  created_at: string;
}

interface Donation {
  id: string;
  donor_id: string;
  amount: number;
  message: string | null;
  is_anonymous: boolean;
  created_at: string;
}

export default function DonationCampaignDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [donating, setDonating] = useState(false);
  const [donationForm, setDonationForm] = useState({
    amount: "",
    message: "",
    isAnonymous: false,
  });

  useEffect(() => {
    loadCampaign();
    loadDonations();
  }, [id]);

  const loadCampaign = async () => {
    try {
      const { data, error } = await supabase
        .from("donation_campaigns")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      setCampaign(data);
    } catch (error) {
      console.error("Error loading campaign:", error);
      toast({
        title: "Error",
        description: "Failed to load campaign",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadDonations = async () => {
    try {
      const { data, error } = await supabase
        .from("donations")
        .select("*")
        .eq("campaign_id", id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setDonations(data || []);
    } catch (error) {
      console.error("Error loading donations:", error);
    }
  };

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault();
    setDonating(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        navigate("/auth");
        return;
      }

      // TODO: Stripe integration will be added here
      // For now, just create the donation record
      const { error } = await supabase.from("donations").insert({
        campaign_id: id,
        donor_id: user.id,
        amount: parseFloat(donationForm.amount),
        message: donationForm.message || null,
        is_anonymous: donationForm.isAnonymous,
      });

      if (error) throw error;

      // Update campaign current_amount
      if (campaign) {
        await supabase
          .from("donation_campaigns")
          .update({
            current_amount: campaign.current_amount + parseFloat(donationForm.amount),
          })
          .eq("id", id);
      }

      toast({
        title: "Thank you!",
        description: "Your donation has been recorded. (Stripe integration pending)",
      });

      setDonationForm({ amount: "", message: "", isAnonymous: false });
      loadCampaign();
      loadDonations();
    } catch (error) {
      console.error("Error donating:", error);
      toast({
        title: "Error",
        description: "Failed to process donation",
        variant: "destructive",
      });
    } finally {
      setDonating(false);
    }
  };

  if (loading) {
    return (
      <PageLayout>
        <div className="container mx-auto px-4 py-8">
          <p className="text-center">Loading campaign...</p>
        </div>
      </PageLayout>
    );
  }

  if (!campaign) {
    return (
      <PageLayout>
        <div className="container mx-auto px-4 py-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Campaign not found</h2>
          <Button onClick={() => navigate("/donations")}>
            Back to Campaigns
          </Button>
        </div>
      </PageLayout>
    );
  }

  const progress = Math.min((campaign.current_amount / campaign.goal_amount) * 100, 100);

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Button
          variant="ghost"
          onClick={() => navigate("/donations")}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Campaigns
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {campaign.image_url && (
              <div className="aspect-video w-full overflow-hidden rounded-lg">
                <img
                  src={campaign.image_url}
                  alt={campaign.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div>
              <div className="flex items-center gap-2 mb-4">
                <Badge variant={campaign.type === "personal" ? "secondary" : "default"}>
                  {campaign.type === "personal" ? "Personal Need" : "Faith Project"}
                </Badge>
                <Badge variant="outline">
                  <Calendar className="h-3 w-3 mr-1" />
                  {format(new Date(campaign.created_at), "MMM d, yyyy")}
                </Badge>
              </div>
              <h1 className="text-4xl font-bold mb-4">{campaign.title}</h1>
              <p className="text-lg whitespace-pre-wrap">{campaign.story}</p>
            </div>

            <Separator />

            <div>
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <Users className="h-6 w-6" />
                Supporters ({donations.length})
              </h2>
              {donations.length === 0 ? (
                <p className="text-muted-foreground">Be the first to support this campaign!</p>
              ) : (
                <div className="space-y-4">
                  {donations.map((donation) => (
                    <Card key={donation.id}>
                      <CardContent className="pt-6">
                        <div className="flex justify-between items-start mb-2">
                          <p className="font-semibold">
                            {donation.is_anonymous ? "Anonymous" : "Supporter"}
                          </p>
                          <Badge>${donation.amount.toLocaleString()}</Badge>
                        </div>
                        {donation.message && (
                          <p className="text-sm text-muted-foreground italic">
                            "{donation.message}"
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground mt-2">
                          {format(new Date(donation.created_at), "MMM d, yyyy 'at' h:mm a")}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Campaign Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-semibold text-2xl">
                      ${campaign.current_amount.toLocaleString()}
                    </span>
                    <span className="text-muted-foreground">
                      of ${campaign.goal_amount.toLocaleString()}
                    </span>
                  </div>
                  <Progress value={progress} className="h-3" />
                  <p className="text-sm text-muted-foreground mt-2">
                    {progress.toFixed(0)}% funded
                  </p>
                </div>
                <Separator />
                <div className="text-sm space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Supporters</span>
                    <span className="font-semibold">{donations.length}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5" />
                  Support This Campaign
                </CardTitle>
                <CardDescription>
                  Every gift makes a difference
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleDonate} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="amount">Donation Amount (USD) *</Label>
                    <Input
                      id="amount"
                      type="number"
                      placeholder="50"
                      value={donationForm.amount}
                      onChange={(e) =>
                        setDonationForm({ ...donationForm, amount: e.target.value })
                      }
                      required
                      min="1"
                      step="0.01"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message">Encouragement Message (Optional)</Label>
                    <Textarea
                      id="message"
                      placeholder="Add a prayer or encouraging note..."
                      value={donationForm.message}
                      onChange={(e) =>
                        setDonationForm({ ...donationForm, message: e.target.value })
                      }
                      rows={3}
                    />
                  </div>

                  <div className="bg-accent p-3 rounded-lg text-sm">
                    <p className="font-semibold mb-1">Note: Stripe Integration Pending</p>
                    <p className="text-muted-foreground">
                      Payment processing will be enabled once Stripe credentials are configured.
                    </p>
                  </div>

                  <Button type="submit" disabled={donating} className="w-full">
                    {donating ? "Processing..." : "Donate Now"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
