// Full catalog of all 10 client-side PDF tools.
"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Clock, ArrowRight } from "lucide-react";
import { FUTURE_TOOLS, getToolCategoriesWithItems } from "@/lib/toolsRegistry";

interface AllToolsCatalogProps {
  onSelectTool?: () => void;
  compact?: boolean;
  headingLevel?: "directory" | "menu";
}

export const AllToolsCatalog: React.FC<AllToolsCatalogProps> = ({
  onSelectTool,
  compact = false,
  headingLevel = "menu",
}) => {
  const categoryGroups = getToolCategoriesWithItems();
  const CategoryHeading = headingLevel === "directory" ? "h2" : "h3";
  const ItemHeading = headingLevel === "directory" ? "h3" : "h4";

  return (
    <div className={compact ? "space-y-6" : "space-y-10"}>
      {categoryGroups.map((group) => (
        <section key={group.id} aria-labelledby={`cat-${group.id}`}>
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-3.5 pb-2 border-b border-slate-200/80">
            <CategoryHeading
              id={`cat-${group.id}`}
              className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-900"
            >
              {group.title}
            </CategoryHeading>
            <p className="text-xs text-slate-500">{group.description}</p>
          </div>

          <div
            className={
              compact
                ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
                : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
            }
          >
            {group.tools.map((tool) => (
              <Link
                key={tool.id}
                href={tool.href}
                prefetch={false}
                onClick={onSelectTool}
                className={`group relative flex items-start gap-3.5 ${
                  compact ? "p-3.5" : "p-4 sm:p-5"
                } bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-lg hover:shadow-orange-500/10 hover:border-orange-500 transition-all duration-200`}
              >
                <div
                  className={`${
                    compact ? "w-10 h-10" : "w-12 h-12 sm:w-14 sm:h-14"
                  } flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform`}
                >
                  <Image
                    src={tool.iconSrc}
                    alt={tool.name}
                    width={56}
                    height={56}
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <ItemHeading
                      className={`${
                        compact ? "text-sm font-bold" : "text-base sm:text-lg font-bold"
                      } text-slate-900 group-hover:text-orange-600 transition-colors`}
                    >
                      {tool.name}
                    </ItemHeading>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-orange-500 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                  </div>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed line-clamp-2">
                    {tool.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ))}

      {/* Future Tools (Post-Launch Roadmap) — Non-Functional Display */}
      <section aria-labelledby="cat-future">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-3.5 pb-2 border-b border-slate-200/80">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-orange-500 flex-shrink-0" />
            <CategoryHeading
              id="cat-future"
              className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-700"
            >
              Future Tools
            </CategoryHeading>
          </div>
          <p className="text-xs text-slate-500">
            Upcoming browser-local tools currently on our post-launch roadmap.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {FUTURE_TOOLS.map((item) => (
            <div
              key={item.id}
              aria-disabled="true"
              className="p-3.5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 text-left select-none"
            >
              <div className="text-xs font-bold text-slate-800">{item.name}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{item.description}</div>
              <span className="inline-block mt-2 text-[10px] font-medium text-slate-500 bg-slate-200/70 px-1.5 py-0.5 rounded">
                {item.badgeText}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
