import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface StickyNote {
  id: string;
  user_id: string;
  title: string;
  content: string;
  note_color: string;
  list_type: string;
  is_pinned: boolean;
  is_floating: boolean;
  is_expanded: boolean;
  position_x: number;
  position_y: number;
  timer_seconds: number | null;
  alarm_at: string | null;
  synced_to_journal: boolean;
  created_at: string;
  updated_at: string;
}

interface FloatingNotesContextType {
  notes: StickyNote[];
  floatingNotes: StickyNote[];
  loading: boolean;
  createNote: (color?: string) => Promise<StickyNote | null>;
  updateNote: (id: string, updates: Partial<StickyNote>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  toggleFloating: (id: string) => Promise<void>;
  toggleQuickNote: () => Promise<void>;
  refreshNotes: () => Promise<void>;
}

const FloatingNotesContext = createContext<FloatingNotesContextType | null>(null);

export const useFloatingNotes = () => {
  const ctx = useContext(FloatingNotesContext);
  if (!ctx) throw new Error("useFloatingNotes must be used within FloatingNotesProvider");
  return ctx;
};

export const useFloatingNotesOptional = () => {
  return useContext(FloatingNotesContext);
};

const LOCAL_STORAGE_KEY = "sticky_notes_local";

const loadLocalNotes = (): StickyNote[] => {
  try {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch { return []; }
};

const saveLocalNotes = (notes: StickyNote[]) => {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(notes));
};

const makeLocalNote = (color: string): StickyNote => ({
  id: crypto.randomUUID(),
  user_id: "local",
  title: "",
  content: "",
  note_color: color,
  list_type: "plain",
  is_pinned: false,
  is_floating: true,
  is_expanded: false,
  position_x: 100 + Math.floor(Math.random() * 200),
  position_y: 100 + Math.floor(Math.random() * 200),
  timer_seconds: null,
  alarm_at: null,
  synced_to_journal: false,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
});

export const FloatingNotesProvider = ({ children }: { children: ReactNode }) => {
  const [notes, setNotes] = useState<StickyNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [quickNoteId, setQuickNoteId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id ?? null);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setUserId(session?.user?.id ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  const refreshNotes = useCallback(async () => {
    if (!userId) {
      // Load from localStorage when not logged in
      setNotes(loadLocalNotes());
      setLoading(false);
      return;
    }
    const { data } = await supabase
      .from("sticky_notes")
      .select("*")
      .eq("user_id", userId)
      .order("is_pinned", { ascending: false })
      .order("updated_at", { ascending: false });
    setNotes((data as StickyNote[]) ?? []);
    setLoading(false);
  }, [userId]);

  useEffect(() => { refreshNotes(); }, [refreshNotes]);

  // Persist local notes to localStorage whenever they change (if not logged in)
  useEffect(() => {
    if (!userId && !loading) {
      saveLocalNotes(notes);
    }
  }, [notes, userId, loading]);

  const createNote = async (color = "#FFF9C4") => {
    if (!userId) {
      // Create locally
      const localNote = makeLocalNote(color);
      setNotes(prev => [localNote, ...prev]);
      toast.info("Note created locally. Sign in to sync across devices.");
      return localNote;
    }
    const { data, error } = await supabase
      .from("sticky_notes")
      .insert({ user_id: userId, note_color: color, title: "", content: "", is_floating: true })
      .select()
      .single();
    if (!error && data) {
      setNotes(prev => [data as StickyNote, ...prev]);
      return data as StickyNote;
    }
    return null;
  };

  const updateNote = async (id: string, updates: Partial<StickyNote>) => {
    if (userId) {
      await supabase.from("sticky_notes").update(updates).eq("id", id);
    }
    setNotes(prev => prev.map(n => n.id === id ? { ...n, ...updates, updated_at: new Date().toISOString() } : n));
  };

  const deleteNote = async (id: string) => {
    if (userId) {
      await supabase.from("sticky_notes").delete().eq("id", id);
    }
    setNotes(prev => prev.filter(n => n.id !== id));
    if (quickNoteId === id) setQuickNoteId(null);
  };

  const toggleFloating = async (id: string) => {
    const note = notes.find(n => n.id === id);
    if (!note) return;
    await updateNote(id, { is_floating: !note.is_floating });
  };

  const toggleQuickNote = async () => {
    if (quickNoteId) {
      const existing = notes.find(n => n.id === quickNoteId);
      if (existing && existing.is_floating && !existing.is_pinned) {
        await updateNote(quickNoteId, { is_floating: false });
      }
      setQuickNoteId(null);
      return;
    }
    const note = await createNote();
    if (note) {
      setQuickNoteId(note.id);
    }
  };

  const floatingNotes = notes.filter(n => n.is_floating || n.is_pinned);

  return (
    <FloatingNotesContext.Provider value={{ notes, floatingNotes, loading, createNote, updateNote, deleteNote, toggleFloating, toggleQuickNote, refreshNotes }}>
      {children}
    </FloatingNotesContext.Provider>
  );
};
