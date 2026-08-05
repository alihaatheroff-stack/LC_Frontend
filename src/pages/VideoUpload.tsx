import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, Film, CheckCircle, Play, Menu, Bell, Search, Link as LinkIcon, Youtube } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Video URL parsing utilities
const parseVideoUrl = (url: string): { platform: string; videoId: string } | null => {
  const patterns = {
    youtube: [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
    ],
    vimeo: [
      /vimeo\.com\/(\d+)/,
      /player\.vimeo\.com\/video\/(\d+)/,
    ],
    dailymotion: [
      /dailymotion\.com\/video\/([a-zA-Z0-9]+)/,
      /dai\.ly\/([a-zA-Z0-9]+)/,
    ],
    facebook: [
      /facebook\.com\/.*\/videos\/(\d+)/,
      /fb\.watch\/([a-zA-Z0-9_-]+)/,
    ],
  };

  for (const [platform, regexList] of Object.entries(patterns)) {
    for (const regex of regexList) {
      const match = url.match(regex);
      if (match && match[1]) {
        return { platform, videoId: match[1] };
      }
    }
  }
  return null;
};

const getVideoThumbnail = (platform: string, videoId: string): string => {
  switch (platform) {
    case 'youtube':
      return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
    case 'vimeo':
      return ''; // Vimeo thumbnails require API call
    case 'dailymotion':
      return `https://www.dailymotion.com/thumbnail/video/${videoId}`;
    default:
      return '';
  }
};

