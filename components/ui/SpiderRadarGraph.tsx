'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface SpiderRadarGraphProps {
  stats: {
    velocity: number;   // 0-100
    technical: number;  // 0-100
    gtm: number;        // 0-100
    risk: number;       // 0-100
    vision: number;     // 0-100
  };
  size?: number;
}

export function SpiderRadarGraph({ stats, size = 260 }: SpiderRadarGraphProps) {
  const center = size / 2;
  const radius = size * 0.38;

  // 5 axes angles (in radians)
  const angles = [
    -Math.PI / 2,                // Velocity (Top)
    -Math.PI / 2 + (2 * Math.PI) / 5,
    -Math.PI / 2 + (4 * Math.PI) / 5,
    -Math.PI / 2 + (6 * Math.PI) / 5,
    -Math.PI / 2 + (8 * Math.PI) / 5,
  ];

  const getPoint = (val: number, angle: number) => {
    const r = (val / 100) * radius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  const values = [stats.velocity, stats.technical, stats.gtm, stats.risk, stats.vision];
  const points = values.map((val, idx) => getPoint(val, angles[idx]));
  const polyString = points.map((p) => `${p.x},${p.y}`).join(' ');

  const labels = ['Velocity', 'Tech Depth', 'GTM Power', 'Risk Tolerance', 'Vision Scale'];

  return (
    <div className="relative flex flex-col items-center justify-center select-none" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        {/* Concentric grid webs */}
        {[0.25, 0.5, 0.75, 1].map((scale, i) => {
          const gridPoints = angles.map((angle) => getPoint(scale * 100, angle));
          return (
            <polygon
              key={i}
              points={gridPoints.map((p) => `${p.x},${p.y}`).join(' ')}
              stroke="currentColor"
              className="text-slate-200 dark:text-slate-800"
              strokeWidth="1"
              fill="none"
              strokeDasharray={i < 3 ? '2 2' : 'none'}
            />
          );
        })}

        {/* Axes lines */}
        {angles.map((angle, idx) => {
          const endP = getPoint(100, angle);
          return (
            <line
              key={idx}
              x1={center}
              y1={center}
              x2={endP.x}
              y2={endP.y}
              stroke="currentColor"
              className="text-slate-200 dark:text-slate-800"
              strokeWidth="1"
            />
          );
        })}

        {/* Animated Filled DNA Polygon */}
        <motion.polygon
          points={polyString}
          fill="url(#radar-dna-grad)"
          fillOpacity="0.45"
          stroke="#10B981"
          strokeWidth="2.5"
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />

        {/* Point Nodes */}
        {points.map((p, idx) => (
          <circle key={idx} cx={p.x} cy={p.y} r="4" fill="#3B82F6" stroke="#FFFFFF" strokeWidth="1.5" />
        ))}

        <defs>
          <linearGradient id="radar-dna-grad" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#3B82F6" />
            <stop offset="0.5" stopColor="#10B981" />
            <stop offset="1" stopColor="#8B5CF6" />
          </linearGradient>
        </defs>
      </svg>

      {/* Axis Labels */}
      {labels.map((label, idx) => {
        const labelP = getPoint(118, angles[idx]);
        return (
          <div
            key={label}
            className="absolute text-[10px] font-black uppercase tracking-wider text-muted-foreground pointer-events-none -translate-x-1/2 -translate-y-1/2"
            style={{ left: labelP.x, top: labelP.y }}
          >
            {label}
          </div>
        );
      })}
    </div>
  );
}
