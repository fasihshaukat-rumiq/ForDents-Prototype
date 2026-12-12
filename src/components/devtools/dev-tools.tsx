"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Crosshair, Eye, PanelLeft, PanelRight, Redo2, SlidersHorizontal, Undo2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { DUR, EASE, DIST } from "@/lib/motion";
import type { Tweaks } from "@/lib/tweaks";
import { listChanges } from "@/lib/changes";
import { setPanelPrefs, usePanelPrefs } from "@/lib/panel-prefs";
import { useTweaks } from "./tweaks-provider";
import { BreakpointBadge, GridOverlay } from "./overlays";
import { GroupScope } from "./controls";
import { ThemeStyle } from "./theme-style";
import { BrandTab } from "./brand-tab";
import { AllSettings, SearchBox, ViewTabs, jumpToGroup } from "./nav";
import { VIEW_LABEL, type PanelTab, type View } from "./views";
import type { Entry } from "./search-index";
import { ComponentsTab } from "./components-tab";
import { ShapeTab } from "./shape-tab";
import { IconsMediaTab } from "./icons-tab";
import { MotionTab } from "./motion-tab";
import { A11yTab } from "./a11y-tab";
import { A11yLayer } from "./a11y-layer";
import { ExportTab } from "./export-tab";
import { ColorsTab } from "./colors-tab";
import { TypographyTab } from "./type-tab";
import { ContentTab } from "./content-tab";
import { VersionsTab } from "./versions-tab";
import { InlineTextEditor } from "./inline-edit";
import { DebugTab, LayoutTab, LooksTab } from "./misc-tabs";
import { QuickScreen } from "./quick";
import { ChangesView } from "./changes-view";
import { GuardBanner, useGuardrails } from "./guard";
import { PickedScreen } from "./element-settings";
import { IS_SINGLE } from "@/lib/site-mode";
import { useDevFlag } from "@/lib/dev-flag";
import { SingleDevTools } from "./single-panel";
import { EditsApplier, EditsList, ElementEditor, PickLayer, SelectionBox } from "./inspector";

/*
  Design panel for the founder and team (not for visitors). It opens on the Quick screen with the settings people use
  most; everything else is under "All settings". Site-wide settings write CSS variables on <html> (lib/tweaks.ts);
  picking an element adds CSS rules for that one element (inspector.tsx). Everything is saved in localStorage.
  Remove before launch.
*/

const DEMO_KEY = "fordents-demo-v1";
const MOBILE_QUERY = "(max-width: 767.98px)";

