// Client-side PWA installation prompt and service worker registration helpers.
export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export interface PwaEarlyCaptureState {
  deferredPrompt: BeforeInstallPromptEvent | null;
  installed: boolean;
}

export type PwaBrowserFamily =
  | "ios-safari"
  | "ios-other"
  | "android-chrome"
  | "android-other"
  | "mobile-other"
  | "desktop";

export type PwaPromptMode =
  | "native"
  | "ios-safari"
  | "ios-other"
  | "android-manual"
  | "mobile-other";

interface ExtendedNavigator extends Navigator {
  standalone?: boolean;
  getInstalledRelatedApps?: () => Promise<Array<{ platform?: string; url?: string; id?: string }>>;
}

declare global {
  interface Window {
    __pdfkarloPwa?: PwaEarlyCaptureState;
  }
}

export function isIosUserAgent(userAgent: string, maxTouchPoints: number): boolean {
  if (/iphone|ipad|ipod/i.test(userAgent)) {
    return true;
  }
  // iPadOS 13+ reports Macintosh in the UA string with multi-touch capability.
  return /macintosh/i.test(userAgent) && maxTouchPoints > 1;
}

export function isAndroidUserAgent(userAgent: string): boolean {
  return /android/i.test(userAgent);
}

export function detectPwaBrowserFamily(
  userAgent: string,
  maxTouchPoints: number
): PwaBrowserFamily {
  if (isIosUserAgent(userAgent, maxTouchPoints)) {
    const isAltIosBrowser = /crios|fxios|edgios|opios|duckduckgo|gsa/i.test(userAgent);
    return !isAltIosBrowser && /safari/i.test(userAgent) ? "ios-safari" : "ios-other";
  }

  if (isAndroidUserAgent(userAgent)) {
    const isOtherAndroid = /edga|opr|opera|samsungbrowser|ucbrowser|firefox|fxios|duckduckgo/i.test(
      userAgent
    );
    return !isOtherAndroid && /chrome|chromium/i.test(userAgent)
      ? "android-chrome"
      : "android-other";
  }

  if (/mobile|tablet|silk|kindle/i.test(userAgent)) {
    return "mobile-other";
  }

  return "desktop";
}

export function isEligibleMobileViewport(
  innerWidth: number,
  userAgent: string,
  maxTouchPoints: number
): boolean {
  const family = detectPwaBrowserFamily(userAgent, maxTouchPoints);
  if (family !== "desktop") {
    // Allow tablets up to < 1024px as mobile/touch devices, keep large desktop layouts clean.
    return innerWidth < 1024;
  }
  return innerWidth < 768;
}

export function isRunningStandalonePwa(): boolean {
  if (typeof window === "undefined") return false;

  const nav = window.navigator as ExtendedNavigator;
  if (nav.standalone === true) {
    return true;
  }

  if (typeof window.matchMedia === "function") {
    if (
      window.matchMedia("(display-mode: standalone)").matches ||
      window.matchMedia("(display-mode: minimal-ui)").matches ||
      window.matchMedia("(display-mode: fullscreen)").matches
    ) {
      return true;
    }
  }

  return Boolean(window.__pdfkarloPwa?.installed);
}

export async function hasInstalledRelatedWebApp(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  // getInstalledRelatedApps requires top-level browsing context.
  if (window.self !== window.top) return false;

  const nav = window.navigator as ExtendedNavigator;
  if (typeof nav.getInstalledRelatedApps !== "function") {
    return false;
  }

  try {
    const apps = await nav.getInstalledRelatedApps();
    return Array.isArray(apps) && apps.length > 0;
  } catch {
    return false;
  }
}

const VISIT_DISMISSED_SESSION_KEY = "pdfkarlo_pwa_dismissed_visit";

export function checkAndSyncVisitDismissalState(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const navEntry = window.performance?.getEntriesByType?.("navigation")?.[0] as
      | PerformanceNavigationTiming
      | undefined;
    let sameOriginReferrer = false;
    if (document.referrer) {
      try {
        sameOriginReferrer = new URL(document.referrer).origin === window.location.origin;
      } catch {
        sameOriginReferrer = false;
      }
    }
    const isInternalContinuation =
      sameOriginReferrer || navEntry?.type === "back_forward";

    if (!isInternalContinuation) {
      window.sessionStorage.removeItem(VISIT_DISMISSED_SESSION_KEY);
      return false;
    }

    return window.sessionStorage.getItem(VISIT_DISMISSED_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

export function markDismissedForCurrentVisit(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(VISIT_DISMISSED_SESSION_KEY, "1");
  } catch {
    // Ignore storage access restrictions (e.g. strict private mode)
  }
}

export function resolveFallbackPromptMode(family: PwaBrowserFamily): PwaPromptMode {
  switch (family) {
    case "ios-safari":
      return "ios-safari";
    case "ios-other":
      return "ios-other";
    case "android-chrome":
      return "android-manual";
    default:
      return "mobile-other";
  }
}
