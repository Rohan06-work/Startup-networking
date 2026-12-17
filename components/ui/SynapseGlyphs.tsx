'use client';

import React from 'react';
import { motion } from 'framer-motion';

export function FounderVector({ className = 'w-6 h-6', affinity = 85 }: { className?: string; affinity?: number }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <motion.g
        animate={{ rotate: 360 }}
        transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
        style={{ transformOrigin: '24px 24px' }}
      >
        <circle cx="24" cy="24" r="18" stroke="url(#founder-grad-1)" strokeWidth="2.5" strokeDasharray="6 4" />
      </motion.g>
      <motion.g
        animate={{ rotate: -360 }}
        transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
        style={{ transformOrigin: '24px 24px' }}
      >
        <circle cx="24" cy="24" r="12" stroke="url(#founder-grad-2)" strokeWidth="2" strokeDasharray="4 2" />
      </motion.g>
      <circle cx="24" cy="24" r="5" fill="#3B82F6" className="animate-pulse" />
      <defs>
        <linearGradient id="founder-grad-1" x1="0" y1="0" x2="48" y2="48">
          <stop stopColor="#3B82F6" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
        <linearGradient id="founder-grad-2" x1="48" y1="0" x2="0" y2="48">
          <stop stopColor="#10B981" />
          <stop offset="1" stopColor="#3B82F6" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function PitchRadar({ className = 'w-6 h-6', score = 92 }: { className?: string; score?: number }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="24" r="20" stroke="#1E293B" strokeWidth="2" />
      <circle cx="24" cy="24" r="14" stroke="#334155" strokeWidth="1.5" />
      <circle cx="24" cy="24" r="8" stroke="#475569" strokeWidth="1" />
      
      {/* Radar sweep beam */}
      <motion.path
        d="M24 24 L44 24 A20 20 0 0 0 24 4 Z"
        fill="url(#radar-sweep)"
        animate={{ rotate: 360 }}
        transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        style={{ transformOrigin: '24px 24px' }}
      />
      
      {/* Target Nodes */}
      <circle cx="32" cy="16" r="3" fill="#10B981" className="animate-ping" />
      <circle cx="32" cy="16" r="2" fill="#10B981" />

      <defs>
        <radialGradient id="radar-sweep" cx="24" cy="24" r="20" gradientUnits="userSpaceOnUse">
          <stop stopColor="#10B981" stopOpacity="0.4" />
          <stop offset="1" stopColor="#10B981" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}

export function BountyCrucible({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <motion.g
        animate={{ y: [-2, 2, -2] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path d="M24 6L40 15V33L24 42L8 33V15L24 6Z" stroke="url(#crucible-grad)" strokeWidth="2.5" fill="rgba(245, 158, 11, 0.1)" />
        <path d="M24 6V24M24 24L40 15M24 24L8 15" stroke="url(#crucible-grad)" strokeWidth="1.5" opacity="0.6" />
        <path d="M24 24L40 33M24 24L8 33" stroke="url(#crucible-grad)" strokeWidth="1.5" opacity="0.6" />
      </motion.g>
      <defs>
        <linearGradient id="crucible-grad" x1="8" y1="6" x2="40" y2="42">
          <stop stopColor="#F59E0B" />
          <stop offset="0.5" stopColor="#F97316" />
          <stop offset="1" stopColor="#EF4444" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function WarmBridge({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 60 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="10" cy="20" r="6" fill="#3B82F6" />
      <circle cx="10" cy="20" r="10" stroke="#3B82F6" strokeOpacity="0.4" className="animate-ping" />
      
      <circle cx="50" cy="20" r="6" fill="#8B5CF6" />
      <circle cx="50" cy="20" r="10" stroke="#8B5CF6" strokeOpacity="0.4" className="animate-ping" />

      <motion.path
        d="M10 20 Q30 5 50 20"
        stroke="url(#bridge-grad)"
        strokeWidth="2.5"
        strokeDasharray="4 4"
        animate={{ strokeDashoffset: [-16, 0] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
      />

      <defs>
        <linearGradient id="bridge-grad" x1="10" y1="20" x2="50" y2="20">
          <stop stopColor="#3B82F6" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
    </svg>
  );
}
