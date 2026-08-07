import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  ThumbsUp, MessageCircle, Share2, Bell, Play, Search, 
  Upload, Menu, Home, Flame, Users, Clock, Library,
  ChevronRight, ChevronLeft
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useToast } from "@/hooks/use-toast";

interface VideoData {
  id: string;
  title: string;
  description: string | null;
  video_url: string | null;
  thumbnail_url: string | null;
  view_count: number;
  like_count: number;
  created_at: string;
  tags: string[];
  video_source?: string;
  external_url?: string;
  external_video_id?: string;
  external_platform?: string;
  video_channels: {
    id: string;
    channel_name: string;
    avatar_url: string | null;
    subscriber_count: number;
  };
}

// Video embed component for external platforms
const VideoEmbed = ({ video }: { video: VideoData }) => {
  const { external_platform, external_video_id, video_url } = video;

  // If it's an uploaded video, show native player
  if (!external_platform || video.video_source === 'upload') {
    return (
      <video 
        controls 
        autoPlay
        className="w-full h-full" 
        src={video_url || "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"}
        poster={video.thumbnail_url || undefined}
      >
        Your browser does not support the video tag.
      </video>
    );
  }

  // External platform embeds
  switch (external_platform) {
    case 'youtube':
      return (
        <iframe
          className="w-full h-full"
          src={`https://www.youtube.com/embed/${external_video_id}?autoplay=1`}
          title={video.title}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      );
    case 'vimeo':
      return (
        <iframe
          className="w-full h-full"
          src={`https://player.vimeo.com/video/${external_video_id}?autoplay=1`}
          title={video.title}
          frameBorder="0"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
        />
      );
    case 'dailymotion':
      return (
        <iframe
          className="w-full h-full"
          src={`https://www.dailymotion.com/embed/video/${external_video_id}?autoplay=1`}
          title={video.title}
          frameBorder="0"
          allow="autoplay; fullscreen"
          allowFullScreen
        />
      );
    case 'facebook':
      return (
        <iframe
          className="w-full h-full"
          src={`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(video.external_url || '')}&autoplay=true`}
          title={video.title}
          frameBorder="0"
          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
          allowFullScreen
        />
      );
    default:
      return (
        <video 
          controls 
          autoPlay
          className="w-full h-full" 
          src={video_url || "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"}
          poster={video.thumbnail_url || undefined}
        >
          Your browser does not support the video tag.
        </video>
      );
  }
};

