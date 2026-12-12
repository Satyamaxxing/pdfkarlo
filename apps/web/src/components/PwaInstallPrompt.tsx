// Custom install prompt banner for PWA-capable browsers.
"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Download, MoreVertical, PlusSquare, Share, X } from "lucide-react";
import { useWorkspaceUI } from "@/components/WorkspaceUIContext";
import {
  BeforeInstallPromptEvent,
  PwaPromptMode,
  checkAndSyncVisitDismissalState,
  detectPwaBrowserFamily,
  hasInstalledRelatedWebApp,
  isEligibleMobileViewport,
  isRunningStandalonePwa,
  markDismissedForCurrentVisit,
  resolveFallbackPromptMode,
} from "@/lib/pwaInstall";

const REVEAL_DELAY_MS = 800;
const EXIT_DURATION_MS = 220;

export const PwaInstallPrompt: React.FC = () => {
  const { isWorkspaceActive } = useWorkspaceUI();

  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const exitTimerRef = useRef<number | null>(null);

  const [isEligibleMobile, setIsEligibleMobile] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [dismissedThisVisit, setDismissedThisVisit] = useState(false);
  const [hasNativePrompt, setHasNativePrompt] = useState(false);
  const [fallbackMode, setFallbackMode] = useState<PwaPromptMode>("mobile-other");
  const [isReadyToShow, setIsReadyToShow] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [isPrompting, setIsPrompting] = useState(false);

  const dismissForVisit = useCallback(() => {
    markDismissedForCurrentVisit();
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
    }
    setIsClosing(true);
    exitTimerRef.current = window.setTimeout(() => {
      setDismissedThisVisit(true);
      setIsClosing(false);
      exitTimerRef.current = null;
    }, EXIT_DURATION_MS);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Register lightweight PWA service worker once per visit (safe on both mobile & desktop).
    if ("serviceWorker" in navigator && window.isSecureContext) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
        // Silently ignore in restricted/sandboxed contexts without breaking tools.
      });
    }

    if (checkAndSyncVisitDismissalState()) {
      setDismissedThisVisit(true);
      return;
    }

    const ua = navigator.userAgent || "";
    const maxTouch = navigator.maxTouchPoints || 0;
    const browserFamily = detectPwaBrowserFamily(ua, maxTouch);
    setFallbackMode(resolveFallbackPromptMode(browserFamily));

    const evaluateEligibility = () => {
      return isEligibleMobileViewport(window.innerWidth, ua, maxTouch);
    };

    const standalone = isRunningStandalonePwa();
    if (standalone) {
      setIsInstalled(true);
      return;
    }

    setIsEligibleMobile(evaluateEligibility());

    // Sync any beforeinstallprompt / appinstalled captured before React hydrated.
    const early = window.__pdfkarloPwa;
    if (early?.installed) {
      setIsInstalled(true);
      return;
    }
    if (early?.deferredPrompt) {
      deferredPromptRef.current = early.deferredPrompt;
      setHasNativePrompt(true);
    }

    let cancelled = false;
    let delayTimer: number | null = null;

    const initInstallChecks = async () => {
      const relatedInstalled = await hasInstalledRelatedWebApp();
      if (cancelled) return;
      if (relatedInstalled || isRunningStandalonePwa()) {
        if (window.__pdfkarloPwa) {
          window.__pdfkarloPwa.installed = true;
        }
        setIsInstalled(true);
        return;
      }

      delayTimer = window.setTimeout(() => {
        if (!cancelled && !isRunningStandalonePwa()) {
          setIsReadyToShow(true);
        }
      }, REVEAL_DELAY_MS);
    };

    void initInstallChecks();

    const handleBeforeInstallPrompt = (event: Event) => {
      const promptEvent = event as BeforeInstallPromptEvent;
      if (isRunningStandalonePwa() || !evaluateEligibility()) {
        return;
      }
      promptEvent.preventDefault();
      deferredPromptRef.current = promptEvent;
      if (!window.__pdfkarloPwa) {
        window.__pdfkarloPwa = { deferredPrompt: promptEvent, installed: false };
      } else {
        window.__pdfkarloPwa.deferredPrompt = promptEvent;
      }
      setHasNativePrompt(true);
    };

    const handleAppInstalled = () => {
      deferredPromptRef.current = null;
      if (!window.__pdfkarloPwa) {
        window.__pdfkarloPwa = { deferredPrompt: null, installed: true };
      } else {
        window.__pdfkarloPwa.deferredPrompt = null;
        window.__pdfkarloPwa.installed = true;
      }
      setHasNativePrompt(false);
      setIsInstalled(true);
      dismissForVisit();
    };

    const handleResize = () => {
      setIsEligibleMobile(evaluateEligibility());
    };

    const standaloneMql = window.matchMedia?.("(display-mode: standalone)");
    const handleDisplayModeChange = (ev: MediaQueryListEvent) => {
      if (ev.matches) {
        setIsInstalled(true);
      }
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    window.addEventListener("resize", handleResize);
    standaloneMql?.addEventListener?.("change", handleDisplayModeChange);

    return () => {
      cancelled = true;
      if (delayTimer !== null) {
        window.clearTimeout(delayTimer);
      }
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
      window.removeEventListener("resize", handleResize);
      standaloneMql?.removeEventListener?.("change", handleDisplayModeChange);
    };
  }, [dismissForVisit]);

  const shouldDisplay =
    isReadyToShow &&
    isEligibleMobile &&
    !isInstalled &&
    !dismissedThisVisit &&
    !isWorkspaceActive;

  useEffect(() => {
    if (!shouldDisplay) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        dismissForVisit();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [shouldDisplay, dismissForVisit]);

  const handleInstallClick = async () => {
    const promptEvent = deferredPromptRef.current;
    if (!promptEvent || isPrompting) return;

    setIsPrompting(true);
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      deferredPromptRef.current = null;
      if (window.__pdfkarloPwa) {
        window.__pdfkarloPwa.deferredPrompt = null;
      }
      setHasNativePrompt(false);

      if (choice?.outcome === "accepted") {
        if (window.__pdfkarloPwa) {
          window.__pdfkarloPwa.installed = true;
        }
        setIsInstalled(true);
        dismissForVisit();
      } else {
        dismissForVisit();
      }
    } catch {
      deferredPromptRef.current = null;
      if (window.__pdfkarloPwa) {
        window.__pdfkarloPwa.deferredPrompt = null;
      }
      setHasNativePrompt(false);
    } finally {
      setIsPrompting(false);
    }
  };

  if (!shouldDisplay) {
    return null;
  }

  const activeMode: PwaPromptMode = hasNativePrompt ? "native" : fallbackMode;

  return (
    <aside
      id="pwa-install-banner"
      role="region"
      aria-labelledby="pwa-install-heading"
      aria-describedby="pwa-install-desc"
      data-install-mode={activeMode}
      className="fixed inset-x-0 bottom-[4.25rem] md:bottom-0 z-40 px-3 sm:px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pointer-events-none"
    >
      <div
        className={`max-w-md mx-auto pointer-events-auto rounded-3xl bg-white/95 backdrop-blur-md border border-orange-200/90 shadow-2xl shadow-slate-900/15 p-4 ${
          isClosing ? "animate-pwa-sheet-out" : "animate-pwa-sheet-in"
        }`}
      >
        <div className="flex items-start gap-3.5">
          {/* App Icon Badge */}
          <div className="w-12 h-12 rounded-2xl bg-orange-50/70 border border-orange-200/80 flex items-center justify-center flex-shrink-0 shadow-2xs p-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icon-192.png"
              alt="PDFKarlo app icon"
              width={40}
              height={40}
              className="w-9 h-9 object-contain"
            />
          </div>

          <div className="min-w-0 flex-1 pr-6">
            <h2
              id="pwa-install-heading"
              className="font-heading text-base font-extrabold text-slate-900 tracking-tight leading-tight"
            >
              Install PDFKarlo
            </h2>
            <p
              id="pwa-install-desc"
              className="mt-1 text-xs text-slate-600 leading-relaxed"
            >
              Your PDF tools, one tap away. Install PDFKarlo for quick access.
            </p>
          </div>

          <button
            type="button"
            onClick={dismissForVisit}
            aria-label="Close install prompt"
            className="-mt-1 -mr-1 p-2 rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 transition-colors cursor-pointer flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Native beforeinstallprompt Flow (Android Chrome / Chromium) */}
        {activeMode === "native" && (
          <div className="mt-3.5 flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleInstallClick}
              disabled={isPrompting}
              className="flex-1 min-h-[42px] px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 active:scale-[0.99] disabled:opacity-60 text-white text-xs font-bold shadow-sm shadow-orange-600/20 inline-flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-1 transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isPrompting ? "Opening..." : "Install Now"}</span>
            </button>
            <button
              type="button"
              onClick={dismissForVisit}
              className="min-h-[42px] px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 transition-colors cursor-pointer"
            >
              Continue in browser
            </button>
          </div>
        )}

        {/* iOS Safari Manual Add-to-Home-Screen Instructions */}
        {activeMode === "ios-safari" && (
          <div className="mt-3 space-y-2.5">
            <div className="rounded-2xl bg-orange-50/75 border border-orange-200/80 px-3 py-2.5 text-xs text-slate-700 space-y-1.5">
              <p className="font-bold text-slate-900 text-[11px] uppercase tracking-wide">
                Add to Home Screen on iPhone / iPad
              </p>
              <ol className="space-y-1 text-xs leading-snug">
                <li className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-orange-600 text-white text-[10px] font-bold inline-flex items-center justify-center flex-shrink-0">
                    1
                  </span>
                  <span>
                    Tap the{" "}
                    <Share
                      className="w-3.5 h-3.5 inline-block text-orange-600 -mt-0.5"
                      aria-hidden="true"
                    />{" "}
                    <strong>Share</strong> button in Safari&apos;s toolbar.
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-orange-600 text-white text-[10px] font-bold inline-flex items-center justify-center flex-shrink-0">
                    2
                  </span>
                  <span>
                    Select{" "}
                    <PlusSquare
                      className="w-3.5 h-3.5 inline-block text-orange-600 -mt-0.5"
                      aria-hidden="true"
                    />{" "}
                    <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.
                  </span>
                </li>
              </ol>
            </div>
            <button
              type="button"
              onClick={dismissForVisit}
              className="w-full min-h-[40px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-xs font-bold text-slate-700 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 transition-colors cursor-pointer"
            >
              Continue in browser
            </button>
          </div>
        )}

        {/* Other iOS Browsers Manual Instructions */}
        {activeMode === "ios-other" && (
          <div className="mt-3 space-y-2.5">
            <div className="rounded-2xl bg-slate-50 border border-slate-200/90 px-3 py-2.5 text-xs text-slate-700 leading-relaxed">
              <p>
                Tap{" "}
                <Share
                  className="w-3.5 h-3.5 inline-block text-orange-600 -mt-0.5"
                  aria-hidden="true"
                />{" "}
                <strong>Share</strong> and choose <strong>Add to Home Screen</strong>, or open{" "}
                <strong className="text-slate-900">pdfkarlo.pages.dev</strong> in{" "}
                <strong className="text-slate-900">Safari</strong> to add it to your Home Screen.
              </p>
            </div>
            <button
              type="button"
              onClick={dismissForVisit}
              className="w-full min-h-[40px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-xs font-bold text-slate-700 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 transition-colors cursor-pointer"
            >
              Continue in browser
            </button>
          </div>
        )}

        {/* Android Chrome (when prompt unavailable) or Other Unsupported Mobile Browsers */}
        {(activeMode === "android-manual" || activeMode === "mobile-other") && (
          <div className="mt-3 space-y-2.5">
            <div className="rounded-2xl bg-slate-50 border border-slate-200/90 px-3 py-2.5 text-xs text-slate-700 leading-relaxed">
              <p>
                Open your browser menu{" "}
                <MoreVertical
                  className="w-3.5 h-3.5 inline-block text-orange-600 -mt-0.5"
                  aria-hidden="true"
                />{" "}
                and tap{" "}
                <strong className="text-slate-900">
                  {activeMode === "android-manual"
                    ? '"Install app" or "Add to Home screen"'
                    : '"Install" or "Add to Home screen"'}
                </strong>{" "}
                to add PDFKarlo to your device.
              </p>
            </div>
            <button
              type="button"
              onClick={dismissForVisit}
              className="w-full min-h-[40px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-xs font-bold text-slate-700 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 transition-colors cursor-pointer"
            >
              Continue in browser
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
