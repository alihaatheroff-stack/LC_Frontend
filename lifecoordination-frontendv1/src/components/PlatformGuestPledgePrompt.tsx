import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import PledgePlatformsDialog from "@/pages/system/PledgePlatformsDialog";

const SESSION_KEY = "platform_guest_pledge_shown_v1";
const DELAY_MS = 20_000;

/** Platform routes linked from V1Welcome + related dedicated pages. */
const PLATFORM_PREFIXES = [
  "/video",
  "/videos",
  "/sphere",
  "/directory",
  "/news",
  "/app-store",
  "/treasury",
  "/career",
  "/soulmate",
  "/office",
  "/learn",
  "/voting",
  "/ai-research",
  "/satellite-cloud",
  "/platforms",
  "/outdoors",
  "/bible",
  "/fintech",
  "/community",
  "/balance",
  "/e-sign",
  "/note-sync",
  "/calendar-sync",
  "/spreadsheet",
  "/presentation",
  "/drive",
  "/email",
] as const;

const INTERACTIVE_SELECTOR = [
  "a",
  "button",
  "input",
  "select",
  "textarea",
  "label",
  "summary",
  '[role="button"]',
  '[role="link"]',
  '[role="menuitem"]',
  '[role="tab"]',
  '[role="checkbox"]',
  '[role="radio"]',
  '[role="switch"]',
  '[role="option"]',
  '[role="slider"]',
  '[contenteditable="true"]',
  ".cursor-pointer",
  "[onclick]",
].join(", ");

function isPlatformPath(pathname: string): boolean {
  return PLATFORM_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function isInsidePledgeDialog(el: EventTarget | null): boolean {
  if (!(el instanceof Element)) return false;
  return Boolean(
    el.closest(
      '[role="dialog"], [data-radix-dialog-content], [data-radix-dialog-overlay]'
    )
  );
}

/** Site chrome: sticky `<header>` + portaled menus opened from it (not platform page UI). */
function isInsideSiteHeader(el: EventTarget | null): boolean {
  if (!(el instanceof Element)) return false;
  if (el.closest("header")) return true;
  // Dropdown / nav menus portal outside <header>; allow them when opened from header.
  if (
    el.closest(
      "[data-radix-popper-content-wrapper], [data-radix-dropdown-menu-content], [data-radix-navigation-menu-viewport], [role='menu']"
    )
  ) {
    return Boolean(document.querySelector("header [data-state='open']"));
  }
  return false;
}

function isInteractiveTarget(el: EventTarget | null): boolean {
  if (!(el instanceof Element)) return false;
  return Boolean(el.closest(INTERACTIVE_SELECTOR));
}

function resolvePathname(url: string | URL | null | undefined): string | null {
  if (url == null) return null;
  try {
    if (typeof url === "string") {
      if (url.startsWith("http://") || url.startsWith("https://")) {
        return new URL(url).pathname;
      }
      return url.split("?")[0].split("#")[0] || "/";
    }
    return url.pathname;
  } catch {
    return null;
  }
}

/**
 * For signed-out / non-registered visitors on dedicated platform pages:
 * - open Pledge Commitment after 20s (once per session)
 * - open it when they click / use platform page functionality (incl. cursor-pointer cards)
 * - block client-side navigations from page content and show pledge instead
 * - header / nav chrome stays normal (routes work, no pledge popup)
 */
const PlatformGuestPledgePrompt = () => {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [isGuest, setIsGuest] = useState<boolean | null>(null);
  const pathnameRef = useRef(pathname);
  const allowHeaderNavRef = useRef(false);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setIsGuest(!data.session);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsGuest(!session);
      if (session) setOpen(false);
    });
    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Auto-open after 20s (once per browser session)
  useEffect(() => {
    if (isGuest !== true) return;
    if (!isPlatformPath(pathname)) return;
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem(SESSION_KEY)) return;

    const timer = window.setTimeout(() => {
      if (sessionStorage.getItem(SESSION_KEY)) return;
      setOpen(true);
      sessionStorage.setItem(SESSION_KEY, "1");
    }, DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [pathname, isGuest]);

  // Gate clicks / form use / focus on controls for guests
  useEffect(() => {
    if (isGuest !== true) return;
    if (!isPlatformPath(pathname)) return;

    const openPledge = () => {
      setOpen(true);
      sessionStorage.setItem(SESSION_KEY, "1");
    };

    const markHeaderInteraction = (target: EventTarget | null) => {
      if (isInsideSiteHeader(target)) {
        allowHeaderNavRef.current = true;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      markHeaderInteraction(e.target);
    };

    const blockAndPrompt = (e: Event) => {
      if (isInsidePledgeDialog(e.target)) return;
      if (isInsideSiteHeader(e.target)) {
        allowHeaderNavRef.current = true;
        return;
      }
      if (!isInteractiveTarget(e.target)) return;
      allowHeaderNavRef.current = false;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      openPledge();
    };

    const onFocusIn = (e: FocusEvent) => {
      if (isInsidePledgeDialog(e.target)) return;
      if (isInsideSiteHeader(e.target)) {
        allowHeaderNavRef.current = true;
        return;
      }
      if (!(e.target instanceof Element)) return;
      if (!e.target.matches("input, select, textarea, [contenteditable='true']")) return;
      (e.target as HTMLElement).blur();
      openPledge();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      if (isInsidePledgeDialog(e.target)) return;
      if (isInsideSiteHeader(e.target)) {
        allowHeaderNavRef.current = true;
        return;
      }
      if (!isInteractiveTarget(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      openPledge();
    };

    // Block SPA navigations from page content (Card onClick → navigate("/groups"), etc.)
    // Allow navigations that started from the site header / its menus.
    const originalPushState = history.pushState.bind(history);
    const originalReplaceState = history.replaceState.bind(history);

    const shouldBlockNav = (url: string | URL | null | undefined) => {
      const nextPath = resolvePathname(url);
      if (!nextPath) return false;
      return nextPath !== pathnameRef.current;
    };

    const guardNav = (
      original: typeof history.pushState,
      data: unknown,
      unused: string,
      url?: string | URL | null
    ) => {
      if (shouldBlockNav(url)) {
        if (allowHeaderNavRef.current) {
          allowHeaderNavRef.current = false;
          return original(data, unused, url);
        }
        openPledge();
        return;
      }
      return original(data, unused, url);
    };

    history.pushState = function pushStateGuarded(data, unused, url) {
      return guardNav(originalPushState, data, unused, url);
    };

    history.replaceState = function replaceStateGuarded(data, unused, url) {
      return guardNav(originalReplaceState, data, unused, url);
    };

    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("click", blockAndPrompt, true);
    document.addEventListener("submit", blockAndPrompt, true);
    document.addEventListener("focusin", onFocusIn, true);
    document.addEventListener("keydown", onKeyDown, true);

    return () => {
      history.pushState = originalPushState;
      history.replaceState = originalReplaceState;
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("click", blockAndPrompt, true);
      document.removeEventListener("submit", blockAndPrompt, true);
      document.removeEventListener("focusin", onFocusIn, true);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [pathname, isGuest]);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) sessionStorage.setItem(SESSION_KEY, "1");
  };

  if (isGuest !== true) return null;

  return <PledgePlatformsDialog open={open} onOpenChange={handleOpenChange} />;
};

export default PlatformGuestPledgePrompt;
