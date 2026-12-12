// Fixed mobile bottom navigation bar for quick route switching.
"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Info, LayoutGrid } from "lucide-react";
import { useWorkspaceUI } from "@/components/WorkspaceUIContext";

const NAV_ITEMS = [
  { label: "Home", href: "/", match: (p: string) => p === "/" },
  {
    label: "All Tools",
    href: "/tools/",
    match: (p: string) => p === "/tools" || p === "/tools/",
  },
  {
    label: "About",
    href: "/about/",
    match: (p: string) => p === "/about" || p === "/about/",
  },
];

export const MobileBottomNav: React.FC = () => {
  const pathname = usePathname() || "/";
  const { isWorkspaceActive } = useWorkspaceUI();

  if (isWorkspaceActive) {
    return null;
  }

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="md:hidden fixed inset-x-0 bottom-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-4 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(15,23,42,0.06)]"
    >
      <div className="max-w-md mx-auto grid grid-cols-3 gap-2">
        {NAV_ITEMS.map((item) => {
          const isActive = item.match(pathname);
          const Icon =
            item.label === "Home"
              ? Home
              : item.label === "All Tools"
              ? LayoutGrid
              : Info;
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={false}
              aria-current={isActive ? "page" : undefined}
              className="flex flex-col items-center justify-center py-1 rounded-xl transition-colors"
            >
              <span
                className={`px-4 py-1 rounded-full transition-colors ${
                  isActive
                    ? "bg-orange-50 text-orange-600"
                    : "text-slate-500"
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
              </span>
              <span
                className={`mt-0.5 text-[11px] leading-tight ${
                  isActive
                    ? "font-bold text-orange-600"
                    : "font-medium text-slate-600"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
