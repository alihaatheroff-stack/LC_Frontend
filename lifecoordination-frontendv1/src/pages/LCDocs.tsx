import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { getDevModeUser } from "@/lib/devMode";
import { Header } from "@/components/layout/Header";
import { MainLayout } from "@/components/layout/MainLayout";
import { LeftSidebarProvider } from "@/components/layout/LeftSidebarContext";
import {
  FileText,
  Plus,
  Clock,
  Search,
  Grid,
  List,
  Star,
  MoreVertical,
  Trash2,
  Copy,
  Share2,
  FolderOpen,
  BookOpen
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";

export default function LCDocs() {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      const { data } = await supabase
        .from("documents")
        .select("*")
        .order("updated_at", { ascending: false });
      if (data) {
        // Dedupe by id to ensure each recent document only shows once
        const seen = new Set<string>();
        const unique = data.filter((d: any) => {
          if (seen.has(d.id)) return false;
          seen.add(d.id);
          return true;
        });
        setDocuments(unique);
      }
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
        content: { text: "" },
        owner_id: user.id,
      })
      .select()
      .single();

    setCreating(false);

    if (error) {
      toast.error("Failed to create document");
      return;
    }

    if (data) {
      navigate(`/document/${data.id}`);
    }
  };

  const deleteDocument = async (id: string) => {
    const { error } = await supabase.from("documents").delete().eq("id", id);
    if (error) {
      toast.error("Failed to delete document");
    } else {
      toast.success("Document deleted");
      loadDocuments();
    }
  };

  const duplicateDocument = async (doc: any) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from("documents").insert({
      title: `${doc.title} (Copy)`,
      content: doc.content,
      owner_id: user.id,
    });

    if (error) {
      toast.error("Failed to duplicate document");
    } else {
      toast.success("Document duplicated");
      loadDocuments();
    }
  };

  const filteredDocs = documents.filter(doc => 
    doc.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  };

  return (
    <LeftSidebarProvider>
      <div className="min-h-screen bg-background">
        <Header defaultNavigationHidden />
        <MainLayout skipProvider>
      {/* Header */}
      <div className="border-b bg-card sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                <FileText className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold">LC Docs</h1>
                <p className="text-xs text-muted-foreground">Create & Edit Documents</p>
              </div>
            </div>
            <Button onClick={createDocument} disabled={creating} className="gap-2">
              <Plus className="h-4 w-4" />
              {creating ? "Creating..." : "Create Document"}
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Search and View Toggle */}
        <div className="flex items-center justify-between mb-6">
          <div className="relative max-w-md flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search documents..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant={view === "grid" ? "secondary" : "ghost"} 
              size="icon"
              onClick={() => setView("grid")}
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button 
              variant={view === "list" ? "secondary" : "ghost"} 
              size="icon"
              onClick={() => setView("list")}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Quick Start Templates */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold mb-4">Start a new document</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <Card 
              className="cursor-pointer hover:shadow-lg transition-all hover:-translate-y-1 border-2 border-dashed border-primary/30 hover:border-primary"
              onClick={createDocument}
            >
              <CardContent className="p-6 flex flex-col items-center justify-center text-center min-h-[140px]">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                  <Plus className="h-6 w-6 text-primary" />
                </div>
                <span className="font-medium text-sm">Blank Document</span>
              </CardContent>
            </Card>
            
            <Card
              className="cursor-pointer hover:shadow-lg transition-all hover:-translate-y-1 border-2 border-primary/40 bg-primary/5"
              onClick={() => navigate("/system")}
            >
              <CardContent className="p-6 flex flex-col items-center justify-center text-center min-h-[140px]">
                <div className="w-12 h-12 rounded-full bg-primary/15 flex items-center justify-center mb-3">
                  <BookOpen className="h-6 w-6 text-primary" />
                </div>
                <span className="font-medium text-sm">Story-Tell</span>
                <span className="text-[10px] text-muted-foreground mt-1">Begin from a section</span>
              </CardContent>
            </Card>

            {[
              { name: "Resume", icon: "📄" },
              { name: "Letter", icon: "✉️" },
              { name: "Report", icon: "📊" },
              { name: "Proposal", icon: "📋" },
              { name: "Notes", icon: "📝" },
            ].map((template) => (
              <Card
                key={template.name}
                className="cursor-pointer hover:shadow-lg transition-all hover:-translate-y-1"
                onClick={createDocument}
              >
                <CardContent className="p-6 flex flex-col items-center justify-center text-center min-h-[140px]">
                  <span className="text-3xl mb-3">{template.icon}</span>
                  <span className="font-medium text-sm">{template.name}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Recent Documents */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Recent documents</h2>
            <Button variant="ghost" size="sm" className="gap-2">
              <FolderOpen className="h-4 w-4" />
              View All
            </Button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-4">
                    <div className="h-32 bg-muted rounded mb-3" />
                    <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                    <div className="h-3 bg-muted rounded w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredDocs.length === 0 ? (
            <Card className="p-12 text-center">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="font-semibold mb-2">No documents yet</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Create your first document to get started
              </p>
              <Button onClick={createDocument}>
                <Plus className="h-4 w-4 mr-2" />
                Create Document
              </Button>
            </Card>
          ) : view === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredDocs.map((doc) => (
                <Card 
                  key={doc.id} 
                  className="group cursor-pointer hover:shadow-lg transition-all hover:-translate-y-1"
                  onClick={() => navigate(`/document/${doc.id}`)}
                >
                  <CardContent className="p-0">
                    {/* Document Preview */}
                    <div className="h-36 bg-gradient-to-br from-muted/50 to-muted p-4 border-b relative">
                      <div className="text-xs text-muted-foreground line-clamp-5">
                        {doc.content?.text || "Empty document"}
                      </div>
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); duplicateDocument(doc); }}>
                              <Copy className="h-4 w-4 mr-2" /> Duplicate
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                              <Share2 className="h-4 w-4 mr-2" /> Share
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-destructive"
                              onClick={(e) => { e.stopPropagation(); deleteDocument(doc.id); }}
                            >
                              <Trash2 className="h-4 w-4 mr-2" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                    {/* Document Info */}
                    <div className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium truncate">{doc.title}</h3>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                            <Clock className="h-3 w-3" />
                            {formatDate(doc.updated_at)}
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100">
                          <Star className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-0">
                {filteredDocs.map((doc, idx) => (
                  <div 
                    key={doc.id}
                    className={`flex items-center gap-4 p-4 hover:bg-muted/50 cursor-pointer transition-colors ${
                      idx !== filteredDocs.length - 1 ? "border-b" : ""
                    }`}
                    onClick={() => navigate(`/document/${doc.id}`)}
                  >
                    <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                      <FileText className="h-5 w-5 text-blue-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium truncate">{doc.title}</h3>
                      <p className="text-xs text-muted-foreground truncate">
                        {doc.content?.text?.substring(0, 100) || "Empty document"}
                      </p>
                    </div>
                    <div className="text-xs text-muted-foreground whitespace-nowrap">
                      {formatDate(doc.updated_at)}
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); duplicateDocument(doc); }}>
                          <Copy className="h-4 w-4 mr-2" /> Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                          <Share2 className="h-4 w-4 mr-2" /> Share
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="text-destructive"
                          onClick={(e) => { e.stopPropagation(); deleteDocument(doc.id); }}
                        >
                          <Trash2 className="h-4 w-4 mr-2" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
        </MainLayout>
      </div>
    </LeftSidebarProvider>
  );
}
