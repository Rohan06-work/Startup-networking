import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: { "2xl": "1400px" },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        brand: {
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#93c5fd",
          400: "#60a5fa",
          500: "#3b82f6",
          600: "#2563eb",
          700: "#1d4ed8",
          800: "#1e40af",
          900: "#1e3a8a",
          sapphire: "#3B82F6",
          emerald: "#10B981",
          coral: "#F97316",
          purple: "#8B5CF6",
          gold: "#F59E0B",
        },
        tier: {
          diamond: '#3b82f6',
          gold: '#f59e0b',
          silver: '#94a3b8',
          bronze: '#c2702e',
        },
        slate: {
          150: '#ebf0f5',
          250: '#d7dfea',
          350: '#b0bfd2',
          450: '#7a8ba1',
          550: '#546277',
          650: '#3c495c',
          750: '#263346',
          850: '#141d30',
          955: '#0a101d',
        },
        zinc: {
          150: '#ececed',
          250: '#dcdce0',
          350: '#babac0',
          450: '#868690',
          550: '#606068',
          650: '#48484f',
          750: '#313136',
          850: '#1f1f23',
          955: '#0c0c0e',
        },
        indigo: {
          450: '#736bf7',
          650: '#483ed7',
          750: '#3c31b8',
          850: '#28227a',
        },
        violet: {
          450: '#976ff8',
          455: '#976ff8',
          650: '#732fe3',
          750: '#6020c4',
          850: '#461494',
        },
        blue: {
          405: '#4b88fa',
          650: '#2057e0',
          750: '#1944bd',
          850: '#173491',
        },
        cyan: {
          450: '#11c0df',
          455: '#11c0df',
          650: '#079bb4',
          750: '#0b7c91',
        },
        emerald: {
          250: '#8be5c3',
          450: '#1ec28b',
          455: '#1ec28b',
          650: '#058f62',
          750: '#05704f',
        },
        amber: {
          555: '#e08705',
          650: '#c66307',
        },
        orange: {
          255: '#f97316',
          650: '#d44a0c',
        },
        red: {
          650: '#cb2020',
        },
        rose: {
          250: '#feb6be',
          450: '#f65672',
          550: '#e12b4d',
          650: '#cf1541',
        },
        purple: {
          450: '#b46dfc',
          650: '#8422ea',
        },
      },
      spacing: {
        '4.5': '1.125rem',
        '5.5': '1.375rem',
        '6.5': '1.625rem',
        '7.5': '1.875rem',
        '8.5': '2.125rem',
        '9.5': '2.375rem',
        '10.5': '2.625rem',
      },
      borderRadius: {
        synapse: '1.25rem',
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        display: ["var(--font-display)"],
        mono: ["var(--font-mono)"],
      },
      boxShadow: {
        'depth-1': '0 8px 20px -16px rgba(15, 23, 42, 0.15)',
        'depth-2': '0 14px 32px -22px rgba(15, 23, 42, 0.22)',
        'depth-3': '0 20px 48px -28px rgba(15, 23, 42, 0.32)',
        'glow-blue': '0 0 24px rgba(59, 130, 246, 0.2)',
        'glow-emerald': '0 0 24px rgba(16, 185, 129, 0.2)',
        'glow-purple': '0 0 24px rgba(139, 92, 246, 0.2)',
        'soft': '0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px rgba(15, 23, 42, 0.06)',
        'lift': '0 2px 4px rgba(15, 23, 42, 0.05), 0 16px 40px rgba(15, 23, 42, 0.1)',
        'glow-mint': '0 10px 30px rgba(16, 185, 129, 0.35)',
      },
      keyframes: {
        'sound-wave-1': {
          '0%, 100%': { transform: 'scaleY(0.3)' },
          '50%': { transform: 'scaleY(1.0)' },
        },
        'sound-wave-2': {
          '0%, 100%': { transform: 'scaleY(0.45)' },
          '50%': { transform: 'scaleY(1.0)' },
        },
        'sound-wave-3': {
          '0%, 100%': { transform: 'scaleY(0.25)' },
          '50%': { transform: 'scaleY(1.0)' },
        },
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(20px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in-up": {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        'card-in': {
          from: { opacity: '0', transform: 'translateY(24px) scale(0.96)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.95)', boxShadow: '0 0 0 0 rgba(59, 130, 246, 0.5)' },
          '70%': { transform: 'scale(1)', boxShadow: '0 0 0 8px rgba(59, 130, 246, 0)' },
          '100%': { transform: 'scale(0.95)', boxShadow: '0 0 0 0 rgba(59, 130, 246, 0)' },
        },
        'counter-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'blur-in': {
          from: { opacity: '0', filter: 'blur(12px)', transform: 'scale(0.95)' },
          to: { opacity: '1', filter: 'blur(0)', transform: 'scale(1)' },
        },
        'gradient-rotate': {
          '0%': { '--border-angle': '0deg' },
          '100%': { '--border-angle': '360deg' },
        },
        'glow-breathe': {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%': { opacity: '0.7', transform: 'scale(1.05)' },
        },
        'float-gentle': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'slide-in-left': {
          from: { opacity: '0', transform: 'translateX(-30px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        'slide-in-right': {
          from: { opacity: '0', transform: 'translateX(30px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.9)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'slide-up-fade': {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-bounce': {
          '0%': { transform: 'scale(0.95)' },
          '50%': { transform: 'scale(1.02)' },
          '100%': { transform: 'scale(1)' },
        },
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 12px rgba(139, 92, 246, 0.2)' },
          '50%': { boxShadow: '0 0 24px rgba(139, 92, 246, 0.6)' },
        },
        'ripple-click': {
          '0%': { transform: 'scale(1)', opacity: '1' },
          '100%': { transform: 'scale(1.05)', opacity: '0' },
        },
        'marquee-left': {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'marquee-right': {
          '0%': { transform: 'translateX(-50%)' },
          '100%': { transform: 'translateX(0%)' },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.5s ease-out forwards",
        "slide-up": "slide-up 0.5s ease-out forwards",
        "fade-in-up": "fade-in-up 0.5s ease-out forwards",
        shimmer: "shimmer 1.8s infinite ease-in-out",
        'card-in': 'card-in 500ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'pulse-ring': 'pulse-ring 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'counter-up': 'counter-up 400ms ease-out forwards',
        'blur-in': 'blur-in 800ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'glow-breathe': 'glow-breathe 4s ease-in-out infinite',
        'float-gentle': 'float-gentle 6s ease-in-out infinite',
        'slide-in-left': 'slide-in-left 600ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'slide-in-right': 'slide-in-right 600ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'scale-in': 'scale-in 500ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'marquee-left': 'marquee-left 40s linear infinite',
        'marquee-right': 'marquee-right 40s linear infinite',
        'slide-up-fade': 'slide-up-fade 400ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
        'scale-bounce': 'scale-bounce 350ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
        'ripple-click': 'ripple-click 300ms ease-out',
        'sound-wave-1': 'sound-wave-1 0.6s ease-in-out infinite',
        'sound-wave-2': 'sound-wave-2 0.8s ease-in-out infinite 0.15s',
        'sound-wave-3': 'sound-wave-3 0.5s ease-in-out infinite 0.3s',
      },
      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        'smooth': 'cubic-bezier(0.22, 1, 0.36, 1)',
        'bounce': 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
