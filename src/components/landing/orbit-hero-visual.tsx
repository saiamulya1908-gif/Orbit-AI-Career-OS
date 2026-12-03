"use client";

import * as React from "react";
import { motion } from "framer-motion";

export function OrbitHeroVisual() {
  return (
    <div className="relative mx-auto flex w-full max-w-[460px] items-center justify-center py-6">
      <svg
        viewBox="0 0 420 420"
        fill="none"
        className="h-auto w-full"
        aria-label="Subtle precision orbital trajectory illustration"
      >
        <defs>
          <radialGradient id="orbitCenterGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#A99B83" stopOpacity="0.16" />
            <stop offset="65%" stopColor="#F5F4F0" stopOpacity="0.03" />
            <stop offset="100%" stopColor="#101010" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="210" cy="210" r="190" fill="url(#orbitCenterGlow)" />

        {/* Static precision hairlines */}
        <circle
          cx="210"
          cy="210"
          r="175"
          stroke="#F5F4F0"
          strokeOpacity="0.08"
          strokeWidth="1"
          strokeDasharray="3 6"
        />
        <circle
          cx="210"
          cy="210"
          r="132"
          stroke="#F5F4F0"
          strokeOpacity="0.13"
          strokeWidth="1"
        />
        <circle
          cx="210"
          cy="210"
          r="86"
          stroke="#A99B83"
          strokeOpacity="0.28"
          strokeWidth="1"
        />
        <line
          x1="35"
          y1="210"
          x2="385"
          y2="210"
          stroke="#F5F4F0"
          strokeOpacity="0.06"
          strokeWidth="1"
        />
        <line
          x1="210"
          y1="35"
          x2="210"
          y2="385"
          stroke="#F5F4F0"
          strokeOpacity="0.06"
          strokeWidth="1"
        />

        {/* Slow rotating elliptical trajectory */}
        <motion.g
          animate={{ rotate: 360 }}
          transition={{ duration: 48, repeat: Infinity, ease: "linear" }}
          style={{ transformOrigin: "210px 210px" }}
        >
          <ellipse
            cx="210"
            cy="210"
            rx="168"
            ry="64"
            transform="rotate(-24 210 210)"
            stroke="#F5F4F0"
            strokeOpacity="0.28"
            strokeWidth="1.2"
          />
          <circle cx="352" cy="147" r="4.5" fill="#A99B83" />
        </motion.g>

        {/* Counter rotating inner ring */}
        <motion.g
          animate={{ rotate: -360 }}
          transition={{ duration: 64, repeat: Infinity, ease: "linear" }}
          style={{ transformOrigin: "210px 210px" }}
        >
          <ellipse
            cx="210"
            cy="210"
            rx="116"
            ry="44"
            transform="rotate(32 210 210)"
            stroke="#87958B"
            strokeOpacity="0.38"
            strokeWidth="1.1"
          />
          <circle cx="111" cy="150" r="3.5" fill="#87958B" />
        </motion.g>

        {/* Core point */}
        <circle
          cx="210"
          cy="210"
          r="24"
          fill="#191919"
          stroke="#F5F4F0"
          strokeOpacity="0.25"
        />
        <circle cx="210" cy="210" r="5" fill="#F5F4F0" />

        {/* Coordinate labels */}
        <text
          x="218"
          y="72"
          fill="#85837E"
          fontSize="9"
          fontFamily="monospace"
          letterSpacing="1.5"
        >
          DIRECTION · 01
        </text>
        <text
          x="266"
          y="336"
          fill="#A99B83"
          fontSize="9"
          fontFamily="monospace"
          letterSpacing="1.5"
        >
          READINESS · 04
        </text>
      </svg>
    </div>
  );
}
