import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { WlbCategory } from "@/components/primitives";

export interface MediaNoteRow {
  id: string;
  user_id: string;
  wlb_category: WlbCategory;
  media_kind: "audio" | "video";
  source_kind: string | null;
  source_id: string | null;
  status: string;
  transcript: string | null;
  analysis: any;
  created_at: string;
}

interface Options {
  pageSize?: number;
  wlbCategory?: WlbCategory | "all";
}

/**
 * Cursor-paginated feed over media_notes for the current user.
 * Cursor is the `created_at` of the last loaded row (keyset pagination),
 * which uses idx_media_notes_user_created.
 */
export function useMediaNotesFeed({ pageSize = 20, wlbCategory = "all" }: Options = {}) {
  const [items, setItems] = useState<MediaNoteRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const cursorRef = useRef<string | null>(null);
  const userIdRef = useRef<string | null>(null);

  const fetchPage = useCallback(async (reset = false) => {
    setLoading(true);
    setError(null);
    try {
      if (!userIdRef.current) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { setHasMore(false); setItems([]); return; }
        userIdRef.current = user.id;
      }

      let q = supabase
        .from("media_notes")
        .select("id,user_id,wlb_category,media_kind,source_kind,source_id,status,transcript,analysis,created_at")
        .eq("user_id", userIdRef.current)
        .order("created_at", { ascending: false })
        .limit(pageSize);

      if (wlbCategory !== "all") q = q.eq("wlb_category", wlbCategory);
      if (!reset && cursorRef.current) q = q.lt("created_at", cursorRef.current);

      const { data, error: err } = await q;
      if (err) throw err;
      const rows = (data ?? []) as MediaNoteRow[];
      if (rows.length < pageSize) setHasMore(false); else setHasMore(true);
      if (rows.length > 0) cursorRef.current = rows[rows.length - 1].created_at;
      setItems((prev) => (reset ? rows : [...prev, ...rows]));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [pageSize, wlbCategory]);

  const refresh = useCallback(() => {
    cursorRef.current = null;
    setHasMore(true);
    return fetchPage(true);
  }, [fetchPage]);

  useEffect(() => { refresh(); /* on category change */ }, [wlbCategory]); // eslint-disable-line

  return { items, loading, error, hasMore, loadMore: () => fetchPage(false), refresh };
}
