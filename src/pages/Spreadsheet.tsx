import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { PageLayout } from "@/components/layout/PageLayout";
import { ArrowLeft, Save, Users, Plus, Trash } from "lucide-react";

interface Cell {
  value: string;
  formula?: string;
}

export default function Spreadsheet() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState("Untitled Spreadsheet");
  const [cells, setCells] = useState<{ [key: string]: Cell }>({});
  const [saving, setSaving] = useState(false);

  const rows = 20;
  const cols = 10;

  useEffect(() => {
    loadSpreadsheet();
  }, [id]);

  const loadSpreadsheet = async () => {
    const { data, error } = await supabase
      .from("spreadsheets")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      toast.error("Failed to load spreadsheet");
      navigate("/drive");
      return;
    }

    setTitle(data.title);
    const sheetData = data.data as any;
    setCells(sheetData?.cells || {});
  };

  const saveSpreadsheet = async () => {
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();

    const { error } = await supabase
      .from("spreadsheets")
      .update({
        title,
        data: { cells } as any,
        last_edited_by: user?.id,
      })
      .eq("id", id);

    setSaving(false);

    if (error) {
      toast.error("Failed to save spreadsheet");
    } else {
      toast.success("Spreadsheet saved");
    }
  };

  const updateCell = (row: number, col: number, value: string) => {
    const key = `${row}-${col}`;
    setCells((prev) => ({
      ...prev,
      [key]: { value },
    }));
  };

  const getColumnLabel = (col: number) => {
    return String.fromCharCode(65 + col);
  };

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
              <Button onClick={saveSpreadsheet}>
                <Save className="h-4 w-4 mr-2" />
                Save
              </Button>
              <Button variant="outline" size="icon">
                <Users className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Spreadsheet Grid */}
      <div className="overflow-auto p-4">
        <table className="border-collapse">
          <thead>
            <tr>
              <th className="border bg-muted w-12 h-8"></th>
              {Array.from({ length: cols }).map((_, col) => (
                <th key={col} className="border bg-muted px-2 py-1 text-sm font-medium min-w-[100px]">
                  {getColumnLabel(col)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }).map((_, row) => (
              <tr key={row}>
                <td className="border bg-muted px-2 py-1 text-sm font-medium text-center">
                  {row + 1}
                </td>
                {Array.from({ length: cols }).map((_, col) => {
                  const key = `${row}-${col}`;
                  return (
                    <td key={col} className="border p-0">
                      <Input
                        value={cells[key]?.value || ""}
                        onChange={(e) => updateCell(row, col, e.target.value)}
                        className="border-0 rounded-none h-8 focus-visible:ring-1"
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
    </PageLayout>
  );
}
