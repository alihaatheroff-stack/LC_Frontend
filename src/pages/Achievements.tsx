import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy, Star, Award, Zap, TrendingUp } from "lucide-react";
import { PageLayout } from "@/components/layout/PageLayout";
import { formatDistanceToNow } from "date-fns";

interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  rarity: string;
  earned_at?: string;
}

interface UserLevel {
  level: number;
  experience_points: number;
  total_points_earned: number;
  streak_days: number;
}

interface ExperienceLog {
  id: string;
  action_type: string;
  points_earned: number;
  description: string;
  created_at: string;
}

export default function Achievements() {
  const [userLevel, setUserLevel] = useState<UserLevel | null>(null);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);
  const [availableBadges, setAvailableBadges] = useState<Badge[]>([]);
  const [recentActivity, setRecentActivity] = useState<ExperienceLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAchievements();
  }, []);

  const loadAchievements = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Load user level
      const { data: levelData } = await supabase
        .from("user_levels")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (levelData) {
        setUserLevel(levelData);
      }

      // Load earned badges
      const { data: earnedBadgesData } = await supabase
        .from("user_badges")
        .select(`
          badge_id,
          earned_at,
          badges (*)
        `)
        .eq("user_id", user.id);

      if (earnedBadgesData) {
        const badges = earnedBadgesData.map(item => ({
          ...(item.badges as any),
          earned_at: item.earned_at
        }));
        setEarnedBadges(badges);
      }

      // Load all badges
      const { data: allBadgesData } = await supabase
        .from("badges")
        .select("*");

      if (allBadgesData) {
        const earnedIds = new Set(earnedBadgesData?.map(b => b.badge_id) || []);
        const unearned = allBadgesData.filter(b => !earnedIds.has(b.id));
        setAvailableBadges(unearned);
      }

      // Load recent activity
      const { data: activityData } = await supabase
        .from("experience_logs")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(10);

      if (activityData) {
        setRecentActivity(activityData);
      }
    } catch (error) {
      console.error("Error loading achievements:", error);
    } finally {
      setLoading(false);
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case "legendary": return "text-yellow-500";
      case "epic": return "text-purple-500";
      case "rare": return "text-blue-500";
      default: return "text-gray-500";
    }
  };

  const xpToNextLevel = userLevel ? ((userLevel.level * 100) - userLevel.experience_points) : 0;
  const levelProgress = userLevel ? (userLevel.experience_points / (userLevel.level * 100)) * 100 : 0;

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-8 space-y-6">
        <h1 className="text-3xl font-bold">Achievements & Progress</h1>

        {/* Level Progress Card */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-3xl font-bold text-white">
                {userLevel?.level || 1}
              </div>
              <div>
                <h2 className="text-2xl font-bold">Level {userLevel?.level || 1}</h2>
                <p className="text-muted-foreground">
                  {userLevel?.total_points_earned || 0} total XP earned
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-2 text-primary">
                <Zap className="w-5 h-5" />
                <span className="text-sm font-semibold">{userLevel?.streak_days || 0} day streak</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress to Level {(userLevel?.level || 1) + 1}</span>
              <span>{xpToNextLevel} XP needed</span>
            </div>
            <Progress value={levelProgress} className="h-3" />
          </div>
        </Card>

        <Tabs defaultValue="earned">
          <TabsList>
            <TabsTrigger value="earned">
              Earned Badges ({earnedBadges.length})
            </TabsTrigger>
            <TabsTrigger value="available">
              Available ({availableBadges.length})
            </TabsTrigger>
            <TabsTrigger value="activity">
              Recent Activity
            </TabsTrigger>
          </TabsList>

          <TabsContent value="earned" className="space-y-4">
            {earnedBadges.length === 0 ? (
              <Card className="p-12 text-center">
                <Trophy className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">
                  No badges earned yet. Start engaging to earn your first badge!
                </p>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {earnedBadges.map(badge => (
                  <Card key={badge.id} className="p-6 space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="text-4xl">{badge.icon}</div>
                      <Badge className={getRarityColor(badge.rarity)}>
                        {badge.rarity}
                      </Badge>
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{badge.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {badge.description}
                      </p>
                    </div>
                    {badge.earned_at && (
                      <p className="text-xs text-muted-foreground">
                        Earned {formatDistanceToNow(new Date(badge.earned_at), { addSuffix: true })}
                      </p>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="available" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {availableBadges.map(badge => (
                <Card key={badge.id} className="p-6 space-y-4 opacity-60">
                  <div className="flex items-start justify-between">
                    <div className="text-4xl grayscale">{badge.icon}</div>
                    <Badge variant="outline" className={getRarityColor(badge.rarity)}>
                      {badge.rarity}
                    </Badge>
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{badge.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {badge.description}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="activity" className="space-y-4">
            {recentActivity.length === 0 ? (
              <Card className="p-12 text-center">
                <TrendingUp className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">
                  No recent activity. Start engaging to earn XP!
                </p>
              </Card>
            ) : (
              <div className="space-y-3">
                {recentActivity.map(log => (
                  <Card key={log.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <Star className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold">{log.description || log.action_type}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatDistanceToNow(new Date(log.created_at), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-primary">
                          +{log.points_earned} XP
                        </p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </PageLayout>
  );
}