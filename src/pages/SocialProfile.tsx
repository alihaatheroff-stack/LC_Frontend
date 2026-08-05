import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { PageLayout } from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { UserPlus, UserMinus, MessageCircle, MapPin, Link as LinkIcon, Calendar, Users } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function SocialProfile() {
  const { userId } = useParams();
  const [profile, setProfile] = useState<any>(null);
  const [connection, setConnection] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    loadProfile();
    loadCurrentUser();
  }, [userId]);

  const loadCurrentUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setCurrentUser(user);
  };

  const loadProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      // Load profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (profileError) throw profileError;
      setProfile(profileData);

      // Load connection status
      if (user && userId !== user.id) {
        const { data: connectionData } = await supabase
          .from('connections')
          .select('*')
          .or(`and(follower_id.eq.${user.id},following_id.eq.${userId}),and(follower_id.eq.${userId},following_id.eq.${user.id})`)
          .maybeSingle();

        setConnection(connectionData);
      }

      // Load user's posts
      const { data: postsData } = await supabase
        .from('social_posts')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(20);

      // Add profile data
      const postsWithProfile = postsData?.map(post => ({
        ...post,
        profiles: profileData
      })) || [];

      setPosts(postsWithProfile);
    } catch (error) {
      console.error('Error loading profile:', error);
      toast({
        title: "Error",
        description: "Unable to load profile",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      if (connection) {
        // Unfollow
        await supabase
          .from('connections')
          .delete()
          .eq('id', connection.id);

        setConnection(null);
        toast({
          title: "Unfollowed",
          description: "You are no longer following this user"
        });
      } else {
        // Follow
        const { data } = await supabase
          .from('connections')
          .insert({
            follower_id: user.id,
            following_id: userId,
            status: 'accepted' // Auto-accept for now
          })
          .select()
          .single();

        setConnection(data);
        toast({
          title: "Following",
          description: "You are now following this user"
        });
      }

      loadProfile();
    } catch (error) {
      console.error('Error toggling follow:', error);
      toast({
        title: "Error",
        description: "Unable to update connection",
        variant: "destructive"
      });
    }
  };

  if (loading) {
    return (
      <PageLayout>
        <div className="container mx-auto px-4 py-8">
          <p className="text-center text-muted-foreground">Loading profile...</p>
        </div>
      </PageLayout>
    );
  }

  if (!profile) {
    return (
      <PageLayout>
        <div className="container mx-auto px-4 py-8">
          <p className="text-center text-muted-foreground">Profile not found</p>
        </div>
      </PageLayout>
    );
  }

  const isOwnProfile = currentUser?.id === userId;

  return (
    <PageLayout>
      <div className="min-h-screen bg-background">
        {/* Banner */}
        <div 
          className="h-64 bg-gradient-to-r from-primary/20 to-primary/10"
          style={profile.banner_url ? { backgroundImage: `url(${profile.banner_url})`, backgroundSize: 'cover' } : {}}
        />

        <div className="container mx-auto px-4">
          {/* Profile Header */}
          <div className="relative -mt-20 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row gap-6 items-start">
                  <Avatar className="h-32 w-32 border-4 border-background">
                    <AvatarImage src={profile.avatar_url} />
                    <AvatarFallback className="text-4xl">
                      {(profile.full_name || profile.email)?.[0]?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h1 className="text-3xl font-bold">{profile.full_name || profile.email}</h1>
                        <p className="text-muted-foreground mt-2">{profile.bio}</p>
                        
                        <div className="flex gap-4 mt-4 text-sm text-muted-foreground">
                          {profile.location && (
                            <div className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              {profile.location}
                            </div>
                          )}
                          {profile.website && (
                            <div className="flex items-center gap-1">
                              <LinkIcon className="h-4 w-4" />
                              <a href={profile.website} target="_blank" rel="noopener noreferrer" className="hover:underline">
                                {profile.website}
                              </a>
                            </div>
                          )}
                        </div>

                        <div className="flex gap-6 mt-4">
                          <div>
                            <span className="font-bold">{profile.post_count || 0}</span>
                            <span className="text-muted-foreground ml-1">Posts</span>
                          </div>
                          <div>
                            <span className="font-bold">{profile.follower_count || 0}</span>
                            <span className="text-muted-foreground ml-1">Followers</span>
                          </div>
                          <div>
                            <span className="font-bold">{profile.following_count || 0}</span>
                            <span className="text-muted-foreground ml-1">Following</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        {!isOwnProfile && (
                          <>
                            <Button onClick={handleFollow}>
                              {connection ? (
                                <><UserMinus className="h-4 w-4 mr-2" /> Unfollow</>
                              ) : (
                                <><UserPlus className="h-4 w-4 mr-2" /> Follow</>
                              )}
                            </Button>
                            <Button variant="outline">
                              <MessageCircle className="h-4 w-4 mr-2" />
                              Message
                            </Button>
                          </>
                        )}
                        {isOwnProfile && (
                          <Button variant="outline">Edit Profile</Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Content Tabs */}
          <Tabs defaultValue="posts" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="posts">Posts</TabsTrigger>
              <TabsTrigger value="connections">Connections</TabsTrigger>
              <TabsTrigger value="about">About</TabsTrigger>
            </TabsList>

            <TabsContent value="posts" className="mt-6">
              <div className="grid gap-6 md:grid-cols-2">
                {posts.length === 0 ? (
                  <Card className="col-span-2">
                    <CardContent className="text-center py-12">
                      <p className="text-muted-foreground">No posts yet</p>
                    </CardContent>
                  </Card>
                ) : (
                  posts.map((post) => (
                    <Card key={post.id}>
                      <CardHeader>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={post.profiles.avatar_url} />
                            <AvatarFallback>
                              {(post.profiles.full_name || post.profiles.email)?.[0]?.toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-semibold text-sm">
                              {post.profiles.full_name || post.profiles.email}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                            </p>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="whitespace-pre-wrap text-sm">{post.content}</p>
                        {post.media_urls && post.media_urls.length > 0 && (
                          <img 
                            src={post.media_urls[0]} 
                            alt="Post" 
                            className="rounded-lg mt-4 w-full object-cover"
                          />
                        )}
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>

            <TabsContent value="connections">
              <Card>
                <CardContent className="text-center py-12">
                  <p className="text-muted-foreground">Connections feature coming soon</p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="about">
              <Card>
                <CardHeader>
                  <h2 className="text-xl font-semibold">About</h2>
                </CardHeader>
                <CardContent className="space-y-4">
                  {profile.bio && (
                    <div>
                      <h3 className="font-semibold mb-2">Bio</h3>
                      <p className="text-muted-foreground">{profile.bio}</p>
                    </div>
                  )}
                  {profile.location && (
                    <div>
                      <h3 className="font-semibold mb-2">Location</h3>
                      <p className="text-muted-foreground">{profile.location}</p>
                    </div>
                  )}
                  {profile.website && (
                    <div>
                      <h3 className="font-semibold mb-2">Website</h3>
                      <a href={profile.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                        {profile.website}
                      </a>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </PageLayout>
  );
}
