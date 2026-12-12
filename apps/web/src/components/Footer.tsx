// Site footer with tool links, platform info, and attribution.
"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useWorkspaceUI } from "@/components/WorkspaceUIContext";
import { getLiveTools } from "@/lib/toolsRegistry";

export const Footer: React.FC = () => {
  const { isWorkspaceActive } = useWorkspaceUI();
  const liveTools = getLiveTools();

  if (isWorkspaceActive) {
    return null;
  }

  return (
    <footer className="mt-auto border-t border-slate-200 bg-white/95 backdrop-blur-md relative overflow-hidden">
      {/* Decorative PDF Workflow Wave Illustration */}
      <div className="w-full flex justify-center pt-8 px-4 pointer-events-none select-none">
        <Image
          src="/footer-art.webp"
          alt="PDFKarlo Workflow Illustration"
          width={1024}
          height={294}
          loading="lazy"
          className="w-full max-w-4xl h-auto object-contain [mask-image:linear-gradient(to_right,transparent_0%,black_8%,black_92%,transparent_100%),linear-gradient(to_bottom,black_70%,transparent_100%)] [mask-composite:intersect] [-webkit-mask-composite:source-in]"
        />
      </div>

      <div className="pdfkarlo-container pt-4 pb-24 sm:pb-10">
        {/* Crawlable Footer Navigation Columns */}
        <nav aria-label="Footer navigation" className="pt-8 pb-10 border-t border-slate-200/90 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 text-xs">
          {/* Brand Info */}
          <div className="lg:col-span-5 space-y-3">
            <Link href="/" prefetch={false} className="inline-block">
              <Image
                src="/logo.webp"
                alt="PDFKarlo Logo"
                width={140}
                height={34}
                loading="lazy"
                className="h-8 w-auto object-contain"
              />
            </Link>
            <p className="text-slate-600 leading-relaxed pr-6">
              <strong className="text-slate-900">PDF ka kaam online karo, free mein &mdash; with PDFKarlo.</strong> Free, privacy-first browser PDF utility suite. All {liveTools.length} tools run 100% locally in your device memory with zero server uploads and no account signup required.
            </p>
          </div>

          {/* Column 1: PDF Tools */}
          <div className="lg:col-span-3 space-y-2.5">
            <p className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
              Free PDF Tools
            </p>
            <ul className="space-y-2 text-slate-600">
              {liveTools.map((tool) => (
                <li key={tool.id}>
                  <Link href={tool.canonicalHref} prefetch={false} className="hover:text-orange-600 transition-colors">
                    {tool.name} &bull; {tool.footerTag}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: Architecture & Trust */}
          <div className="lg:col-span-2 space-y-2.5">
            <p className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
              Trust &amp; Platform
            </p>
            <ul className="space-y-2 text-slate-600">
              <li>
                <Link href="/tools/" prefetch={false} className="hover:text-orange-600 transition-colors">
                  All {liveTools.length} PDF Tools
                </Link>
              </li>
              <li>
                <Link href="/security/" prefetch={false} className="hover:text-orange-600 transition-colors">
                  Why In-Browser?
                </Link>
              </li>
              <li>
                <Link href="/about/" prefetch={false} className="hover:text-orange-600 transition-colors">
                  About PDFKarlo
                </Link>
              </li>
              <li>
                <Link href="/privacy/" prefetch={false} className="hover:text-orange-600 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms/" prefetch={false} className="hover:text-orange-600 transition-colors">
                  Terms of Use
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Platform Info */}
          <div className="lg:col-span-2 space-y-2.5">
            <p className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
              Platform Info
            </p>
            <ul className="space-y-2 text-slate-600">
              <li className="text-slate-500">Free Tier &bull; No Upgrades</li>
              <li className="text-slate-500">Max 100 MB / file</li>
              <li className="text-slate-500">No Account Required</li>
              <li className="text-slate-500">Open-Source Engine</li>
            </ul>
          </div>
        </nav>

        {/* Bottom Copyright & Creator Attribution */}
        <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-xs text-slate-500 text-center sm:text-left">
          <p>© {new Date().getFullYear()} PDFKarlo. Official web platform: <a href="https://pdfkarlo.pages.dev/" className="underline hover:text-orange-600">pdfkarlo.pages.dev</a>. All document processing is strictly browser-local.</p>
          <p className="text-slate-500 flex-shrink-0">
            Built by{" "}
            <a
              href="https://www.google.com/search?q=satyamaxxing"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Search satyamaxxing on Google"
              className="font-semibold text-slate-900 underline decoration-slate-300 underline-offset-4 hover:text-orange-600 hover:decoration-orange-500 transition-colors"
            >
              satyamaxxing
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};