const VideoUpload = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [channel, setChannel] = useState<any>(null);
  const [uploadMode, setUploadMode] = useState<"file" | "url">("url");
  const [externalUrl, setExternalUrl] = useState("");
  const [parsedVideo, setParsedVideo] = useState<{ platform: string; videoId: string } | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    tags: "",
    visibility: "public",
  });
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    checkChannel();
  }, []);

  // Parse URL when it changes
  useEffect(() => {
    if (externalUrl) {
      const parsed = parseVideoUrl(externalUrl);
      setParsedVideo(parsed);
    } else {
      setParsedVideo(null);
    }
  }, [externalUrl]);

  const checkChannel = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        navigate("/auth");
        return;
      }

      const { data: channelData, error } = await supabase
        .from("video_channels")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;

      if (!channelData) {
        navigate("/videos/create-channel");
        return;
      }

      setChannel(channelData);
    } catch (error) {
      console.error("Error checking channel:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (uploadMode === "file" && !videoFile) {
      toast({ title: "Please select a video file", variant: "destructive" });
      return;
    }

    if (uploadMode === "url" && !parsedVideo) {
      toast({ title: "Please enter a valid video URL", variant: "destructive" });
      return;
    }

    if (!formData.title.trim()) {
      toast({ title: "Please enter a title", variant: "destructive" });
      return;
    }

    setUploading(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      let videoUrl = "";
      let thumbnailUrl = null;
      let videoSource = "upload";
      let externalVideoId = null;
      let externalPlatform = null;
      let externalUrlValue = null;

      if (uploadMode === "url" && parsedVideo) {
        // External video embed
        videoSource = parsedVideo.platform;
        externalVideoId = parsedVideo.videoId;
        externalPlatform = parsedVideo.platform;
        externalUrlValue = externalUrl;
        thumbnailUrl = getVideoThumbnail(parsedVideo.platform, parsedVideo.videoId);
      } else if (uploadMode === "file" && videoFile) {
        // File upload
        const videoPath = `${user.id}/${Date.now()}_${videoFile.name}`;
        const { error: videoUploadError } = await supabase.storage
          .from("videos")
          .upload(videoPath, videoFile);

        if (videoUploadError) throw videoUploadError;

        const {
          data: { publicUrl },
        } = supabase.storage.from("videos").getPublicUrl(videoPath);
        videoUrl = publicUrl;

        if (thumbnailFile) {
          const thumbnailPath = `${user.id}/${Date.now()}_${thumbnailFile.name}`;
          const { error: thumbnailUploadError } = await supabase.storage
            .from("video-thumbnails")
            .upload(thumbnailPath, thumbnailFile);

          if (!thumbnailUploadError) {
            const { data } = supabase.storage.from("video-thumbnails").getPublicUrl(thumbnailPath);
            thumbnailUrl = data.publicUrl;
          }
        }
      }

      const { data: videoData, error: videoError } = await supabase
        .from("videos")
        .insert({
          channel_id: channel.id,
          title: formData.title,
          description: formData.description,
          video_url: videoUrl || null,
          thumbnail_url: thumbnailUrl,
          category: formData.category,
          tags: formData.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
          visibility: formData.visibility,
          video_source: videoSource,
          external_url: externalUrlValue,
          external_video_id: externalVideoId,
          external_platform: externalPlatform,
        })
        .select()
        .single();

      if (videoError) throw videoError;

      toast({ title: "Video added successfully!" });
      navigate(`/videos/watch/${videoData.id}`);
    } catch (error: any) {
      console.error("Upload error:", error);
      toast({
        title: "Upload failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/videos?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const platformIcons: Record<string, string> = {
    youtube: "🎬 YouTube",
    vimeo: "🎥 Vimeo",
    dailymotion: "📺 Dailymotion",
    facebook: "📘 Facebook",
  };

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
            <Button variant="ghost" size="icon">
              <Bell className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Card className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Add Video</h1>
            <p className="text-muted-foreground">Share content with the community - upload a file or paste a URL</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Upload Mode Tabs */}
            <Tabs value={uploadMode} onValueChange={(v) => setUploadMode(v as "file" | "url")}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="url" className="flex items-center gap-2">
                  <LinkIcon className="h-4 w-4" />
                  Paste URL
                </TabsTrigger>
                <TabsTrigger value="file" className="flex items-center gap-2">
                  <Upload className="h-4 w-4" />
                  Upload File
                </TabsTrigger>
              </TabsList>

              <TabsContent value="url" className="mt-4 space-y-4">
                <div>
                  <Label>Video URL *</Label>
                  <Input
                    placeholder="Paste YouTube, Vimeo, Dailymotion, or Facebook video URL..."
                    value={externalUrl}
                    onChange={(e) => setExternalUrl(e.target.value)}
                    className="mt-2"
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    Supported: YouTube, Vimeo, Dailymotion, Facebook Videos
                  </p>
                </div>

                {/* URL Preview */}
                {parsedVideo && (
                  <div className="border rounded-lg p-4 bg-muted/30">
                    <div className="flex items-center gap-3">
                      <div className="w-32 aspect-video bg-muted rounded overflow-hidden flex-shrink-0">
                        {parsedVideo.platform === 'youtube' && (
                          <img 
                            src={getVideoThumbnail(parsedVideo.platform, parsedVideo.videoId)} 
                            alt="Video thumbnail"
                            className="w-full h-full object-cover"
                          />
                        )}
                        {parsedVideo.platform !== 'youtube' && (
                          <div className="w-full h-full flex items-center justify-center">
                            <Youtube className="h-8 w-8 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-primary">
                          {platformIcons[parsedVideo.platform] || parsedVideo.platform}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Video ID: {parsedVideo.videoId}
                        </p>
                        <p className="text-xs text-green-600 mt-1">✓ Valid video URL detected</p>
                      </div>
                    </div>
                  </div>
                )}

                {externalUrl && !parsedVideo && (
                  <div className="border border-destructive/50 rounded-lg p-4 bg-destructive/10">
                    <p className="text-sm text-destructive">
                      ⚠️ Could not detect a valid video URL. Please check the URL and try again.
                    </p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="file" className="mt-4 space-y-4">
                {/* Video File */}
                <div>
                  <Label>Video File *</Label>
                  <div className="mt-2 border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors">
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                      className="hidden"
                      id="video-upload"
                    />
                    <label htmlFor="video-upload" className="cursor-pointer">
                      {videoFile ? (
                        <div className="flex items-center justify-center gap-2 text-primary">
                          <CheckCircle className="h-8 w-8" />
                          <span className="font-medium">{videoFile.name}</span>
                        </div>
                      ) : (
                        <div>
                          <Film className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                          <p className="font-medium">Click to select video</p>
                          <p className="text-sm text-muted-foreground mt-1">MP4, WebM, or OGG</p>
                        </div>
                      )}
                    </label>
                  </div>
                </div>

                {/* Thumbnail */}
                <div>
                  <Label>Thumbnail (Optional)</Label>
                  <div className="mt-2 border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setThumbnailFile(e.target.files?.[0] || null)}
                      className="hidden"
                      id="thumbnail-upload"
                    />
                    <label htmlFor="thumbnail-upload" className="cursor-pointer">
                      {thumbnailFile ? (
                        <div className="flex items-center justify-center gap-2 text-primary">
                          <CheckCircle className="h-6 w-6" />
                          <span>{thumbnailFile.name}</span>
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">Click to select thumbnail image</p>
                      )}
                    </label>
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            {/* Title */}
            <div>
              <Label>Title *</Label>
              <Input
                required
                placeholder="Enter video title..."
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                maxLength={100}
              />
            </div>

            {/* Description */}
            <div>
              <Label>Description</Label>
              <Textarea
                placeholder="Describe your video..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
                maxLength={5000}
              />
            </div>

            {/* Category */}
            <div>
              <Label>Category</Label>
              <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="worship">Worship</SelectItem>
                  <SelectItem value="sermon">Sermons</SelectItem>
                  <SelectItem value="testimony">Testimonies</SelectItem>
                  <SelectItem value="bible-study">Bible Study</SelectItem>
                  <SelectItem value="music">Music</SelectItem>
                  <SelectItem value="education">Education</SelectItem>
                  <SelectItem value="documentary">Documentary</SelectItem>
                  <SelectItem value="kids">Kids & Family</SelectItem>
                  <SelectItem value="news">News</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Tags */}
            <div>
              <Label>Tags (comma separated)</Label>
              <Input
                placeholder="e.g., worship, praise, gospel"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              />
            </div>

            {/* Visibility */}
            <div>
              <Label>Visibility</Label>
              <Select value={formData.visibility} onValueChange={(value) => setFormData({ ...formData, visibility: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">Public</SelectItem>
                  <SelectItem value="unlisted">Unlisted</SelectItem>
                  <SelectItem value="private">Private</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={uploading} className="flex-1">
                {uploading ? (
                  "Processing..."
                ) : (
                  <>
                    {uploadMode === "url" ? <LinkIcon className="mr-2 h-4 w-4" /> : <Upload className="mr-2 h-4 w-4" />}
                    {uploadMode === "url" ? "Add Video" : "Upload Video"}
                  </>
                )}
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate("/videos")}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default VideoUpload;
