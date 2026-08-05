import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { PageLayout } from "@/components/layout/PageLayout";
import { ArrowLeft, Save, Users, Plus, Trash, ChevronLeft, ChevronRight, Play } from "lucide-react";

interface Slide {
  id: string;
  title: string;
  content: string;
}

export default function Presentation() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState("Untitled Presentation");
  const [slides, setSlides] = useState<Slide[]>([{ id: "1", title: "Slide 1", content: "" }]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [saving, setSaving] = useState(false);
  const [presentMode, setPresentMode] = useState(false);

  useEffect(() => {
    loadPresentation();
  }, [id]);

  const loadPresentation = async () => {
    const { data, error } = await supabase
      .from("presentations")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      toast.error("Failed to load presentation");
      navigate("/drive");
      return;
    }

    setTitle(data.title);
    const slidesData = data.slides as any;
    if (slidesData && Array.isArray(slidesData) && slidesData.length > 0) {
      setSlides(slidesData);
    }
  };

  const savePresentation = async () => {
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();

    const { error } = await supabase
      .from("presentations")
      .update({
        title,
        slides: slides as any,
        last_edited_by: user?.id,
      })
      .eq("id", id);

    setSaving(false);

    if (error) {
      toast.error("Failed to save presentation");
    } else {
      toast.success("Presentation saved");
    }
  };

  const addSlide = () => {
    const newSlide: Slide = {
      id: Date.now().toString(),
      title: `Slide ${slides.length + 1}`,
      content: "",
    };
    setSlides([...slides, newSlide]);
    setCurrentSlide(slides.length);
  };

  const deleteSlide = (index: number) => {
    if (slides.length === 1) {
      toast.error("Cannot delete the last slide");
      return;
    }
    const newSlides = slides.filter((_, i) => i !== index);
    setSlides(newSlides);
    if (currentSlide >= newSlides.length) {
      setCurrentSlide(newSlides.length - 1);
    }
  };

  const updateSlide = (field: "title" | "content", value: string) => {
    const newSlides = [...slides];
    newSlides[currentSlide] = {
      ...newSlides[currentSlide],
      [field]: value,
    };
    setSlides(newSlides);
  };

  if (presentMode) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-full max-w-6xl aspect-video bg-white rounded-lg shadow-2xl p-12 flex flex-col items-center justify-center">
          <h1 className="text-5xl font-bold mb-8 text-center">{slides[currentSlide].title}</h1>
          <p className="text-2xl text-center whitespace-pre-wrap">{slides[currentSlide].content}</p>
        </div>
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex gap-4 bg-white/10 backdrop-blur-sm rounded-full p-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCurrentSlide(Math.max(0, currentSlide - 1))}
            disabled={currentSlide === 0}
          >
            <ChevronLeft className="h-6 w-6 text-white" />
          </Button>
          <Button variant="ghost" onClick={() => setPresentMode(false)} className="text-white">
            Exit
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCurrentSlide(Math.min(slides.length - 1, currentSlide + 1))}
            disabled={currentSlide === slides.length - 1}
          >
            <ChevronRight className="h-6 w-6 text-white" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <PageLayout showFooter={false} defaultNavigationHidden>
    <div className="min-h-screen bg-background">
      {/* Toolbar */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 flex-1">
              <Button variant="ghost" size="icon" onClick={() => navigate("/drive")}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="max-w-md font-semibold border-0 focus-visible:ring-0"
              />
              {saving && <span className="text-sm text-muted-foreground">Saving...</span>}
            </div>
            <div className="flex items-center gap-2">
              <Button onClick={savePresentation}>
                <Save className="h-4 w-4 mr-2" />
                Save
              </Button>
              <Button onClick={() => setPresentMode(true)} variant="outline">
                <Play className="h-4 w-4 mr-2" />
                Present
              </Button>
              <Button variant="outline" size="icon">
                <Users className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex h-[calc(100vh-73px)]">
        {/* Slide Thumbnails */}
        <div className="w-64 border-r bg-muted/30 overflow-y-auto p-4">
          <div className="space-y-2">
            {slides.map((slide, index) => (
              <Card
                key={slide.id}
                className={`p-3 cursor-pointer hover:bg-accent transition-colors ${
                  currentSlide === index ? "ring-2 ring-primary" : ""
                }`}
                onClick={() => setCurrentSlide(index)}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">{index + 1}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteSlide(index);
                    }}
                  >
                    <Trash className="h-3 w-3" />
                  </Button>
                </div>
                <div className="text-xs font-medium truncate">{slide.title}</div>
                <div className="text-xs text-muted-foreground truncate mt-1">{slide.content}</div>
              </Card>
            ))}
          </div>
          <Button onClick={addSlide} className="w-full mt-4" variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            Add Slide
          </Button>
        </div>

        {/* Slide Editor */}
        <div className="flex-1 p-8">
          <div className="max-w-4xl mx-auto">
            <Input
              value={slides[currentSlide]?.title || ""}
              onChange={(e) => updateSlide("title", e.target.value)}
              className="text-3xl font-bold mb-6 border-0 focus-visible:ring-0"
              placeholder="Slide title..."
            />
            <Textarea
              value={slides[currentSlide]?.content || ""}
              onChange={(e) => updateSlide("content", e.target.value)}
              className="min-h-[400px] text-lg border-0 focus-visible:ring-0"
              placeholder="Slide content..."
            />
          </div>
        </div>
      </div>
    </div>
    </PageLayout>
  );
}
