"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { getLiveTools, LiveToolId } from "@/lib/toolsRegistry";

export type ToolId = LiveToolId;

interface ToolSwitcherNavProps {
  currentTool: ToolId;
}

export const ToolSwitcherNav: React.FC<ToolSwitcherNavProps> = ({ currentTool }) => {
  const tools = getLiveTools();

  return (
    <div className="flex items-center justify-center mb-3 sm:mb-4">
      {/* Sleek Centered Unified Pill Dock */}
      <div className="inline-flex items-center gap-1 p-1.5 bg-slate-100/90 border border-slate-200/80 rounded-full overflow-x-auto max-w-full shadow-2xs backdrop-blur-sm no-scrollbar">
        <Link
          href="/tools"
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold text-slate-500 hover:text-slate-900 hover:bg-white/60 transition-all mr-0.5 whitespace-nowrap"
          title="Explore all tools"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">All Tools</span>
        </Link>
        <span className="w-px h-4 bg-slate-200/80 mr-0.5" aria-hidden="true" />
        {tools.map((tool) => {
          const isActive = tool.id === currentTool;
          return (
            <Link
              key={tool.id}
              href={tool.href}
              prefetch={false}
              className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                isActive
                  ? "bg-white text-orange-600 shadow-sm border border-orange-200/80 scale-[1.02]"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
              }`}
            >
              <div className="w-4 h-4 flex-shrink-0 relative">
                <Image
                  src={tool.iconSrc}
                  alt={tool.name}
                  width={16}
                  height={16}
                  className="w-full h-full object-contain"
                />
              </div>
              <span>{tool.shortName}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
