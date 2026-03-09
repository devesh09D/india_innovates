import type { Config } from 'tailwindcss';

const config: any = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#1a56db',
          secondary: '#0e9f6e',
          accent: '#7e3af2',
          danger: '#e02424',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Consolas', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out both',
        'fade-in-up': 'fadeInUp 0.6s ease-out both',
        'pulse-ring': 'pulseRing 2s cubic-bezier(0.455, 0.03, 0.515, 0.955) infinite',
        'spin-slow': 'spin 3s linear infinite',
        'ticker': 'ticker 32s linear infinite',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        fadeInUp: {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        pulseRing: {
          '0%': { transform: 'scale(0.95)', boxShadow: '0 0 0 0 rgba(26,86,219,0.5)' },
          '70%': { transform: 'scale(1)', boxShadow: '0 0 0 10px rgba(26,86,219,0)' },
          '100%': { transform: 'scale(0.95)', boxShadow: '0 0 0 0 rgba(26,86,219,0)' },
        },
        ticker: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        'inner-sm': 'inset 0 1px 2px rgba(0,0,0,0.05)',
      },
    },
  },
  plugins: [],
  safelist: [
    // Severity color classes used dynamically
    'bg-emerald-50', 'text-emerald-700', 'border-emerald-500',
    'bg-amber-50', 'text-amber-700', 'border-amber-500',
    'bg-red-50', 'text-red-700', 'border-red-500',
    'bg-purple-50', 'text-purple-700', 'border-purple-500',
    'bg-blue-50', 'text-blue-700', 'border-blue-500',
  ],
};

export default config;
