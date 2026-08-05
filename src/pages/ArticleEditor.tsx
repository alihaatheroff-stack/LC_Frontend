import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Save, Eye, Upload, X } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { PageLayout } from "@/components/layout/PageLayout";

export default function ArticleEditor() {
  const navigate = useNavigate();
  const { slug } = useParams();
  const [saving, setSaving] = useState(false);
  const [article, setArticle] = useState({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    cover_image_url: "",
    tags: [] as string[],
    is_published: false
  });
  const [tagInput, setTagInput] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");

  useEffect(() => {
    if (slug) {
      loadArticle();
    }
  }, [slug]);

  const loadArticle = async () => {
    try {
      const { data, error } = await supabase
        .from("articles")
        .select("*")
        .eq("slug", slug)
        .single();

      if (error) throw error;

      setArticle({
        title: data.title,
        slug: data.slug,
        excerpt: data.excerpt || "",
        content: JSON.stringify(data.content),
        cover_image_url: data.cover_image_url || "",
        tags: data.tags || [],
        is_published: data.is_published
      });
      setImagePreview(data.cover_image_url || "");
    } catch (error) {
      console.error("Error loading article:", error);
      toast({ title: "Failed to load article", variant: "destructive" });
    }
  };

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  };

  const handleTitleChange = (title: string) => {
    setArticle(prev => ({
      ...prev,
      title,
      slug: slug ? prev.slug : generateSlug(title)
    }));
  };

  const handleImageUpload = async (file: File) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const fileExt = file.name.split(".").pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("article-media")
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from("article-media")
        .getPublicUrl(fileName);

      setArticle(prev => ({ ...prev, cover_image_url: publicUrl }));
      setImagePreview(publicUrl);
      toast({ title: "Image uploaded successfully" });
    } catch (error) {
      console.error("Error uploading image:", error);
      toast({ title: "Failed to upload image", variant: "destructive" });
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      handleImageUpload(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const addTag = () => {
    if (tagInput.trim() && !article.tags.includes(tagInput.trim())) {
      setArticle(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }));
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setArticle(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const calculateReadingTime = (content: string) => {
    const wordsPerMinute = 200;
    const words = content.split(/\s+/).length;
    return Math.ceil(words / wordsPerMinute);
  };

  const handleSave = async (publish: boolean = false) => {
    try {
      setSaving(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const readingTime = calculateReadingTime(article.content);
      
      const articleData = {
        ...article,
        user_id: user.id,
        is_published: publish,
        published_at: publish && !article.is_published ? new Date().toISOString() : undefined,
        reading_time_minutes: readingTime,
        content: { type: "doc", content: article.content }
      };

      if (slug) {
        const { error } = await supabase
          .from("articles")
          .update(articleData)
          .eq("slug", slug);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("articles")
          .insert(articleData);
        if (error) throw error;
      }

      toast({ title: publish ? "Article published" : "Article saved as draft" });
      navigate("/articles");
    } catch (error) {
      console.error("Error saving article:", error);
      toast({ title: "Failed to save article", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageLayout>
      <div className="container max-w-4xl mx-auto px-4 py-8 space-y-6">
        <div className="flex justify-between items-center">
          <Button variant="ghost" onClick={() => navigate("/articles")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Articles
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => handleSave(false)} disabled={saving}>
              <Save className="w-4 h-4 mr-2" />
              Save Draft
            </Button>
            <Button onClick={() => handleSave(true)} disabled={saving}>
              <Eye className="w-4 h-4 mr-2" />
              Publish
            </Button>
          </div>
        </div>

        <Card className="p-6">
          <Tabs defaultValue="edit">
            <TabsList className="mb-6">
              <TabsTrigger value="edit">Edit</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>

            <TabsContent value="edit" className="space-y-6">
              <div>
                <Label>Title</Label>
                <Input
                  value={article.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Enter article title..."
                  className="text-2xl font-bold"
                />
              </div>

              <div>
                <Label>Slug</Label>
                <Input
                  value={article.slug}
                  onChange={(e) => setArticle(prev => ({ ...prev, slug: e.target.value }))}
                  placeholder="article-url-slug"
                />
              </div>

              <div>
                <Label>Excerpt</Label>
                <Textarea
                  value={article.excerpt}
                  onChange={(e) => setArticle(prev => ({ ...prev, excerpt: e.target.value }))}
                  placeholder="Brief summary of your article..."
                  rows={3}
                />
              </div>

              <div>
                <Label>Cover Image</Label>
                {imagePreview && (
                  <div className="relative mb-4">
                    <img 
                      src={imagePreview} 
                      alt="Cover" 
                      className="w-full h-64 object-cover rounded-lg"
                    />
                    <Button
                      variant="destructive"
                      size="icon"
                      className="absolute top-2 right-2"
                      onClick={() => {
                        setImagePreview("");
                        setArticle(prev => ({ ...prev, cover_image_url: "" }));
                      }}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                )}
                <div className="flex gap-2">
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                    id="cover-image"
                  />
                  <Label htmlFor="cover-image" className="cursor-pointer">
                    <Button variant="outline" asChild>
                      <span>
                        <Upload className="w-4 h-4 mr-2" />
                        Upload Image
                      </span>
                    </Button>
                  </Label>
                </div>
              </div>

              <div>
                <Label>Content</Label>
                <Textarea
                  value={article.content}
                  onChange={(e) => setArticle(prev => ({ ...prev, content: e.target.value }))}
                  placeholder="Write your article content here..."
                  rows={20}
                  className="font-mono"
                />
              </div>
            </TabsContent>

            <TabsContent value="settings" className="space-y-6">
              <div>
                <Label>Tags</Label>
                <div className="flex gap-2 mb-2">
                  <Input
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && addTag()}
                    placeholder="Add a tag..."
                  />
                  <Button onClick={addTag}>Add</Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {article.tags.map(tag => (
                    <div
                      key={tag}
                      className="flex items-center gap-1 px-3 py-1 bg-secondary rounded-full text-sm"
                    >
                      {tag}
                      <button onClick={() => removeTag(tag)}>
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  checked={article.is_published}
                  onCheckedChange={(checked) => 
                    setArticle(prev => ({ ...prev, is_published: checked }))
                  }
                />
                <Label>Published</Label>
              </div>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </PageLayout>
  );
}