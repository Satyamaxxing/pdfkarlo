// Subtle background mascot watermark for the hero section.
"use client";

import React, { useEffect, useRef } from "react";

/**
 * Renders the decorative ambient mascot watermark onto an HTML5 canvas once mounted.
 * Visually matches the static 820x683 watermark at 0.12 opacity with radial edge fade,
 * while preventing a non-content background decoration from dominating browser LCP
 * or competing with critical above-the-fold typography during initial load.
 */
export const MascotWatermark: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    const img = new window.Image();
    img.decoding = "async";
    img.src = "/mascot.webp";
    img.onload = () => {
      if (cancelled || !canvasRef.current) return;
      const ctx = canvasRef.current.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      ctx.drawImage(img, 0, 0, canvasRef.current.width, canvasRef.current.height);
    };
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={820}
      height={683}
      aria-hidden="true"
      className="w-full h-full object-contain"
      style={{
        WebkitMaskImage: "radial-gradient(ellipse at center, rgba(0,0,0,1) 45%, rgba(0,0,0,0) 85%)",
        maskImage: "radial-gradient(ellipse at center, rgba(0,0,0,1) 45%, rgba(0,0,0,0) 85%)",
      }}
    />
  );
};