function subscribeMobile(cb: () => void) {
  const mq = window.matchMedia(MOBILE_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
/** True on phones, where the panel becomes a bottom sheet. */
function useIsMobile() {
  return React.useSyncExternalStore(
    subscribeMobile,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false,
  );
}

/** Single-site mode shows only the theme picker; the full panel below returns with SITE_MODE = "full". */
export function DevTools() {
  const dev = useDevFlag();
  void dev; // the ?dev=1 gate (lib/dev-flag.ts) is no longer used: the 3-colour picker shows for everyone
  if (IS_SINGLE) return <SingleDevTools />;
  return <DevToolsFull />;
}

function DevToolsFull() {
  const { tweaks: live, saved: t, patch, reset, setTweaks, undo, redo, canUndo, canRedo, original, setOriginal } = useTweaks();
  const pathname = usePathname();
  const prefs = usePanelPrefs();
  const side = prefs.side;
  const isMobile = useIsMobile();

  const [inlineEdit, setInlineEdit] = React.useState(false);
  const [targetsOn, setTargetsOn] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [view, setView] = React.useState<View>("Quick");
  const [picking, setPicking] = React.useState(false);
  const [selected, setSelected] = React.useState<Element | null>(null);
  const searchRef = React.useRef<HTMLInputElement>(null);
  const bodyRef = React.useRef<HTMLDivElement>(null);

  const changes = React.useMemo(() => listChanges(t), [t]);
  const changeCount = changes.length;
  const goTab = React.useCallback((tab: View, group?: string) => {
    setView(tab);
    setPicking(false);
    if (group) window.setTimeout(() => jumpToGroup(group), 120);
  }, []);
  const jump = React.useCallback(
    (e: Entry) => {
      goTab(e.tab, e.group);
      if (!e.group) bodyRef.current?.scrollTo({ top: 0 });
    },
    [goTab],
  );

  const warnings = useGuardrails({
    t,
    live,
    patch,
    open,
    original,
    pathname,
    review: () => goTab("Accessibility", "Scan this page"),
  });

  const setEdits = React.useCallback((edits: Tweaks["edits"]) => patch({ edits }), [patch]);

  const onPick = React.useCallback((el: Element) => {
    setSelected(el);
    setPicking(false);
    setOpen(true);
    setView("Picked");
  }, []);
  const stopPicking = React.useCallback(() => setPicking(false), []);
  const startPicking = React.useCallback(() => {
    setInlineEdit(false);
    setOpen(true);
    setPicking(true);
  }, []);

  // Drop the selection if the element leaves the page (e.g. switching variants).
  React.useEffect(() => {
    if (!selected) return;
    const id = window.setInterval(() => !selected.isConnected && setSelected(null), 500);
    return () => window.clearInterval(id);
  }, [selected]);

  // Bring the body back to the top when the screen changes.
  React.useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [view]);

  const exitInline = React.useCallback(() => setInlineEdit(false), []);

  // Keyboard: Alt+D toggles the panel, Alt+E starts picking, Alt+T edits text, Ctrl/Cmd+K searches,
  // Ctrl/Cmd+Z and Shift+Z undo and redo while the panel is open.
  React.useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (open && (e.metaKey || e.ctrlKey) && !e.altKey && e.code === "KeyK") {
        e.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
        return;
      }
      if (open && (e.metaKey || e.ctrlKey) && !e.altKey && e.code === "KeyZ") {
        const el = e.target as HTMLElement | null;
        const typing = el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
        if (!typing) {
          e.preventDefault();
          if (e.shiftKey) redo();
          else undo();
        }
        return;
      }
      if (!e.altKey) return;
      if (e.code === "KeyT") {
        e.preventDefault();
        setPicking(false);
        setInlineEdit((v) => !v);
      }
      if (e.code === "KeyD") {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.code === "KeyE") {
        e.preventDefault();
        startPicking();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, undo, redo, startPicking]);

  // Demo mode hides the launcher for presenting: open any page with ?demo=1
  // (?demo=0 brings it back). Alt+D still opens the panel.
  const [demo, setDemo] = React.useState(false);
  React.useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("demo");
    if (q === "1" || q === "0") localStorage.setItem(DEMO_KEY, q);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read after hydration
    setDemo(localStorage.getItem(DEMO_KEY) === "1");
  }, []);

  const doReset = React.useCallback(() => {
    reset();
    setSelected(null);
  }, [reset]);

  const pos = side === "left" ? "left-5" : "right-5";
  const detail = view !== "Quick" && view !== "All" && view !== "Changes";
  const showSheet = open && !(isMobile && picking);

  /** One settings tab, with its own open-group memory. */
  const renderTab = (tab: PanelTab): React.ReactNode => {
    const body = (() => {
      switch (tab) {
        case "Content":
          return (
            <ContentTab
              t={t}
              patch={patch}
              onEditText={() => {
                setPicking(false);
                setInlineEdit(true);
              }}
            />
          );
        case "Versions":
          return <VersionsTab t={t} setTweaks={setTweaks} />;
        case "Looks":
          return <LooksTab t={t} setTweaks={setTweaks} />;
        case "Brand":
          return <BrandTab t={t} patch={patch} />;
        case "Colors":
          return <ColorsTab t={t} patch={patch} />;
        case "Components":
          return <ComponentsTab t={t} patch={patch} />;
        case "Shape & depth":
          return <ShapeTab t={t} patch={patch} />;
        case "Icons & media":
          return <IconsMediaTab t={t} patch={patch} />;
        case "Typography":
          return <TypographyTab t={t} patch={patch} />;
        case "Motion":
          return <MotionTab t={t} patch={patch} />;
        case "Accessibility":
          return <A11yTab t={t} patch={patch} targetsOn={targetsOn} setTargetsOn={setTargetsOn} />;
        case "Export":
          return <ExportTab t={t} />;
        case "Layout":
          return <LayoutTab t={t} patch={patch} />;
        case "Element":
          return selected ? (
            <ElementEditor el={selected} edits={t.edits} setEdits={setEdits} onSelect={setSelected} onClose={() => setSelected(null)} />
          ) : (
            <EditsList edits={t.edits} setEdits={setEdits} onPick={startPicking} />
          );
        case "Debug":
          return <DebugTab t={t} patch={patch} setTweaks={setTweaks} />;
      }
    })();
    return <GroupScope.Provider value={tab}>{body}</GroupScope.Provider>;
  };

  const panelBody = (
    <>
      {/* Header */}
      <div className="flex shrink-0 items-center gap-1.5 border-b border-black/10 px-4 py-3">
        <SlidersHorizontal className="size-4 shrink-0" aria-hidden />
        <p className="min-w-0 flex-1 truncate text-[14px] font-semibold">Dev Tools</p>
        <button
          onClick={() => (picking ? stopPicking() : startPicking())}
          title="Click an element on the page to edit it (Alt+E)"
          className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12px] font-medium",
            picking ? "bg-[#C2004E] text-white" : "bg-[#2563EB]/10 text-[#1D4ED8] hover:bg-[#2563EB]/15",
          )}
        >
          <Crosshair className="size-3.5" aria-hidden />
          {picking ? "Picking…" : "Pick element"}
        </button>
        {!isMobile && (
          <button
            onClick={() => setPanelPrefs({ side: side === "left" ? "right" : "left" })}
            aria-label={`Dock the panel on the ${side === "left" ? "right" : "left"}`}
            title={`Dock on the ${side === "left" ? "right" : "left"} (now ${side})`}
            className="grid size-8 place-items-center rounded-full hover:bg-black/5"
          >
            {side === "left" ? <PanelRight className="size-4" /> : <PanelLeft className="size-4" />}
          </button>
        )}
        <button onClick={() => setOpen(false)} aria-label="Close Dev Tools" className="grid size-8 place-items-center rounded-full hover:bg-black/5">
          <X className="size-4" />
        </button>
      </div>

      <SearchBox onJump={jump} searchRef={searchRef} />
      <ViewTabs view={view} setView={goTab} changeCount={changeCount} />

      {detail && (
        <div className="flex shrink-0 items-center gap-1 px-3 pt-2">
          <button onClick={() => goTab(view === "Picked" ? "Quick" : "All")} className="inline-flex h-8 items-center gap-1 rounded-lg pr-2 text-[12px] font-medium text-[#1D4ED8] hover:bg-black/5">
            <ArrowLeft className="size-3.5" aria-hidden />
            {view === "Picked" ? "Quick settings" : "All settings"}
          </button>
          <h2 className="min-w-0 flex-1 truncate text-right text-[13px] font-semibold">{VIEW_LABEL[view]}</h2>
        </div>
      )}

      <div className="pt-2">
        <GuardBanner warnings={warnings} />
      </div>

      {/* Body */}
      <div ref={bodyRef} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
        <motion.div key={view} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: DUR.fast, ease: [...EASE.ui] }}>
          {view === "Quick" && (
            <QuickScreen
              t={t}
              patch={patch}
              changeCount={changeCount}
              onReset={doReset}
              goTo={(tab, group) => goTab(tab, group)}
            />
          )}
          {view === "All" && <AllSettings onOpen={(x) => goTab(x)} editsCount={t.edits.length} />}
          {view === "Changes" && <ChangesView changes={changes} t={t} setTweaks={setTweaks} onReset={doReset} />}
          {view === "Picked" &&
            (selected ? (
              <PickedScreen el={selected} renderTab={renderTab} edits={t.edits} setEdits={setEdits} onSelect={setSelected} onClose={() => setSelected(null)} onPick={startPicking} />
            ) : (
              <div className="rounded-xl border border-dashed border-black/20 p-5 text-center">
                <p className="text-[13px] font-medium">Click an element on the page</p>
                <p className="mt-1 text-[12px] text-black/60">Dev Tools will then show only the settings that change it.</p>
                <button onClick={startPicking} className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 text-[13px] font-medium text-white hover:bg-[#1D4ED8]">
                  <Crosshair className="size-3.5" aria-hidden /> Pick element
                </button>
              </div>
            ))}
          {detail && view !== "Picked" && renderTab(view as PanelTab)}
        </motion.div>
      </div>

      {/* Footer: compare with the original, and undo */}
      <div className="flex shrink-0 items-center gap-2 border-t border-black/10 p-3">
        <button
          onPointerDown={(e) => {
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {}
            setOriginal(true);
          }}
          onPointerUp={() => setOriginal(false)}
          onPointerCancel={() => setOriginal(false)}
          onLostPointerCapture={() => setOriginal(false)}
          onBlur={() => setOriginal(false)}
          onKeyDown={(e) => {
            if (e.key === " " || e.key === "Enter") {
              e.preventDefault();
              setOriginal(true);
            }
          }}
          onKeyUp={(e) => {
            if (e.key === " " || e.key === "Enter") setOriginal(false);
          }}
          onContextMenu={(e) => e.preventDefault()}
          aria-pressed={original}
          title="Press and hold to see the original design. Let go to come back."
          className={cn(
            "inline-flex h-10 min-w-0 flex-1 touch-none select-none items-center justify-center gap-1.5 rounded-lg border px-3 text-[13px] font-medium",
            original ? "border-black bg-black text-white" : "border-black/15 hover:bg-black/5",
          )}
        >
          <Eye className="size-4 shrink-0" aria-hidden />
          <span className="truncate">Hold to see original</span>
        </button>
        <button onClick={undo} disabled={!canUndo} aria-label="Undo last change" title="Undo (Ctrl/⌘ Z)" className="grid size-10 place-items-center rounded-lg border border-black/15 hover:bg-black/5 disabled:opacity-40">
          <Undo2 className="size-4" />
        </button>
        <button onClick={redo} disabled={!canRedo} aria-label="Redo" title="Redo (Shift Ctrl/⌘ Z)" className="grid size-10 place-items-center rounded-lg border border-black/15 hover:bg-black/5 disabled:opacity-40">
          <Redo2 className="size-4" />
        </button>
      </div>
    </>
  );

  return (
    <>
      <ThemeStyle tweaks={live} />
      {(targetsOn || (open && view === "Accessibility")) && <A11yLayer targets={targetsOn} />}
      <EditsApplier edits={live.edits} />
      <InlineTextEditor active={inlineEdit} onExit={exitInline} edits={t.edits} setEdits={setEdits} />
      {live.grid && <GridOverlay />}
      {live.breakpoint && <BreakpointBadge />}
      {picking && <PickLayer onPick={onPick} onCancel={stopPicking} />}
      {selected && !picking && open && (view === "Picked" || view === "Element") && <SelectionBox el={selected} />}

      <div data-fd-devtools className="fd-devtools" style={{ fontFamily: "var(--font-geist), system-ui, sans-serif" }}>
        {!demo && !(open && isMobile) && (
          <div
            className={cn(
              "fixed bottom-20 max-md:bottom-[calc(88px+env(safe-area-inset-bottom))] z-[60] inline-flex h-11 items-center gap-1 rounded-full border border-black/10 bg-white pl-1 pr-1 text-[14px] font-medium text-[#0B1114] shadow-[0_10px_30px_rgba(0,0,0,0.15)]",
              pos,
            )}
          >
            <button
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-label="Dev Tools"
              title="Dev Tools (Alt+D)"
              className="inline-flex h-9 items-center gap-2 rounded-full pl-2.5 pr-2 hover:bg-black/5"
            >
              <span className="flex -space-x-1">
                {(["brand", "glow", "night"] as const).map((k) => (
                  <span key={k} className="size-4 rounded-full ring-2 ring-white" style={{ background: t.colors[k] }} />
                ))}
              </span>
              Dev Tools
            </button>
            {changeCount > 0 && (
              <button
                onClick={() => {
                  setOpen(true);
                  goTab("Changes");
                }}
                title="See what you changed"
                className="inline-flex h-8 items-center rounded-full bg-[#0B1114] px-3 text-[12px] font-medium text-white hover:bg-black"
              >
                {changeCount} change{changeCount === 1 ? "" : "s"}
              </button>
            )}
          </div>
        )}

        {original && (
          <div role="status" className="fixed left-1/2 top-4 z-[70] -translate-x-1/2 rounded-full bg-[#0B1114] px-4 py-2 text-[13px] text-white shadow-xl">
            Showing the original design. Let go to come back.
          </div>
        )}

        {inlineEdit && (
          <div className="fixed left-1/2 top-4 z-[70] flex -translate-x-1/2 items-center gap-3 rounded-full bg-[#0B1114] py-2 pl-4 pr-2 text-[13px] text-white shadow-xl">
            <span className="size-2 rounded-full bg-[#60A5FA]" aria-hidden />
            Click any text to edit it · Enter saves · Esc cancels
            <button onClick={exitInline} className="rounded-full bg-white/15 px-3 py-1 text-[12px] hover:bg-white/25">
              Done
            </button>
          </div>
        )}

        {picking && (
          <div className="fixed left-1/2 top-4 z-[70] flex -translate-x-1/2 items-center gap-3 rounded-full bg-[#0B1114] py-2 pl-4 pr-2 text-[13px] text-white shadow-xl">
            <Crosshair className="size-4 text-[#FF8FB0]" aria-hidden />
            Click any element to edit it
            <button onClick={stopPicking} className="rounded-full bg-white/15 px-3 py-1 text-[12px] hover:bg-white/25">
              Esc · Cancel
            </button>
          </div>
        )}

        <AnimatePresence>
          {showSheet && (
            <motion.div
              key={isMobile ? "sheet" : "panel"}
              role="dialog"
              aria-label="Dev Tools"
              data-fd-sheet={isMobile ? "" : undefined}
              initial={isMobile ? { opacity: 0, y: "100%" } : { opacity: 0, y: DIST.ui }}
              animate={{ opacity: 1, y: 0 }}
              exit={isMobile ? { opacity: 0, y: "100%" } : { opacity: 0, y: DIST.ui }}
              transition={{ duration: isMobile ? DUR.drawer : DUR.ui, ease: [...(isMobile ? EASE.out : EASE.ui)] }}
              className={cn(
                "fixed z-[60] flex flex-col overflow-hidden border border-black/10 bg-white text-[#0B1114] shadow-[0_24px_60px_rgba(0,0,0,0.2)]",
                isMobile
                  ? "inset-x-0 bottom-0 max-h-[78dvh] rounded-t-2xl pb-[env(safe-area-inset-bottom)]"
                  : cn("bottom-34 max-h-[calc(100dvh-9.5rem)] w-[min(420px,calc(100vw-40px))] rounded-2xl", pos),
              )}
            >
              {isMobile && <span aria-hidden className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-black/20" />}
              {panelBody}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
