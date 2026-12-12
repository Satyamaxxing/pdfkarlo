// Responsive tool grid for desktop and mobile homepages.
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Clock } from "lucide-react";
import { FUTURE_TOOLS, getLiveTools } from "@/lib/toolsRegistry";

const MOBILE_SHORT_DESCRIPTIONS: Record<string, string> = {
  merge: "Combine multiple files",
  split: "Extract page ranges",
  rotate: "Fix page orientation",
  reorder: "Rearrange page order",
  remove: "Delete unwanted sheets",
  "pdf-to-word": "Editable .docx files",
  "word-to-pdf": "Share-ready PDFs",
  "jpg-to-pdf": "Photos to clean PDF",
  "pdf-to-jpg": "Export crisp images",
  compress: "Optimize file size",
};

export const ToolGrid: React.FC = () => {
  const liveTools = getLiveTools();

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:gap-5">
      {liveTools.map((tool, index) => {
        const isLastOdd = index === liveTools.length - 1 && liveTools.length % 2 === 1;
        return (
          <Link
            key={tool.id}
            href={tool.href}
            prefetch={false}
            className={`group relative flex ${
              isLastOdd
                ? "col-span-2 flex-row items-center gap-3.5 sm:gap-4 p-3.5 sm:p-5"
                : "flex-col p-3.5 sm:p-5"
            } bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-lg hover:shadow-orange-500/10 hover:border-orange-500 transition-all duration-200`}
          >
            <div className="w-10 h-10 sm:w-14 sm:h-14 mb-2.5 sm:mb-3 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
              <Image
                src={tool.iconSrc}
                alt={tool.name}
                width={56}
                height={56}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="min-w-0">
              <h3 className="text-sm sm:text-lg font-bold text-slate-900 group-hover:text-orange-600 transition-colors leading-snug">
                {tool.name}
              </h3>
              <p className="mt-1 text-[11px] sm:text-sm text-slate-600 leading-snug sm:leading-relaxed">
                <span className="sm:hidden">
                  {MOBILE_SHORT_DESCRIPTIONS[tool.id] ?? tool.footerTag}
                </span>
                <span className="hidden sm:inline">{tool.description}</span>
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  );
};

export const RoadmapSection: React.FC = () => {
  return (
    <div className="mt-16 pt-10 border-t border-slate-200">
      <div className="flex items-center gap-2 mb-4 text-xs font-bold uppercase tracking-wider text-slate-500">
        <Clock className="w-4 h-4 text-orange-500" />
        <span>Post-Launch Roadmap Tools</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 xl:gap-4">
        {FUTURE_TOOLS.map((item) => (
          <div
            key={item.id}
            className="p-3.5 rounded-xl border border-dashed border-slate-300 bg-white/80 text-left hover:border-orange-300 transition-colors"
          >
            <div className="text-xs font-bold text-slate-800">{item.name}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">{item.description}</div>
            <span className="inline-block mt-2 text-[10px] font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
              {item.badgeText}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
