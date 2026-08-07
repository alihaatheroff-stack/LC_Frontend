import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, BookOpen, Calendar, MapPin, Tag } from "lucide-react";
import { toast } from "sonner";

interface Devotional {
  id: string;
  title: string;
  date: string;
  type: "daily" | "weekly";
  state: string;
  topic: string;
  bible_verse: string;
  message: string;
}

const DevotionalDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [devotional, setDevotional] = useState<Devotional | null>(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    loadDevotional();
  }, [id]);

  const loadDevotional = async () => {
    try {
      const { data, error } = await supabase
        .from("devotionals")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      setDevotional(data as Devotional);
    } catch (error: any) {
      console.error(error);
      toast.error("Failed to load devotional");
      navigate("/step-devotionals");
    } finally {
      setLoading(false);
    }
  };

  const saveNotes = () => {
    // Save to localStorage for now (could be enhanced to save to database)
    localStorage.setItem(`devotional-notes-${id}`, notes);
    toast.success("Notes saved successfully");
  };

  useEffect(() => {
    // Load saved notes
    const savedNotes = localStorage.getItem(`devotional-notes-${id}`);
    if (savedNotes) {
      setNotes(savedNotes);
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading devotional...</p>
      </div>
    );
  }

  if (!devotional) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Back Button */}
        <Button 
          variant="ghost" 
          onClick={() => navigate("/step-devotionals")}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Devotionals
        </Button>

        {/* Main Content */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex flex-wrap items-center gap-3 mb-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                {new Date(devotional.date).toLocaleDateString('en-US', { 
                  month: 'long', 
                  day: 'numeric', 
                  year: 'numeric' 
                })}
              </div>
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4" />
                <span className="bg-primary/10 text-primary px-2 py-1 rounded text-xs">
                  {devotional.topic}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <span className="bg-accent/10 text-accent px-2 py-1 rounded text-xs">
                  {devotional.state}
                </span>
              </div>
              <span className="bg-secondary text-secondary-foreground px-2 py-1 rounded text-xs capitalize">
                {devotional.type}
              </span>
            </div>
            <CardTitle className="text-3xl mb-4">{devotional.title}</CardTitle>
            <div className="flex items-center gap-2 text-lg font-semibold text-primary bg-primary/5 p-4 rounded-lg">
              <BookOpen className="w-5 h-5" />
              {devotional.bible_verse}
            </div>
          </CardHeader>
          <CardContent>
            <div className="prose prose-lg max-w-none">
              <p className="whitespace-pre-line leading-relaxed text-foreground">
                {devotional.message}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Notes Section */}
        <Card>
          <CardHeader>
            <CardTitle>Take Notes & Reflect</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Write your personal reflections, prayers, or insights here..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={8}
              className="resize-none"
            />
            <Button onClick={saveNotes} className="w-full">
              Save Notes
            </Button>
            <p className="text-xs text-muted-foreground text-center">
              Your notes are saved locally on this device
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DevotionalDetail;