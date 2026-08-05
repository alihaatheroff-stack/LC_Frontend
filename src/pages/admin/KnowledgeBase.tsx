import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Save, Trash2, FileText, Upload, Database, Search, RefreshCw, Pencil, FileUp, X, Check, GripVertical, Power, Star } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";

interface KnowledgeChunk {
  id: string;
  title: string;
  content: string;
  category: string | null;
  keywords: string[] | null;
  section_order: number;
  word_count: number;
  created_at: string;
  is_enabled: boolean;
  priority: number;
}

const CATEGORIES = [
  "Mission & Vision",
  "Journey Steps",
  "Demographics",
  "Platforms",
  "Pledge Levels",
  "Funding",
  "Organization",
  "Values & Principles",
  "Scripture",
  "Other"
];

export default function KnowledgeBase() {
  const [chunks, setChunks] = useState<KnowledgeChunk[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  
  // Form state for new/edit chunk
  const [editingChunk, setEditingChunk] = useState<KnowledgeChunk | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newKeywords, setNewKeywords] = useState("");
  const [bulkContent, setBulkContent] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [selectedChunks, setSelectedChunks] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState("manage");
  
  // Drag and drop state
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Delete confirmation dialog
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'single' | 'selected' | 'all', id?: string, title?: string } | null>(null);
  
  // Edit dialog
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  
  // Drag reorder state
  const [draggedChunk, setDraggedChunk] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<'order' | 'priority' | 'category' | 'enabled'>('priority');

  useEffect(() => {
    fetchChunks();
  }, []);

  const fetchChunks = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('knowledge_base_chunks')
      .select('*')
      .order('section_order', { ascending: true });
    
    if (error) {
      toast.error("Failed to load knowledge base: " + error.message);
      console.error(error);
    } else {
      setChunks(data || []);
    }
    setLoading(false);
  };

  const handleSaveChunk = async () => {
    if (!newTitle.trim() || !newContent.trim()) {
      toast.error("Title and content are required");
      return;
    }

    setIsSaving(true);
    const keywords = newKeywords.split(',').map(k => k.trim()).filter(Boolean);

    if (editingChunk) {
      const { error } = await supabase
        .from('knowledge_base_chunks')
        .update({
          title: newTitle,
          content: newContent,
          category: newCategory || null,
          keywords: keywords.length > 0 ? keywords : null,
        })
        .eq('id', editingChunk.id);

      if (error) {
        toast.error("Failed to update: " + error.message);
      } else {
        toast.success("Chunk updated!");
        setEditDialogOpen(false);
        resetForm();
        fetchChunks();
      }
    } else {
      const { error } = await supabase
        .from('knowledge_base_chunks')
        .insert({
          title: newTitle,
          content: newContent,
          category: newCategory || null,
          keywords: keywords.length > 0 ? keywords : null,
          section_order: chunks.length,
        });

      if (error) {
        toast.error("Failed to add: " + error.message);
        console.error(error);
      } else {
        toast.success("Chunk added!");
        resetForm();
        fetchChunks();
      }
    }
    setIsSaving(false);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    
    setIsSaving(true);
    let error;
    
    if (deleteTarget.type === 'single' && deleteTarget.id) {
      const result = await supabase
        .from('knowledge_base_chunks')
        .delete()
        .eq('id', deleteTarget.id);
      error = result.error;
    } else if (deleteTarget.type === 'selected') {
      const result = await supabase
        .from('knowledge_base_chunks')
        .delete()
        .in('id', Array.from(selectedChunks));
      error = result.error;
    } else if (deleteTarget.type === 'all') {
      const result = await supabase
        .from('knowledge_base_chunks')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000');
      error = result.error;
    }

    if (error) {
      toast.error("Delete failed: " + error.message);
    } else {
      toast.success(
        deleteTarget.type === 'all' ? "All chunks deleted!" :
        deleteTarget.type === 'selected' ? `Deleted ${selectedChunks.size} chunks!` :
        "Chunk deleted!"
      );
      setSelectedChunks(new Set());
      fetchChunks();
    }
    
    setDeleteDialogOpen(false);
    setDeleteTarget(null);
    setIsSaving(false);
  };

  const handleEditChunk = (chunk: KnowledgeChunk) => {
    setEditingChunk(chunk);
    setNewTitle(chunk.title);
    setNewContent(chunk.content);
    setNewCategory(chunk.category || "");
    setNewKeywords(chunk.keywords?.join(', ') || "");
    setEditDialogOpen(true);
  };

  const resetForm = () => {
    setNewTitle("");
    setNewContent("");
    setNewCategory("");
    setNewKeywords("");
    setEditingChunk(null);
  };

  // Drag and drop handlers
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    const validFiles = files.filter(f => 
      f.type === 'application/pdf' || 
      f.type === 'text/plain' || 
      f.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      f.type === 'application/msword' ||
      f.name.endsWith('.txt') ||
      f.name.endsWith('.md') ||
      f.name.endsWith('.docx') ||
      f.name.endsWith('.doc')
    );
    
    if (validFiles.length === 0) {
      toast.error("Please drop PDF, DOCX, or text files");
      return;
    }
    
    setUploadedFiles(prev => [...prev, ...validFiles]);
    toast.success(`Added ${validFiles.length} file(s)`);
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setUploadedFiles(prev => [...prev, ...files]);
  };

  const processUploadedFiles = async () => {
    if (uploadedFiles.length === 0) {
      toast.error("No files to process");
      return;
    }

    setIsProcessing(true);
    let totalImported = 0;

    for (const file of uploadedFiles) {
      try {
        toast.info(`Processing ${file.name}...`);
        
        // Send file to edge function for server-side processing
        const formData = new FormData();
        formData.append('file', file);
        
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/parse-pdf`,
          {
            method: 'POST',
            body: formData,
          }
        );
        
        const result = await response.json();
        
        if (result.success) {
          totalImported += result.chunks;
          toast.success(`${file.name}: ${result.chunks} chunks imported`);
        } else if (result.error) {
          toast.error(`${file.name}: ${result.error}`);
        }
      } catch (err) {
        console.error(`Error processing ${file.name}:`, err);
        toast.error(`Failed to process ${file.name}`);
      }
    }

    toast.success(`Total: ${totalImported} chunks imported from ${uploadedFiles.length} file(s)`);
    setUploadedFiles([]);
    fetchChunks();
    setIsProcessing(false);
  };

  const handleBulkImport = async () => {
    if (!bulkContent.trim()) {
      toast.error("Please paste content to import");
      return;
    }

    setIsSaving(true);
    const sections = bulkContent.split(/(?=^#{1,2}\s)/m).filter(s => s.trim());
    
    let imported = 0;
    for (const section of sections) {
      const lines = section.trim().split('\n');
      const titleLine = lines[0].replace(/^#+\s*/, '').trim();
      const content = lines.slice(1).join('\n').trim();
      
      if (titleLine && content) {
        const { error } = await supabase
          .from('knowledge_base_chunks')
          .insert({
            title: titleLine,
            content: content,
            section_order: chunks.length + imported,
          });
        
        if (!error) imported++;
      }
    }

    toast.success(`Imported ${imported} sections`);
    setBulkContent("");
    fetchChunks();
    setIsSaving(false);
  };

  const toggleChunkSelection = (id: string) => {
    setSelectedChunks(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedChunks.size === filteredChunks.length) {
      setSelectedChunks(new Set());
    } else {
      setSelectedChunks(new Set(filteredChunks.map(c => c.id)));
    }
  };

  // Toggle chunk enabled status
  const toggleChunkEnabled = async (id: string, currentState: boolean) => {
    const { error } = await supabase
      .from('knowledge_base_chunks')
      .update({ is_enabled: !currentState })
      .eq('id', id);
    
    if (error) {
      toast.error("Failed to update status");
    } else {
      setChunks(prev => prev.map(c => c.id === id ? { ...c, is_enabled: !currentState } : c));
      toast.success(!currentState ? "Chunk enabled" : "Chunk disabled");
    }
  };

  // Update chunk priority
  const updatePriority = async (id: string, newPriority: number) => {
    const { error } = await supabase
      .from('knowledge_base_chunks')
      .update({ priority: newPriority })
      .eq('id', id);
    
    if (error) {
      toast.error("Failed to update priority");
    } else {
      setChunks(prev => prev.map(c => c.id === id ? { ...c, priority: newPriority } : c));
    }
  };

  // Drag and drop handlers for reordering
  const handleDragStart = (e: React.DragEvent, chunkId: string) => {
    setDraggedChunk(chunkId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDraggedChunk(null);
  };

  const handleDragOverChunk = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDropOnChunk = async (e: React.DragEvent, targetChunkId: string) => {
    e.preventDefault();
    if (!draggedChunk || draggedChunk === targetChunkId) return;

    const draggedIndex = sortedChunks.findIndex(c => c.id === draggedChunk);
    const targetIndex = sortedChunks.findIndex(c => c.id === targetChunkId);
    
    if (draggedIndex === -1 || targetIndex === -1) return;

    // Get the chunks to swap
    const draggedItem = sortedChunks[draggedIndex];
    const targetItem = sortedChunks[targetIndex];

    // Swap section_order values
    await Promise.all([
      supabase.from('knowledge_base_chunks').update({ section_order: targetItem.section_order }).eq('id', draggedItem.id),
      supabase.from('knowledge_base_chunks').update({ section_order: draggedItem.section_order }).eq('id', targetItem.id)
    ]);

    setDraggedChunk(null);
    fetchChunks();
    toast.success("Reordered");
  };

  // Bulk toggle enabled
  const bulkToggleEnabled = async (enabled: boolean) => {
    const { error } = await supabase
      .from('knowledge_base_chunks')
      .update({ is_enabled: enabled })
      .in('id', Array.from(selectedChunks));
    
    if (error) {
      toast.error("Failed to update");
    } else {
      setChunks(prev => prev.map(c => selectedChunks.has(c.id) ? { ...c, is_enabled: enabled } : c));
      toast.success(`${selectedChunks.size} chunks ${enabled ? 'enabled' : 'disabled'}`);
      setSelectedChunks(new Set());
    }
  };

  // Bulk set priority
  const bulkSetPriority = async (priority: number) => {
    const { error } = await supabase
      .from('knowledge_base_chunks')
      .update({ priority })
      .in('id', Array.from(selectedChunks));
    
    if (error) {
      toast.error("Failed to update priority");
    } else {
      setChunks(prev => prev.map(c => selectedChunks.has(c.id) ? { ...c, priority } : c));
      toast.success(`Set priority to ${priority} for ${selectedChunks.size} chunks`);
      setSelectedChunks(new Set());
    }
  };

  const filteredChunks = chunks.filter(chunk => {
    const matchesSearch = !searchQuery || 
      chunk.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      chunk.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || chunk.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Sort chunks based on sort mode
  const sortedChunks = [...filteredChunks].sort((a, b) => {
    switch (sortMode) {
      case 'priority':
        return (b.priority || 0) - (a.priority || 0);
      case 'category':
        return (a.category || 'zzz').localeCompare(b.category || 'zzz');
      case 'enabled':
        return (b.is_enabled ? 1 : 0) - (a.is_enabled ? 1 : 0);
      default:
        return a.section_order - b.section_order;
    }
  });

  const totalWords = chunks.reduce((sum, c) => sum + (c.word_count || 0), 0);
  const totalChunks = chunks.length;

  return (
    <div className="container mx-auto py-8 px-4 max-w-7xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Database className="h-8 w-8" />
            RAG Knowledge Base
          </h1>
          <p className="text-muted-foreground mt-1">
            Drag & drop PDF, DOCX, or text files. DeepSeek searches these for answers.
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="secondary">{totalChunks} chunks</Badge>
          <Badge variant="outline">{totalWords.toLocaleString()} words</Badge>
        </div>
      </div>

      {/* Drag & Drop Zone */}
      <Card 
        className={`mb-6 border-2 border-dashed transition-colors ${isDragging ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <CardContent className="py-8 text-center">
          <FileUp className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-lg font-medium mb-2">
            {isDragging ? "Drop files here..." : "Drag & Drop Files Here"}
          </p>
          <p className="text-sm text-muted-foreground mb-4">
            Supports PDF, DOCX, TXT, and MD files
          </p>
          <div className="flex justify-center gap-2">
            <label className="cursor-pointer">
              <input
                type="file"
                multiple
                accept=".pdf,.txt,.md,.docx,.doc,text/plain,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword"
                onChange={handleFileInput}
                className="hidden"
              />
              <Button variant="outline" asChild>
                <span><Upload className="h-4 w-4 mr-2" />Browse Files</span>
              </Button>
            </label>
          </div>
          
          {uploadedFiles.length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="text-sm font-medium">{uploadedFiles.length} file(s) ready:</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {uploadedFiles.map((file, i) => (
                  <Badge key={i} variant="secondary" className="flex items-center gap-1">
                    <FileText className="h-3 w-3" />
                    {file.name}
                    <button onClick={() => setUploadedFiles(prev => prev.filter((_, idx) => idx !== i))}>
                      <X className="h-3 w-3 hover:text-destructive" />
                    </button>
                  </Badge>
                ))}
              </div>
              <Button onClick={processUploadedFiles} disabled={isProcessing} className="mt-2">
                {isProcessing ? "Processing..." : `Process ${uploadedFiles.length} File(s)`}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="manage">Manage Chunks</TabsTrigger>
          <TabsTrigger value="add">Add New</TabsTrigger>
          <TabsTrigger value="bulk">Paste Text</TabsTrigger>
          <TabsTrigger value="stats">Stats</TabsTrigger>
        </TabsList>

        <TabsContent value="manage">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-4">
                  <CardTitle>Knowledge Chunks</CardTitle>
                  {selectedChunks.size > 0 && (
                    <Badge variant="destructive">{selectedChunks.size} selected</Badge>
                  )}
                </div>
                <div className="flex gap-2 flex-wrap">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search chunks..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 w-[200px]"
                    />
                  </div>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger className="w-[150px]">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {CATEGORIES.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button variant="outline" size="icon" onClick={fetchChunks}>
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              {/* Bulk Actions */}
              <div className="flex gap-2 mt-4 flex-wrap items-center">
                <Button variant="outline" size="sm" onClick={toggleSelectAll}>
                  {selectedChunks.size === sortedChunks.length && sortedChunks.length > 0 ? "Deselect All" : "Select All"}
                </Button>
                
                {selectedChunks.size > 0 && (
                  <>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => bulkToggleEnabled(true)}
                    >
                      <Power className="h-4 w-4 mr-1" />
                      Enable
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => bulkToggleEnabled(false)}
                    >
                      <Power className="h-4 w-4 mr-1" />
                      Disable
                    </Button>
                    <Select onValueChange={(v) => bulkSetPriority(parseInt(v))}>
                      <SelectTrigger className="w-[130px] h-8">
                        <SelectValue placeholder="Set Priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="10">High (10)</SelectItem>
                        <SelectItem value="5">Medium (5)</SelectItem>
                        <SelectItem value="1">Low (1)</SelectItem>
                        <SelectItem value="0">None (0)</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button 
                      variant="destructive" 
                      size="sm"
                      onClick={() => {
                        setDeleteTarget({ type: 'selected' });
                        setDeleteDialogOpen(true);
                      }}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete ({selectedChunks.size})
                    </Button>
                  </>
                )}
                
                <div className="flex-1" />
                
                {/* Sort Mode */}
                <span className="text-sm text-muted-foreground">Sort:</span>
                <Select value={sortMode} onValueChange={(v: typeof sortMode) => setSortMode(v)}>
                  <SelectTrigger className="w-[120px] h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="priority">Priority</SelectItem>
                    <SelectItem value="order">Order</SelectItem>
                    <SelectItem value="category">Category</SelectItem>
                    <SelectItem value="enabled">Enabled</SelectItem>
                  </SelectContent>
                </Select>
                
                {chunks.length > 0 && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="text-destructive border-destructive hover:bg-destructive/10"
                    onClick={() => {
                      setDeleteTarget({ type: 'all' });
                      setDeleteDialogOpen(true);
                    }}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete All
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <p className="text-center text-muted-foreground py-8">Loading...</p>
              ) : sortedChunks.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No knowledge chunks yet.</p>
                  <p className="text-sm text-muted-foreground">Drag & drop files above or use "Add New".</p>
                </div>
              ) : (
                <ScrollArea className="h-[500px] pr-4">
                  <div className="space-y-3">
                    {sortedChunks.map((chunk) => (
                      <Card 
                        key={chunk.id} 
                        draggable
                        onDragStart={(e) => handleDragStart(e, chunk.id)}
                        onDragEnd={handleDragEnd}
                        onDragOver={handleDragOverChunk}
                        onDrop={(e) => handleDropOnChunk(e, chunk.id)}
                        className={`p-4 transition-all cursor-grab active:cursor-grabbing ${selectedChunks.has(chunk.id) ? 'ring-2 ring-primary bg-primary/5' : ''} ${!chunk.is_enabled ? 'opacity-50 bg-muted/30' : ''} ${draggedChunk === chunk.id ? 'opacity-50 ring-2 ring-dashed ring-primary' : ''}`}
                      >
                        <div className="flex justify-between items-start gap-4">
                          <div className="flex items-start gap-3">
                            {/* Drag handle */}
                            <div className="flex items-center text-muted-foreground hover:text-foreground cursor-grab active:cursor-grabbing">
                              <GripVertical className="h-5 w-5" />
                            </div>
                            
                            <Checkbox
                              checked={selectedChunks.has(chunk.id)}
                              onCheckedChange={() => toggleChunkSelection(chunk.id)}
                              className="mt-1"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1 flex-wrap">
                                <h3 className="font-semibold">{chunk.title}</h3>
                                {chunk.category && (
                                  <Badge variant="outline" className="text-xs">{chunk.category}</Badge>
                                )}
                                {(chunk.priority || 0) > 0 && (
                                  <Badge variant="secondary" className="text-xs flex items-center gap-0.5">
                                    <Star className="h-3 w-3" />
                                    {chunk.priority}
                                  </Badge>
                                )}
                                {!chunk.is_enabled && (
                                  <Badge variant="destructive" className="text-xs">Disabled</Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground line-clamp-2">{chunk.content}</p>
                              <p className="text-xs text-muted-foreground mt-1">{chunk.word_count || 0} words</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {/* Priority selector */}
                            <Select 
                              value={String(chunk.priority || 0)} 
                              onValueChange={(v) => updatePriority(chunk.id, parseInt(v))}
                            >
                              <SelectTrigger className="w-[80px] h-8">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="10">10</SelectItem>
                                <SelectItem value="5">5</SelectItem>
                                <SelectItem value="1">1</SelectItem>
                                <SelectItem value="0">0</SelectItem>
                              </SelectContent>
                            </Select>
                            
                            {/* Enable/Disable toggle */}
                            <Switch
                              checked={chunk.is_enabled !== false}
                              onCheckedChange={() => toggleChunkEnabled(chunk.id, chunk.is_enabled !== false)}
                            />
                            
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleEditChunk(chunk)}
                            >
                              <Pencil className="h-3 w-3 mr-1" />
                              Edit
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="text-destructive hover:bg-destructive/10"
                              onClick={() => {
                                setDeleteTarget({ type: 'single', id: chunk.id, title: chunk.title });
                                setDeleteDialogOpen(true);
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="add">
          <Card>
            <CardHeader>
              <CardTitle>Add New Chunk</CardTitle>
              <CardDescription>
                Add a section of your documentation. Each chunk should focus on one topic.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium">Title *</label>
                <Input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Journey Step 1: Select Current State"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Category</label>
                <Select value={newCategory} onValueChange={setNewCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Keywords (comma-separated)</label>
                <Input
                  value={newKeywords}
                  onChange={(e) => setNewKeywords(e.target.value)}
                  placeholder="e.g., state, thriving, persevering, neutral, challenged"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Content *</label>
                <Textarea
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Paste the full content of this section..."
                  className="min-h-[300px] font-mono text-sm"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {newContent.split(/\s+/).filter(Boolean).length} words
                </p>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleSaveChunk} disabled={isSaving}>
                  <Save className="h-4 w-4 mr-2" />
                  {isSaving ? "Saving..." : "Add Chunk"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bulk">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Paste Text Content
              </CardTitle>
              <CardDescription>
                Paste your documentation below. It splits by markdown headers (# or ##) into separate chunks.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <AlertTitle>How to Import</AlertTitle>
                <AlertDescription>
                  <ol className="list-decimal ml-4 mt-2 space-y-1 text-sm">
                    <li>Copy text from your PDF, Word, or document</li>
                    <li>Paste below - use # headers to split into chunks</li>
                    <li>Click "Import" to save all sections</li>
                  </ol>
                </AlertDescription>
              </Alert>
              <Textarea
                value={bulkContent}
                onChange={(e) => setBulkContent(e.target.value)}
                placeholder={`# Mission & Vision
Jesus-Network aims to unite 2.4 billion Christians...

## Journey Step 1
Select your current state: Thriving, Persevering...

## Journey Step 2
Work-Life Balance focuses on...`}
                className="min-h-[400px] font-mono text-sm"
              />
              <p className="text-sm text-muted-foreground">
                {bulkContent.split(/\s+/).filter(Boolean).length.toLocaleString()} words | 
                ~{bulkContent.split(/(?=^#{1,2}\s)/m).filter(s => s.trim()).length} sections
              </p>
              <Button onClick={handleBulkImport} disabled={isSaving || !bulkContent.trim()}>
                <Upload className="h-4 w-4 mr-2" />
                {isSaving ? "Importing..." : "Import Sections"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stats">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Total Chunks</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-bold">{totalChunks}</p>
                <p className="text-sm text-muted-foreground">searchable sections</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Total Words</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-bold">{totalWords.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">across all chunks</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Categories Used</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-bold">
                  {new Set(chunks.filter(c => c.category).map(c => c.category)).size}
                </p>
                <p className="text-sm text-muted-foreground">of {CATEGORIES.length} available</p>
              </CardContent>
            </Card>
          </div>
          
          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Category Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {CATEGORIES.map(cat => {
                  const count = chunks.filter(c => c.category === cat).length;
                  const words = chunks.filter(c => c.category === cat).reduce((sum, c) => sum + (c.word_count || 0), 0);
                  return (
                    <div key={cat} className="flex justify-between items-center py-1 border-b border-border/50">
                      <span className="text-sm">{cat}</span>
                      <div className="flex gap-4 text-sm text-muted-foreground">
                        <span>{count} chunks</span>
                        <span>{words.toLocaleString()} words</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {deleteTarget?.type === 'all' ? 'Delete ALL chunks?' :
               deleteTarget?.type === 'selected' ? `Delete ${selectedChunks.size} selected chunks?` :
               `Delete "${deleteTarget?.title}"?`}
            </DialogTitle>
            <DialogDescription>
              This action cannot be undone. 
              {deleteTarget?.type === 'all' && ` All ${chunks.length} chunks will be permanently removed.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={isSaving}>
              {isSaving ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={(open) => {
        setEditDialogOpen(open);
        if (!open) resetForm();
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Chunk</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium">Title *</label>
              <Input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Category</label>
              <Select value={newCategory} onValueChange={setNewCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map(cat => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">Keywords</label>
              <Input
                value={newKeywords}
                onChange={(e) => setNewKeywords(e.target.value)}
                placeholder="comma-separated"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Content *</label>
              <Textarea
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                className="min-h-[250px] font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground mt-1">
                {newContent.split(/\s+/).filter(Boolean).length} words
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveChunk} disabled={isSaving}>
              <Check className="h-4 w-4 mr-2" />
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
