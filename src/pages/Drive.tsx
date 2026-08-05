import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { DonorTestimonials } from "@/components/testimonials/DonorTestimonials";
import { PageLayout } from "@/components/layout/PageLayout";
import { 
  FileText, 
  Table2, 
  Presentation, 
  Upload, 
  Search,
  Cloud,
  Share2,
  Lock,
  Clock,
  Users,
  Sparkles,
  ArrowRight,
  Plus,
  Image,
  Video,
  Archive,
  Grid,
  List
} from "lucide-react";

const heroImages = [
  "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1920&q=80",
  "https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=1920&q=80",
  "https://images.unsplash.com/photo-1517842645767-c639042777db?w=1920&q=80"
];

const fileCategories = [
  { icon: FileText, label: "Documents", color: "from-blue-500 to-blue-600", count: "Create & Edit" },
  { icon: Table2, label: "Spreadsheets", color: "from-emerald-500 to-emerald-600", count: "Data & Analysis" },
  { icon: Presentation, label: "Presentations", color: "from-orange-500 to-orange-600", count: "Slides & Decks" },
  { icon: Image, label: "Images", color: "from-pink-500 to-pink-600", count: "Photos & Graphics" },
  { icon: Video, label: "Videos", color: "from-purple-500 to-purple-600", count: "Media Files" },
  { icon: Archive, label: "Archives", color: "from-slate-500 to-slate-600", count: "Compressed Files" }
];

const features = [
  { icon: Cloud, title: "Cloud Storage", description: "Access your files from anywhere, on any device" },
  { icon: Share2, title: "Easy Sharing", description: "Share files and folders with your community" },
  { icon: Lock, title: "Secure & Private", description: "Your files are encrypted and protected" },
  { icon: Clock, title: "Version History", description: "Track changes and restore previous versions" },
  { icon: Users, title: "Real-time Collaboration", description: "Work together on documents simultaneously" },
  { icon: Sparkles, title: "AI-Powered", description: "Smart organization and search capabilities" }
];

