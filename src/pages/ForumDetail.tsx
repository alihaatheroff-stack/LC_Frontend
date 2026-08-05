import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Heart, MessageSquare, ArrowLeft, Send, Pin, UserCircle } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { PageLayout } from "@/components/layout/PageLayout";
import { formatDistanceToNow } from "date-fns";

interface Forum {
  id: string;
  name: string;
  description: string;
  category: string;
  member_count: number;
  post_count: number;
}

interface Post {
  id: string;
  content: string;
  is_anonymous: boolean;
  is_pinned: boolean;
  like_count: number;
  reply_count: number;
  created_at: string;
  user_id: string;
  parent_id: string | null;
  profile?: {
    email: string | null;
  };
  has_liked?: boolean;
  replies?: Post[];
}

export default function ForumDetail() {
  const { forumId } = useParams();
  const navigate = useNavigate();
  const [forum, setForum] = useState<Forum | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [newPost, setNewPost] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");

  useEffect(() => {
    loadForum();
    loadPosts();
  }, [forumId]);

  const loadForum = async () => {
    try {
      const { data, error } = await supabase
        .from("forums")
        .select("*")
        .eq("id", forumId)
        .single();

      if (error) throw error;
      setForum(data);
    } catch (error) {
      console.error("Error loading forum:", error);
      toast({ title: "Failed to load forum", variant: "destructive" });
    }
  };

  const loadPosts = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();

      const { data: postsData, error } = await supabase
        .from("forum_posts")
        .select("*")
        .eq("forum_id", forumId)
        .is("parent_id", null)
        .order("is_pinned", { ascending: false })
        .order("created_at", { ascending: false });

      if (error) throw error;

      const userIds = [...new Set(postsData?.filter(p => !p.is_anonymous).map(p => p.user_id))];
      const { data: profilesData } = await supabase
        .from("profiles")
        .select("user_id, email")
        .in("user_id", userIds);

      const profileMap = new Map(profilesData?.map(p => [p.user_id, p]) || []);

      let likedPostIds: string[] = [];
      if (user) {
        const { data: likesData } = await supabase
          .from("forum_post_reactions")
          .select("post_id")
          .eq("user_id", user.id);
        likedPostIds = likesData?.map(l => l.post_id) || [];
      }

      const postsWithProfiles = await Promise.all((postsData || []).map(async (post) => {
        const { data: repliesData } = await supabase
          .from("forum_posts")
          .select("*")
          .eq("parent_id", post.id)
          .order("created_at", { ascending: true });

        const repliesWithProfiles = (repliesData || []).map(reply => ({
          ...reply,
          profile: reply.is_anonymous ? null : profileMap.get(reply.user_id),
          has_liked: likedPostIds.includes(reply.id)
        }));

        return {
          ...post,
          profile: post.is_anonymous ? null : profileMap.get(post.user_id),
          has_liked: likedPostIds.includes(post.id),
          replies: repliesWithProfiles
        };
      }));

      setPosts(postsWithProfiles);
    } catch (error) {
      console.error("Error loading posts:", error);
      toast({ title: "Failed to load posts", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { error } = await supabase.from("forum_posts").insert({
        forum_id: forumId,
        user_id: user.id,
        content: newPost,
        is_anonymous: isAnonymous
      });

      if (error) throw error;

      setNewPost("");
      setIsAnonymous(false);
      loadPosts();
      toast({ title: "Post created successfully" });
    } catch (error) {
      console.error("Error creating post:", error);
      toast({ title: "Failed to create post", variant: "destructive" });
    }
  };

  const handleCreateReply = async (parentId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { error } = await supabase.from("forum_posts").insert({
        forum_id: forumId,
        user_id: user.id,
        parent_id: parentId,
        content: replyContent,
        is_anonymous: isAnonymous
      });

      if (error) throw error;

      setReplyContent("");
      setReplyingTo(null);
      loadPosts();
      toast({ title: "Reply posted" });
    } catch (error) {
      console.error("Error creating reply:", error);
      toast({ title: "Failed to post reply", variant: "destructive" });
    }
  };

  const handleToggleLike = async (postId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const post = posts.find(p => p.id === postId) || posts.flatMap(p => p.replies || []).find(r => r.id === postId);
      if (!post) return;

      if (post.has_liked) {
        const { error } = await supabase
          .from("forum_post_reactions")
          .delete()
          .eq("post_id", postId)
          .eq("user_id", user.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("forum_post_reactions")
          .insert({ post_id: postId, user_id: user.id });
        if (error) throw error;
      }

      loadPosts();
    } catch (error) {
      console.error("Error toggling like:", error);
    }
  };

  const renderPost = (post: Post, isReply = false) => (
    <div key={post.id} className={isReply ? "ml-12 mt-4" : ""}>
      <Card className="p-4">
        <div className="flex gap-4">
          <Avatar>
            <AvatarFallback>
              {post.is_anonymous ? (
                <UserCircle className="w-6 h-6" />
              ) : (
                post.profile?.email?.[0]?.toUpperCase() || "U"
              )}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <span className="font-semibold">
                {post.is_anonymous ? "Anonymous (Unanimous™)" : (post.profile?.email || "User")}
              </span>
              {post.is_pinned && <Pin className="w-4 h-4 text-primary" />}
              <span className="text-sm text-muted-foreground">
                {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
              </span>
            </div>
            <p className="whitespace-pre-wrap">{post.content}</p>
            <div className="flex gap-4 items-center">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleToggleLike(post.id)}
                className={post.has_liked ? "text-red-500" : ""}
              >
                <Heart className={`w-4 h-4 mr-1 ${post.has_liked ? "fill-current" : ""}`} />
                {post.like_count}
              </Button>
              {!isReply && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setReplyingTo(post.id)}
                >
                  <MessageSquare className="w-4 h-4 mr-1" />
                  {post.reply_count}
                </Button>
              )}
            </div>
            {replyingTo === post.id && (
              <div className="mt-4 space-y-2">
                <Textarea
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  placeholder="Write a reply..."
                  rows={3}
                />
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Switch checked={isAnonymous} onCheckedChange={setIsAnonymous} />
                    <Label>Post anonymously</Label>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setReplyingTo(null)}>
                      Cancel
                    </Button>
                    <Button onClick={() => handleCreateReply(post.id)}>
                      <Send className="w-4 h-4 mr-2" />
                      Reply
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>
      {post.replies && post.replies.length > 0 && (
        <div className="space-y-4 mt-4">
          {post.replies.map(reply => renderPost(reply, true))}
        </div>
      )}
    </div>
  );

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-8 space-y-6">
        <Button variant="ghost" onClick={() => navigate("/forums")}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Forums
        </Button>

        {forum && (
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">{forum.name}</h1>
            <p className="text-muted-foreground">{forum.description}</p>
            <div className="flex gap-4">
              <Badge>{forum.category}</Badge>
              <span className="text-sm text-muted-foreground">{forum.member_count} members</span>
              <span className="text-sm text-muted-foreground">{forum.post_count} posts</span>
            </div>
          </div>
        )}

        <Card className="p-6">
          <div className="space-y-4">
            <Textarea
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              placeholder="Start a discussion..."
              rows={4}
            />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Switch checked={isAnonymous} onCheckedChange={setIsAnonymous} />
                <Label>Post anonymously (Unanimous™)</Label>
              </div>
              <Button onClick={handleCreatePost}>
                <Send className="w-4 h-4 mr-2" />
                Post
              </Button>
            </div>
          </div>
        </Card>

        {loading ? (
          <div className="text-center py-12">Loading posts...</div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            No posts yet. Be the first to start a discussion!
          </div>
        ) : (
          <div className="space-y-6">
            {posts.map(post => renderPost(post))}
          </div>
        )}
      </div>
    </PageLayout>
  );
}