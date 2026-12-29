"use client";

import { cn } from "@/lib/utils";

interface RouteCurveProps {
  width?: number;
  height?: number;
  className?: string;
}

/**
 * Curva de identificação visual compartilhada entre as páginas protegidas
 * (Welcome, Super Admin, Home da Organização). Usa apenas transform/opacity
 * e a cor de acento #ff6828, respeitando a Flat-By-Default Rule do DESIGN.md.
 */
export function RouteCurve({ width = 500, height = 420, className }: RouteCurveProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid slice"
      className={cn("pointer-events-none absolute inset-0 size-full", className)}
    >
      <g fill="none" stroke="currentColor" strokeWidth="1" className="text-white/10">
        <path d="M-60 70 C 100 10 210 150 370 100 S 640 20 880 130" />
        <path d="M-60 130 C 100 75 220 210 380 160 S 650 80 880 190" />
        <path d="M-60 200 C 110 150 230 270 390 225 S 660 150 880 250" />
        <path d="M-60 360 C 120 310 240 420 410 360 S 680 280 880 360" />
      </g>
      <path
        d="M-20 318 C 130 270 200 352 342 282 S 590 196 840 268"
        fill="none"
        stroke="#ff6828"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="342" cy="282" r="6.5" fill="#ff6828" />
      <circle
        cx="342"
        cy="282"
        r="16"
        fill="none"
        stroke="#ff6828"
        strokeOpacity="0.35"
        strokeWidth="2"
      />
    </svg>
  );
}