export default function Drive() {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [documents, setDocuments] = useState<any[]>([]);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      const { data } = await supabase
        .from("documents")
        .select("*")
        .order("updated_at", { ascending: false })
        .limit(8);
      if (data) setDocuments(data);
    } catch (error) {
      console.error("Error loading documents:", error);
    } finally {
      setLoading(false);
    }
  };

  const createDocument = async () => {
    setCreating(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      toast.error("Please sign in to create documents");
      navigate("/auth");
      setCreating(false);
      return;
    }

    const { data, error } = await supabase
      .from("documents")
      .insert({
        title: "Untitled Document",
        owner_id: user.id,
        content: { text: "" }
      })
      .select()
      .single();

    setCreating(false);

    if (error) {
      toast.error("Failed to create document");
      return;
    }

    navigate(`/document/${data.id}`);
  };

  const createSpreadsheet = async () => {
    setCreating(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      toast.error("Please sign in to create spreadsheets");
      navigate("/auth");
      setCreating(false);
      return;
    }

    toast.info("Creating spreadsheet...");
    navigate("/spreadsheet/new");
    setCreating(false);
  };

  const createPresentation = async () => {
    setCreating(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      toast.error("Please sign in to create presentations");
      navigate("/auth");
      setCreating(false);
      return;
    }

    toast.info("Creating presentation...");
    navigate("/presentation/new");
    setCreating(false);
  };

  return (
    <PageLayout defaultNavigationHidden>
    <div className="min-h-screen bg-background">
      {/* Donor Testimonials - Bottom Left */}
      <DonorTestimonials donationPageUrl="/donations" />
      {/* Hero Section with Slideshow */}
      <section className="relative h-[500px] overflow-hidden">
        {heroImages.map((img, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentSlide ? "opacity-100" : "opacity-0"
            }`}
          >
            <img src={img} alt={`Drive hero ${index + 1}`} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/70 to-transparent" />
          </div>
        ))}
        
        <div className="relative z-10 container mx-auto px-4 h-full flex items-center">
          <div className="max-w-2xl">
            <h1 className="text-5xl md:text-6xl font-bold mb-4">
              Your Files,{" "}
              <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Everywhere
              </span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Store, create, and collaborate on documents, spreadsheets, and presentations. 
              Access your work from anywhere with secure cloud storage.
            </p>
            
            <div className="relative max-w-xl">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search your files..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-4 py-6 text-lg rounded-full bg-background/80 backdrop-blur-sm border-2"
              />
            </div>
          </div>
        </div>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {heroImages.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentSlide ? "bg-primary w-8" : "bg-muted-foreground/50"
              }`}
            />
          ))}
        </div>
      </section>

      {/* Category Thumbnails */}
      <section className="container mx-auto px-4 -mt-16 relative z-20">
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {fileCategories.map((category, index) => (
            <Card key={index} className="group cursor-pointer hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden">
              <CardContent className="p-4 text-center">
                <div className={`w-12 h-12 mx-auto mb-2 rounded-xl bg-gradient-to-br ${category.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <category.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="font-semibold text-sm">{category.label}</h3>
                <p className="text-xs text-muted-foreground">{category.count}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Quick Create Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold mb-3">Create Something New</h2>
          <p className="text-muted-foreground">Start fresh with our powerful creation tools</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <Card 
            className="group cursor-pointer hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border-2 hover:border-blue-500/50 overflow-hidden"
            onClick={createDocument}
          >
            <CardContent className="p-8 text-center relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500/20 to-transparent rounded-bl-full" />
              <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-blue-500/30">
                <FileText className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-2">New Document</h3>
              <p className="text-muted-foreground text-sm mb-4">Create rich text documents with formatting</p>
              <Button variant="outline" className="group-hover:bg-blue-500 group-hover:text-white group-hover:border-blue-500 transition-colors" disabled={creating}>
                <Plus className="h-4 w-4 mr-2" />Create Document
              </Button>
            </CardContent>
          </Card>

          <Card 
            className="group cursor-pointer hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border-2 hover:border-emerald-500/50 overflow-hidden"
            onClick={createSpreadsheet}
          >
            <CardContent className="p-8 text-center relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-emerald-500/20 to-transparent rounded-bl-full" />
              <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-emerald-500/30">
                <Table2 className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-2">New Spreadsheet</h3>
              <p className="text-muted-foreground text-sm mb-4">Organize data with powerful calculations</p>
              <Button variant="outline" className="group-hover:bg-emerald-500 group-hover:text-white group-hover:border-emerald-500 transition-colors" disabled={creating}>
                <Plus className="h-4 w-4 mr-2" />Create Spreadsheet
              </Button>
            </CardContent>
          </Card>

          <Card 
            className="group cursor-pointer hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border-2 hover:border-orange-500/50 overflow-hidden"
            onClick={createPresentation}
          >
            <CardContent className="p-8 text-center relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-500/20 to-transparent rounded-bl-full" />
              <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-orange-500/30">
                <Presentation className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-2">New Presentation</h3>
              <p className="text-muted-foreground text-sm mb-4">Create stunning slide decks</p>
              <Button variant="outline" className="group-hover:bg-orange-500 group-hover:text-white group-hover:border-orange-500 transition-colors" disabled={creating}>
                <Plus className="h-4 w-4 mr-2" />Create Presentation
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Recent Documents Section */}
      {documents.length > 0 && (
        <section className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Recent Documents</h2>
            <div className="flex gap-2">
              <Button onClick={() => setView("grid")} variant={view === "grid" ? "default" : "outline"} size="icon">
                <Grid className="h-4 w-4" />
              </Button>
              <Button onClick={() => setView("list")} variant={view === "list" ? "default" : "outline"} size="icon">
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className={view === "grid" ? "grid grid-cols-2 md:grid-cols-4 gap-4" : "space-y-2"}>
            {documents.map((doc) => (
              <Card
                key={doc.id}
                className="p-4 cursor-pointer hover:shadow-lg transition-all hover:-translate-y-1"
                onClick={() => navigate(`/document/${doc.id}`)}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                    <FileText className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{doc.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(doc.updated_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Features Bento Grid */}
      <section className="container mx-auto px-4 py-16 bg-muted/30">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3">Everything You Need</h2>
          <p className="text-muted-foreground">Powerful features for your productivity</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="font-bold text-lg mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Upload Section */}
      <section className="container mx-auto px-4 py-16">
        <Card className="bg-gradient-to-br from-primary/10 via-background to-primary/5 border-2 border-dashed border-primary/30 hover:border-primary/50 transition-colors">
          <CardContent className="p-12 text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary/20 flex items-center justify-center">
              <Upload className="h-10 w-10 text-primary" />
            </div>
            <h3 className="text-2xl font-bold mb-3">Upload Your Files</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Drag and drop files here or click to browse.
            </p>
            <Button size="lg" className="gap-2">
              <Upload className="h-5 w-5" />Browse Files
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16">
        <Card className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground overflow-hidden relative">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1920&q=80')] opacity-10 bg-cover bg-center" />
          <CardContent className="p-12 text-center relative z-10">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Start Organizing Today</h2>
            <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
              Join thousands of users who trust our platform for their document management needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" variant="secondary" className="gap-2" onClick={createDocument}>
                <FileText className="h-5 w-5" />Create Your First Document
              </Button>
              <Button size="lg" variant="outline" className="bg-transparent border-primary-foreground/30 hover:bg-primary-foreground/10 gap-2">
                Learn More<ArrowRight className="h-5 w-5" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
    </PageLayout>
  );
}