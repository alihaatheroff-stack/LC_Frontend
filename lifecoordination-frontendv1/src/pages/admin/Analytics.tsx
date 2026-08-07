import { AdminLayout } from "./AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, TrendingUp, DollarSign, Eye, Heart, MessageSquare, Video, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AdminStats } from "@/components/admin/AdminStats";
import { CountUp } from "@/components/ui/countup";
import { EngagementChart } from "@/components/admin/analytics/EngagementChart";
import { UserGrowthChart } from "@/components/admin/analytics/UserGrowthChart";
import { ContentChart } from "@/components/admin/analytics/ContentChart";
import { RevenueChart } from "@/components/admin/analytics/RevenueChart";

type TimeRange = "7d" | "30d" | "90d" | "1y";

const Analytics = () => {
  const [timeRange, setTimeRange] = useState<TimeRange>("30d");

  const { data: analytics, isLoading } = useQuery({
    queryKey: ["admin-analytics", timeRange],
    queryFn: async () => {
      const daysAgo = timeRange === "7d" ? 7 : timeRange === "30d" ? 30 : timeRange === "90d" ? 90 : 365;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - daysAgo);

      const [
        { count: totalUsers },
        { count: activeUsers },
        { count: totalPosts },
        { count: totalVideos },
        { count: totalViews },
        { data: likesData },
        { data: commentsData },
        { data: recentUsers },
      ] = await Promise.all([
        supabase.from("profiles").select("*", { count: "exact", head: true }),
        supabase.from("profiles").select("*", { count: "exact", head: true }).gte("last_activity", startDate.toISOString()),
        supabase.from("social_posts").select("*", { count: "exact", head: true }),
        supabase.from("videos").select("*", { count: "exact", head: true }),
        supabase.from("video_views").select("*", { count: "exact", head: true }),
        supabase.from("social_posts").select("like_count"),
        supabase.from("social_posts").select("comment_count"),
        supabase.from("profiles").select("created_at").order("created_at", { ascending: false }).limit(100),
      ]);

      const totalLikesSum = likesData?.reduce((sum, post) => sum + (post.like_count || 0), 0) || 0;
      const totalCommentsSum = commentsData?.reduce((sum, post) => sum + (post.comment_count || 0), 0) || 0;

      return {
        totalUsers: totalUsers || 0,
        activeUsers: activeUsers || 0,
        totalPosts: totalPosts || 0,
        totalVideos: totalVideos || 0,
        totalViews: totalViews || 0,
        totalLikes: totalLikesSum,
        totalComments: totalCommentsSum,
        userGrowth: recentUsers || [],
      };
    },
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Analytics & Reports</h1>
            <p className="text-muted-foreground">Platform analytics and insights</p>
          </div>
          <Select value={timeRange} onValueChange={(value) => setTimeRange(value as TimeRange)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select time range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <AdminStats stats={{ totalUsers: 0, activeUsers: 0, pendingVerifications: 0, flaggedContent: 0 }} />
        ) : (
          <AdminStats
            stats={{
              totalUsers: analytics?.totalUsers || 0,
              activeUsers: analytics?.activeUsers || 0,
              pendingVerifications: 0,
              flaggedContent: 0,
            }}
          />
        )}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Views</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isLoading ? "..." : <CountUp end={analytics?.totalViews || 0} />}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Likes</CardTitle>
              <Heart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isLoading ? "..." : <CountUp end={analytics?.totalLikes || 0} />}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Comments</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isLoading ? "..." : <CountUp end={analytics?.totalComments || 0} />}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Videos</CardTitle>
              <Video className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isLoading ? "..." : <CountUp end={analytics?.totalVideos || 0} />}
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="engagement" className="space-y-4">
          <TabsList>
            <TabsTrigger value="engagement">Engagement</TabsTrigger>
            <TabsTrigger value="users">User Growth</TabsTrigger>
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="revenue">Revenue</TabsTrigger>
          </TabsList>

          <TabsContent value="engagement" className="space-y-4">
            <EngagementChart timeRange={timeRange} />
          </TabsContent>

          <TabsContent value="users" className="space-y-4">
            <UserGrowthChart timeRange={timeRange} data={analytics?.userGrowth || []} />
          </TabsContent>

          <TabsContent value="content" className="space-y-4">
            <ContentChart timeRange={timeRange} />
          </TabsContent>

          <TabsContent value="revenue" className="space-y-4">
            <RevenueChart timeRange={timeRange} />
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
};

export default Analytics;
