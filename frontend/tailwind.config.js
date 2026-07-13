/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: '#eaf0f6',
        panel: '#ffffff',
        bg2: '#f4f7fb',
        bg3: '#e2e8f0',
        border1: '#cbd5e1',
        border2: '#94a3b8',
        textMain: '#1e293b',
        muted: '#64748b',
        accent: '#0284c7',
        fire: '#ea580c',
        safe: '#059669',
        warn: '#d97706',
        critical: '#dc2626',
      },
      fontFamily: {
        mono: ['"Share Tech Mono"', 'monospace'],
        sans: ['"Barlow"', 'sans-serif'],
        cond: ['"Barlow Condensed"', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