const VideoWatch = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [video, setVideo] = useState<VideoData | null>(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState("");
  const [isLiked, setIsLiked] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [relatedVideos, setRelatedVideos] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  // Demo video for testing
  const demoVideo: VideoData = {
    id: id || "demo",
    title: "Welcome to JesusTV - Faith & Community Platform",
    description: "Welcome to JesusTV, your destination for faith-based content, worship, and community connection. Subscribe to stay updated with our latest videos.",
    video_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    thumbnail_url: null,
    view_count: 15420,
    like_count: 892,
    created_at: new Date().toISOString(),
    tags: ["welcome", "faith", "community", "worship"],
    video_channels: {
      id: "demo-channel",
      channel_name: "JesusTV Official",
      avatar_url: null,
      subscriber_count: 12500,
    },
  };

  useEffect(() => {
    if (id) {
      fetchVideo();
      trackView();
      fetchRelatedVideos();
    }
  }, [id]);

  const fetchVideo = async () => {
    try {
      const { data, error } = await supabase
        .from("videos")
        .select(`
          *,
          video_channels(id, channel_name, avatar_url, subscriber_count)
        `)
        .eq("id", id)
        .maybeSingle();

      if (error) throw error;
      
      // Use demo video if no video found
      if (!data) {
        setVideo(demoVideo);
        setLoading(false);
        return;
      }
      
      setVideo(data);

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data: likeData } = await supabase
          .from("video_likes")
          .select("id")
          .eq("video_id", id)
          .eq("user_id", user.id)
          .maybeSingle();

        setIsLiked(!!likeData);

        const { data: subData } = await supabase
          .from("channel_subscriptions")
          .select("id")
          .eq("channel_id", data.video_channels.id)
          .eq("subscriber_id", user.id)
          .maybeSingle();

        setIsSubscribed(!!subData);
      }
    } catch (error) {
      console.error("Error fetching video:", error);
      // Fallback to demo video on error
      setVideo(demoVideo);
    } finally {
      setLoading(false);
    }
  };

  const fetchRelatedVideos = async () => {
    try {
      const { data } = await supabase
        .from("videos")
        .select(`*, video_channels(channel_name, avatar_url)`)
        .neq("id", id)
        .eq("visibility", "public")
        .limit(8);
      
      setRelatedVideos(data || []);
    } catch (error) {
      console.error("Error fetching related videos:", error);
    }
  };

  const trackView = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      await supabase.from("video_views").insert({
        video_id: id,
        viewer_id: user?.id || null,
      });
    } catch (error) {
      console.error("Error tracking view:", error);
    }
  };

  const handleLike = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        toast({ title: "Please sign in to like videos" });
        return;
      }

      if (isLiked) {
        await supabase.from("video_likes").delete().eq("video_id", id).eq("user_id", user.id);
        setIsLiked(false);
      } else {
        await supabase.from("video_likes").insert({ video_id: id, user_id: user.id });
        setIsLiked(true);
      }
    } catch (error) {
      console.error("Error toggling like:", error);
    }
  };

  const handleSubscribe = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        toast({ title: "Please sign in to subscribe" });
        return;
      }

      if (!video) return;

      if (isSubscribed) {
        await supabase
          .from("channel_subscriptions")
          .delete()
          .eq("channel_id", video.video_channels.id)
          .eq("subscriber_id", user.id);
        setIsSubscribed(false);
      } else {
        await supabase
          .from("channel_subscriptions")
          .insert({ channel_id: video.video_channels.id, subscriber_id: user.id });
        setIsSubscribed(true);
      }
    } catch (error) {
      console.error("Error toggling subscription:", error);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/videos?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  // Mock suggested videos for display
  const suggestedVideos = relatedVideos.length > 0 ? relatedVideos : [
    { id: "1", title: "Faith Journey Documentary", channel: "Faith Channel", views: "125K", thumbnail: null },
    { id: "2", title: "Morning Worship Session", channel: "Worship Live", views: "89K", thumbnail: null },
    { id: "3", title: "Bible Study: Book of John", channel: "Scripture Study", views: "234K", thumbnail: null },
    { id: "4", title: "Community Outreach Event", channel: "Community TV", views: "45K", thumbnail: null },
    { id: "5", title: "Gospel Music Compilation", channel: "Gospel Hits", views: "567K", thumbnail: null },
    { id: "6", title: "Youth Ministry Conference", channel: "Youth Network", views: "78K", thumbnail: null },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        {/* Header */}
        <div className="sticky top-0 z-50 bg-card border-b border-border">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
              <Link to="/videos" className="flex items-center gap-2">
                <div className="w-8 h-8 bg-destructive rounded-full flex items-center justify-center">
                  <Play className="h-4 w-4 text-white fill-white" />
                </div>
                <span className="text-xl font-bold hidden sm:block">JesusTV</span>
              </Link>
            </div>
          </div>
        </div>
        <div className="flex justify-center items-center h-[70vh]">
          <div className="animate-pulse space-y-4 w-full max-w-4xl px-4">
            <div className="aspect-video bg-muted rounded-lg"></div>
            <div className="h-8 bg-muted rounded w-3/4"></div>
            <div className="h-4 bg-muted rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!video) return null;

  return (
    <div className="min-h-screen bg-background">
      {/* Top Header Bar */}
      <div className="sticky top-0 z-50 bg-card border-b border-border">
        <div className="flex items-center justify-between px-4 py-3">
          {/* Left - Logo */}
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon">
              <Menu className="h-5 w-5" />
            </Button>
            <Link to="/videos" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-destructive rounded-full flex items-center justify-center">
                <Play className="h-4 w-4 text-white fill-white" />
              </div>
              <span className="text-xl font-bold hidden sm:block">JesusTV</span>
            </Link>
          </div>

          {/* Center - Search */}
          <form onSubmit={handleSearch} className="flex-1 max-w-xl mx-4">
            <div className="flex">
              <Input
                placeholder="Search videos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="rounded-r-none border-r-0"
              />
              <Button type="submit" variant="secondary" className="rounded-l-none px-6">
                <Search className="h-4 w-4" />
              </Button>
            </div>
          </form>

          {/* Right - Actions */}
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => navigate("/videos/upload")}>
              <Upload className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon">
              <Bell className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Breadcrumb */}
        <div className="px-4 py-2 flex items-center gap-2 text-sm border-t border-border">
          <Link to="/videos" className="text-muted-foreground hover:text-foreground">Home</Link>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
          <span className="text-muted-foreground">Videos</span>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
          <span className="truncate max-w-xs">{video.title}</span>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-muted-foreground">LIGHT</span>
            <div className="w-8 h-4 bg-muted rounded-full"></div>
          </div>
        </div>
      </div>

      {/* Main Content - Theater Layout with 12-column grid like Landing page */}
      <div className="bg-gradient-to-b from-slate-900 to-slate-800">
        <div className="container mx-auto px-4 py-4">
          <div className="grid grid-cols-12 gap-3">
            {/* Left Side Banners - 2 Tall Rectangles */}
            <div className="col-span-2 hidden lg:flex flex-col gap-3">
              <div 
                className="relative flex-1 min-h-[220px] rounded-xl overflow-hidden cursor-pointer group"
                onClick={() => navigate("/sphere")}
              >
                <img 
                  src="/images/church-community.jpg" 
                  alt="Sphere" 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <span className="text-white text-sm font-semibold">Best Selling</span>
                  <p className="text-white/70 text-xs">Video Theme</p>
                </div>
              </div>
              <div 
                className="relative flex-1 min-h-[220px] rounded-xl overflow-hidden cursor-pointer group"
                onClick={() => navigate("/advertise")}
              >
                <div className="w-full h-full bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center">
                  <div className="text-center p-4">
                    <div className="w-16 h-16 mx-auto mb-3 bg-white/10 rounded-lg flex items-center justify-center">
                      <Play className="h-8 w-8 text-white/50" />
                    </div>
                    <p className="text-white text-sm font-semibold">YOUR AD</p>
                    <p className="text-white/50 text-xs">HERE</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Center - Video Player (8 columns) */}
            <div className="col-span-12 lg:col-span-8">
              {/* Video Player Container */}
              <div className="rounded-xl overflow-hidden">
                <div className="aspect-video bg-black">
                  <VideoEmbed video={video} />
                </div>
              </div>
            </div>

            {/* Right Side Banners - 2 Tall Rectangles */}
            <div className="col-span-2 hidden lg:flex flex-col gap-3">
              <div 
                className="relative flex-1 min-h-[220px] rounded-xl overflow-hidden cursor-pointer group"
                onClick={() => navigate("/treasury")}
              >
                <img 
                  src="/images/faith-centered.jpg" 
                  alt="Treasury" 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <span className="text-white text-sm font-semibold">Best Selling</span>
                  <p className="text-white/70 text-xs">Video Theme</p>
                </div>
              </div>
              <div 
                className="relative flex-1 min-h-[220px] rounded-xl overflow-hidden cursor-pointer group"
                onClick={() => navigate("/advertise")}
              >
                <div className="w-full h-full bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center">
                  <div className="text-center p-4">
                    <div className="w-16 h-16 mx-auto mb-3 bg-white/10 rounded-lg flex items-center justify-center">
                      <Play className="h-8 w-8 text-white/50" />
                    </div>
                    <p className="text-white text-sm font-semibold">YOUR AD</p>
                    <p className="text-white/50 text-xs">HERE</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Video Info Section - Below the video player area */}
      <div className="container mx-auto px-4 py-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Title and Actions */}
          <div>
            <h1 className="text-2xl font-bold mb-3">{video.title}</h1>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <span className="text-muted-foreground">
                {video.view_count.toLocaleString()} views • {formatDistanceToNow(new Date(video.created_at), { addSuffix: true })}
              </span>
              <div className="flex gap-2">
                <Button variant={isLiked ? "default" : "outline"} size="sm" onClick={handleLike}>
                  <ThumbsUp className="mr-2 h-4 w-4" />
                  {video.like_count}
                </Button>
                <Button variant="outline" size="sm">
                  <Share2 className="mr-2 h-4 w-4" />
                  Share
                </Button>
              </div>
            </div>
          </div>

          {/* Tags */}
          {video.tags && video.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {video.tags.map((tag, index) => (
                <Badge key={index} variant="secondary">
                  #{tag}
                </Badge>
              ))}
            </div>
          )}

          {/* Channel Info Card */}
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {video.video_channels.avatar_url ? (
                  <img
                    src={video.video_channels.avatar_url}
                    alt={video.video_channels.channel_name}
                    className="w-12 h-12 rounded-full"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-lg font-bold">
                    {video.video_channels.channel_name[0]}
                  </div>
                )}
                <div>
                  <h3 className="font-semibold">{video.video_channels.channel_name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {video.video_channels.subscriber_count.toLocaleString()} subscribers
                  </p>
                </div>
              </div>
              <Button variant={isSubscribed ? "outline" : "default"} onClick={handleSubscribe}>
                {isSubscribed ? (
                  <>
                    <Bell className="mr-2 h-4 w-4" />
                    Subscribed
                  </>
                ) : (
                  "Subscribe"
                )}
              </Button>
            </div>
            {video.description && (
              <p className="mt-4 text-sm whitespace-pre-wrap">{video.description}</p>
            )}
          </Card>

          {/* Ad Banner */}
          <div className="bg-muted/30 border border-dashed border-muted-foreground/30 rounded-lg p-6 text-center">
            <p className="text-muted-foreground">YOUR AD HERE - Banner Space</p>
          </div>

          {/* Suggested Videos Section */}
          <div>
            <h3 className="text-xl font-bold mb-4">Suggested Videos</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {suggestedVideos.map((vid: any, index) => (
                <Card 
                  key={vid.id || index} 
                  className="overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => vid.id !== "1" && navigate(`/videos/watch/${vid.id}`)}
                >
                  <div className="aspect-video bg-muted relative">
                    {vid.thumbnail_url ? (
                      <img src={vid.thumbnail_url} alt={vid.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-secondary/20">
                        <Play className="h-12 w-12 text-muted-foreground" />
                      </div>
                    )}
                    <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-1 rounded">
                      {Math.floor(Math.random() * 20) + 1}:{Math.floor(Math.random() * 60).toString().padStart(2, '0')}
                    </div>
                  </div>
                  <div className="p-3">
                    <h4 className="font-medium text-sm line-clamp-2">{vid.title}</h4>
                    <p className="text-xs text-muted-foreground mt-1">
                      {vid.video_channels?.channel_name || vid.channel}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {vid.view_count?.toLocaleString() || vid.views} views
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Another Ad Section */}
          <div className="bg-muted/30 border border-dashed border-muted-foreground/30 rounded-lg p-6 text-center">
            <p className="text-muted-foreground">YOUR AD HERE - Video Section</p>
          </div>

          {/* Comments Section */}
          <Card className="p-4">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              Comments
            </h3>
            <div className="space-y-4">
              <Textarea 
                placeholder="Add a comment..." 
                value={comment} 
                onChange={(e) => setComment(e.target.value)} 
              />
              <Button size="sm">Post Comment</Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default VideoWatch;
