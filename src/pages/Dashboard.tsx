import { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { MainLayout } from "@/components/layout/MainLayout";
import {
  DASHBOARD_TOOLS,
  type PanelConfig,
  getToolById,
  serializePanelLayout,
  deserializePanelLayout,
} from "@/components/dashboard/DashboardToolsRegistry";
import { DashboardPanel } from "@/components/dashboard/DashboardPanel";
import { LayoutPresetPicker, type LayoutPreset, LAYOUT_PRESETS } from "@/components/dashboard/LayoutPresetPicker";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { LogOut, Plus, Save, RotateCcw } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable";

const makePanel = (toolId: string): PanelConfig => ({
  id: crypto.randomUUID(),
  toolId,
  title: getToolById(toolId)?.label ?? toolId,
});

const DEFAULT_TOOL = "jetsi";

const Dashboard = () => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [panels, setPanels] = useState<PanelConfig[]>([makePanel(DEFAULT_TOOL)]);
  const [layout, setLayout] = useState<LayoutPreset>("full");
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("Friend");
  const [addOpen, setAddOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void loadData();
  }, []);

  const loadData = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("email")
        .eq("user_id", user.id)
        .maybeSingle();

      if (profile?.email) {
        setUserName(profile.email.split("@")[0]);
      }

      const { data: settings } = (await supabase
        .from("user_settings" as any)
        .select("dashboard_layout")
        .eq("user_id", user.id)
        .maybeSingle()) as { data: { dashboard_layout: string[] } | null };

      if (settings?.dashboard_layout?.length) {
        const loaded = deserializePanelLayout(settings.dashboard_layout);
        setPanels(loaded);
        // Infer layout from panel count
        const preset = LAYOUT_PRESETS.find((p) => p.id !== "full" && p.slots === loaded.length);
        setLayout(preset?.id ?? (loaded.length === 1 ? "full" : "2col"));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const saveLayout = async (next: PanelConfig[] = panels) => {
    try {
      setSaving(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      await supabase.from("user_settings" as any).upsert(
        {
          user_id: user.id,
          dashboard_layout: serializePanelLayout(next),
          updated_at: new Date().toISOString(),
        } as any,
        { onConflict: "user_id" },
      );

      toast({ title: "Dashboard saved" });
    } catch (error) {
      console.error(error);
      toast({ title: "Could not save dashboard", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/landing");
  };

  const updatePanel = useCallback((panelId: string, toolId: string) => {
    setPanels((prev) =>
      prev.map((p) => {
        if (p.id === panelId) {
          const tool = getToolById(toolId);
          return { ...p, toolId, title: tool?.label ?? toolId };
        }
        return p;
      })
    );
  }, []);

  const removePanel = useCallback((panelId: string) => {
    setPanels((prev) => {
      const next = prev.filter((p) => p.id !== panelId);
      if (next.length === 0) return [makePanel(DEFAULT_TOOL)];
      return next;
    });
  }, []);

  const addPanel = useCallback((toolId: string) => {
    setPanels((prev) => {
      const exists = prev.some((p) => p.toolId === toolId);
      if (exists) return prev.filter((p) => p.toolId !== toolId);
      return [...prev, makePanel(toolId)];
    });
  }, []);

  // When user picks a layout preset, adjust panel count to match
  const handleLayoutChange = useCallback((preset: LayoutPreset) => {
    setLayout(preset);
    const meta = LAYOUT_PRESETS.find((p) => p.id === preset);
    if (!meta) return;
    const neededSlots = meta.slots;

    setPanels((prev) => {
      if (prev.length === neededSlots) return prev;
      if (prev.length > neededSlots) return prev.slice(0, neededSlots);
      // Need more panels — fill with defaults
      const defaults = ["jetsi", "perspectives", "journaling", "goals", "coordinator", "bible"];
      const existing = new Set(prev.map((p) => p.toolId));
      const available = defaults.filter((d) => !existing.has(d));
      const next = [...prev];
      while (next.length < neededSlots) {
        const toolId = available.shift() ?? DASHBOARD_TOOLS[next.length % DASHBOARD_TOOLS.length].id;
        next.push(makePanel(toolId));
      }
      return next;
    });
  }, []);

  const activeToolIds = useMemo(() => new Set(panels.map((p) => p.toolId)), [panels]);

  if (loading) {
    return (
      <MainLayout>
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      </MainLayout>
    );
  }

  // Mobile: stack vertically
  if (isMobile) {
    return (
      <MainLayout>
        <div className="flex flex-col h-screen bg-background">
          <DashboardHeader
            userName={userName}
            addOpen={addOpen}
            setAddOpen={setAddOpen}
            activeToolIds={activeToolIds}
            addPanel={addPanel}
            saving={saving}
            saveLayout={() => void saveLayout()}
            handleSignOut={handleSignOut}
            resetLayout={() => { setLayout("full"); setPanels([makePanel(DEFAULT_TOOL)]); }}
            layout={layout}
            onLayoutChange={handleLayoutChange}
          />
          <div className="flex-1 overflow-y-auto">
            {panels.map((panel) => (
              <div key={panel.id} className="border-b border-border" style={{ minHeight: 280 }}>
                <DashboardPanel
                  panel={panel}
                  onChangeTool={(toolId) => updatePanel(panel.id, toolId)}
                  onRemove={() => removePanel(panel.id)}
                />
              </div>
            ))}
          </div>
        </div>
      </MainLayout>
    );
  }

  // Desktop / Tablet: render based on layout preset
  const meta = LAYOUT_PRESETS.find((p) => p.id === layout)!;

  return (
    <MainLayout>
      <div className="flex flex-col h-screen bg-background">
        <DashboardHeader
          userName={userName}
          addOpen={addOpen}
          setAddOpen={setAddOpen}
          activeToolIds={activeToolIds}
          addPanel={addPanel}
          saving={saving}
          saveLayout={() => void saveLayout()}
          handleSignOut={handleSignOut}
          resetLayout={() => { setLayout("full"); setPanels([makePanel(DEFAULT_TOOL)]); }}
          layout={layout}
          onLayoutChange={handleLayoutChange}
        />

        <div className="flex-1 overflow-hidden">
          <LayoutRenderer
            layout={layout}
            panels={panels}
            updatePanel={updatePanel}
            removePanel={removePanel}
          />
        </div>
      </div>
    </MainLayout>
  );
};

/* ── Layout Renderer ────────────────────────────────── */
const LayoutRenderer = ({
  layout,
  panels,
  updatePanel,
  removePanel,
}: {
  layout: LayoutPreset;
  panels: PanelConfig[];
  updatePanel: (id: string, toolId: string) => void;
  removePanel: (id: string) => void;
}) => {
  const p = (i: number) => panels[i];
  const slot = (i: number) => {
    const panel = p(i);
    if (!panel) return <div className="h-full bg-muted/10" />;
    return (
      <DashboardPanel
        panel={panel}
        onChangeTool={(toolId) => updatePanel(panel.id, toolId)}
        onRemove={() => removePanel(panel.id)}
      />
    );
  };

  switch (layout) {
    case "full":
      return <div className="h-full">{slot(0)}</div>;

    case "2col":
      return (
        <ResizablePanelGroup direction="horizontal" className="h-full">
          <ResizablePanel defaultSize={50} minSize={20}>{slot(0)}</ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={50} minSize={20}>{slot(1)}</ResizablePanel>
        </ResizablePanelGroup>
      );

    case "3col":
      return (
        <ResizablePanelGroup direction="horizontal" className="h-full">
          <ResizablePanel defaultSize={33} minSize={15}>{slot(0)}</ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={34} minSize={15}>{slot(1)}</ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={33} minSize={15}>{slot(2)}</ResizablePanel>
        </ResizablePanelGroup>
      );

    case "2x2":
      return (
        <ResizablePanelGroup direction="vertical" className="h-full">
          <ResizablePanel defaultSize={50} minSize={20}>
            <ResizablePanelGroup direction="horizontal" className="h-full">
              <ResizablePanel defaultSize={50} minSize={20}>{slot(0)}</ResizablePanel>
              <ResizableHandle withHandle />
              <ResizablePanel defaultSize={50} minSize={20}>{slot(1)}</ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={50} minSize={20}>
            <ResizablePanelGroup direction="horizontal" className="h-full">
              <ResizablePanel defaultSize={50} minSize={20}>{slot(2)}</ResizablePanel>
              <ResizableHandle withHandle />
              <ResizablePanel defaultSize={50} minSize={20}>{slot(3)}</ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      );

    case "1-2":
      return (
        <ResizablePanelGroup direction="horizontal" className="h-full">
          <ResizablePanel defaultSize={50} minSize={20}>{slot(0)}</ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={50} minSize={20}>
            <ResizablePanelGroup direction="vertical" className="h-full">
              <ResizablePanel defaultSize={50} minSize={20}>{slot(1)}</ResizablePanel>
              <ResizableHandle withHandle />
              <ResizablePanel defaultSize={50} minSize={20}>{slot(2)}</ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      );

    case "2-1":
      return (
        <ResizablePanelGroup direction="horizontal" className="h-full">
          <ResizablePanel defaultSize={50} minSize={20}>
            <ResizablePanelGroup direction="vertical" className="h-full">
              <ResizablePanel defaultSize={50} minSize={20}>{slot(0)}</ResizablePanel>
              <ResizableHandle withHandle />
              <ResizablePanel defaultSize={50} minSize={20}>{slot(1)}</ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={50} minSize={20}>{slot(2)}</ResizablePanel>
        </ResizablePanelGroup>
      );

    default:
      return <div className="h-full">{slot(0)}</div>;
  }
};

/* ── Header bar ─────────────────────────────────────── */
const DashboardHeader = ({
  userName,
  addOpen,
  setAddOpen,
  activeToolIds,
  addPanel,
  saving,
  saveLayout,
  handleSignOut,
  resetLayout,
  layout,
  onLayoutChange,
}: {
  userName: string;
  addOpen: boolean;
  setAddOpen: (open: boolean) => void;
  activeToolIds: Set<string>;
  addPanel: (toolId: string) => void;
  saving: boolean;
  saveLayout: () => void;
  handleSignOut: () => void;
  resetLayout: () => void;
  layout: LayoutPreset;
  onLayoutChange: (preset: LayoutPreset) => void;
}) => (
  <header className="z-30 border-b border-border bg-card/95 backdrop-blur-sm">
    <div className="flex items-center justify-between gap-2 px-3 py-1.5">
      {/* Left: Logo */}
      <div className="flex items-center gap-2 min-w-0">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
          L
        </div>
        <div className="hidden sm:block">
          <p className="text-sm font-semibold text-foreground leading-none">Dashboard</p>
          <p className="text-[10px] text-muted-foreground">Welcome, {userName}</p>
        </div>
      </div>

      {/* Center: Layout preset picker */}
      <LayoutPresetPicker selected={layout} onChange={onLayoutChange} />

      {/* Right: Actions */}
      <div className="flex items-center gap-1.5">
        <Popover open={addOpen} onOpenChange={setAddOpen}>
          <PopoverTrigger asChild>
            <Button size="sm" variant="outline" className="h-7 gap-1 text-[11px] px-2">
              <Plus className="h-3 w-3" /> Panel
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-72 max-h-[70vh] overflow-y-auto p-2" align="end">
            <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Toggle panels
            </p>
            <div className="space-y-0.5">
              {DASHBOARD_TOOLS.map((tool) => (
                <button
                  key={tool.id}
                  onClick={() => addPanel(tool.id)}
                  className="flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-accent"
                >
                  <Checkbox checked={activeToolIds.has(tool.id)} className="mt-0.5 pointer-events-none h-3.5 w-3.5" />
                  <span className="text-sm leading-none">{tool.icon}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-medium text-foreground">{tool.label}</span>
                    <span className="block text-[10px] text-muted-foreground">{tool.summary}</span>
                  </span>
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        <Button variant="ghost" size="sm" className="h-7 gap-1 text-[11px] px-2" onClick={resetLayout}>
          <RotateCcw className="h-3 w-3" />
        </Button>
        <Button variant="outline" size="sm" className="h-7 gap-1 text-[11px] px-2" onClick={saveLayout} disabled={saving}>
          <Save className="h-3 w-3" /> {saving ? "…" : "Save"}
        </Button>
        <Button variant="ghost" size="sm" className="h-7 gap-1 text-[11px] px-2" onClick={handleSignOut}>
          <LogOut className="h-3 w-3" />
        </Button>
      </div>
    </div>
  </header>
);

export default Dashboard;
