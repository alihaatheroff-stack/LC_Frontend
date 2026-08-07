import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Heart, MessageSquare, Eye, Clock, ArrowLeft, Send, Edit } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { PageLayout } from "@/components/layout/PageLayout";
import { formatDistanceToNow } from "date-fns";

interface Article {
  id: string;
  title: string;
  excerpt: string;
  content: any;
  cover_image_url: string | null;
  tags: string[];
  reading_time_minutes: number | null;
  view_count: number;
  like_count: number;
  comment_count: number;
  published_at: string;
  user_id: string;
  profile?: {
    email: string | null;
  };
  has_liked?: boolean;
}

interface Comment {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  profile?: {
    email: string | null;
  };
}

export default function ArticleView() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState<Article | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    loadArticle();
    trackView();
  }, [slug]);

  const loadArticle = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();

      const { data: articleData, error } = await supabase
        .from("articles")
        .select("*")
        .eq("slug", slug)
        .single();

      if (error) throw error;

      const { data: profileData } = await supabase
        .from("profiles")
        .select("user_id, email")
        .eq("user_id", articleData.user_id)
        .single();

      let hasLiked = false;
      if (user) {
        const { data: likeData } = await supabase
          .from("article_likes")
          .select("id")
          .eq("article_id", articleData.id)
          .eq("user_id", user.id)
          .maybeSingle();
        hasLiked = !!likeData;
        setIsOwner(user.id === articleData.user_id);
      }

      setArticle({
        ...articleData,
        profile: profileData,
        has_liked: hasLiked
      });

      loadComments(articleData.id);
    } catch (error) {
      console.error("Error loading article:", error);
      toast({ title: "Failed to load article", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const loadComments = async (articleId: string) => {
    try {
      const { data: commentsData, error } = await supabase
        .from("article_comments")
        .select("*")
        .eq("article_id", articleId)
        .is("parent_id", null)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const userIds = [...new Set(commentsData?.map(c => c.user_id))];
      const { data: profilesData } = await supabase
        .from("profiles")
        .select("user_id, email")
        .in("user_id", userIds);

      const profileMap = new Map(profilesData?.map(p => [p.user_id, p]) || []);

      const commentsWithProfiles = (commentsData || []).map(comment => ({
        ...comment,
        profile: profileMap.get(comment.user_id)
      }));

      setComments(commentsWithProfiles);
    } catch (error) {
      console.error("Error loading comments:", error);
    }
  };

  const trackView = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { data: articleData } = await supabase
        .from("articles")
        .select("id")
        .eq("slug", slug)
        .single();

      if (!articleData) return;

      await supabase.from("article_views").insert({
        article_id: articleData.id,
        user_id: user?.id,
        referrer: document.referrer,
        user_agent: navigator.userAgent
      });

      // Increment view count
      const { data: currentArticle } = await supabase
        .from("articles")
        .select("view_count")
        .eq("id", articleData.id)
        .single();

      if (currentArticle) {
        await supabase
          .from("articles")
          .update({ view_count: (currentArticle.view_count || 0) + 1 })
          .eq("id", articleData.id);
      }
    } catch (error) {
      console.error("Error tracking view:", error);
    }
  };

  const handleToggleLike = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !article) throw new Error("Not authenticated");

      if (article.has_liked) {
        await supabase
          .from("article_likes")
          .delete()
          .eq("article_id", article.id)
          .eq("user_id", user.id);
      } else {
        await supabase
          .from("article_likes")
          .insert({ article_id: article.id, user_id: user.id });
      }

      loadArticle();
    } catch (error) {
      console.error("Error toggling like:", error);
      toast({ title: "Failed to update like", variant: "destructive" });
    }
  };

  const handleAddComment = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !article) throw new Error("Not authenticated");

      const { error } = await supabase
        .from("article_comments")
        .insert({
          article_id: article.id,
          user_id: user.id,
          content: newComment
        });

      if (error) throw error;

      setNewComment("");
      loadComments(article.id);
      toast({ title: "Comment added" });
    } catch (error) {
      console.error("Error adding comment:", error);
      toast({ title: "Failed to add comment", variant: "destructive" });
    }
  };

  if (loading) {
    return (
      <PageLayout>
        <div className="container mx-auto px-4 py-12 text-center">
          Loading article...
        </div>
      </PageLayout>
    );
  }

  if (!article) {
    return (
      <PageLayout>
        <div className="container mx-auto px-4 py-12 text-center">
          Article not found
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="container max-w-4xl mx-auto px-4 py-8">
        <Button variant="ghost" onClick={() => navigate("/articles")} className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Articles
        </Button>

        <article className="space-y-8">
          {article.cover_image_url && (
            <img
              src={article.cover_image_url}
              alt={article.title}
              className="w-full h-96 object-cover rounded-lg"
            />
          )}

          <div className="space-y-4">
            <h1 className="text-4xl font-bold">{article.title}</h1>
            
            {article.excerpt && (
              <p className="text-xl text-muted-foreground">{article.excerpt}</p>
            )}

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Avatar>
                  <AvatarFallback>
                    {article.profile?.email?.[0]?.toUpperCase() || "A"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{article.profile?.email || "Anonymous"}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatDistanceToNow(new Date(article.published_at), { addSuffix: true })}
                  </p>
                </div>
              </div>

              {isOwner && (
                <Button 
                  variant="outline"
                  onClick={() => navigate(`/articles/${slug}/edit`)}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
              )}
            </div>

            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Eye className="w-4 h-4" />
                {article.view_count} views
              </div>
              {article.reading_time_minutes && (
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {article.reading_time_minutes} min read
                </div>
              )}
            </div>

            {article.tags && article.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {article.tags.map(tag => (
                  <Badge key={tag} variant="secondary">{tag}</Badge>
                ))}
              </div>
            )}
          </div>

          <Separator />

          <div className="prose prose-lg max-w-none">
            <div className="whitespace-pre-wrap">{article.content?.content || article.content}</div>
          </div>

          <Separator />

          <div className="flex items-center gap-4">
            <Button
              variant={article.has_liked ? "default" : "outline"}
              onClick={handleToggleLike}
            >
              <Heart className={`w-4 h-4 mr-2 ${article.has_liked ? "fill-current" : ""}`} />
              {article.like_count} Likes
            </Button>
            <div className="flex items-center gap-2 text-muted-foreground">
              <MessageSquare className="w-4 h-4" />
              {article.comment_count} Comments
            </div>
          </div>

          <Separator />

          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Comments</h2>
            
            <Card className="p-4">
              <Textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                rows={3}
              />
              <Button onClick={handleAddComment} className="mt-2">
                <Send className="w-4 h-4 mr-2" />
                Post Comment
              </Button>
            </Card>

            <div className="space-y-4">
              {comments.map(comment => (
                <Card key={comment.id} className="p-4">
                  <div className="flex gap-4">
                    <Avatar>
                      <AvatarFallback>
                        {comment.profile?.email?.[0]?.toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">
                          {comment.profile?.email || "User"}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-sm">{comment.content}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </article>
      </div>
    </PageLayout>
  );
}