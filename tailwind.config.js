/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          cyan:   '#06b6d4',
          purple: '#8b5cf6',
          green:  '#10b981',
          red:    '#ef4444',
          amber:  '#f59e0b',
        },
        surface: {
          bg:    '#090b10',
          base:  '#0d1017',
          card:  '#111520',
          raised:'#161b28',
          border:'rgba(255,255,255,0.07)',
        },
      },
      borderColor: {
        DEFAULT: 'rgba(255,255,255,0.07)',
      },
      boxShadow: {
        glow:   '0 0 30px rgba(6,182,212,0.18)',
        card:   '0 4px 24px rgba(0,0,0,0.35)',
        modal:  '0 24px 80px rgba(0,0,0,0.6)',
        input:  '0 0 0 3px rgba(6,182,212,0.15)',
      },
      backgroundImage: {
        'auth-gradient': 'radial-gradient(ellipse 80% 70% at 10% 15%, rgba(139,92,246,0.22) 0%, transparent 60%), radial-gradient(ellipse 60% 55% at 90% 85%, rgba(6,182,212,0.16) 0%, transparent 60%), linear-gradient(160deg, #090b10 0%, #0f1120 50%, #090c14 100%)',
        'grad-cyan-purple': 'linear-gradient(135deg, #06b6d4 0%, #8b5cf6 100%)',
      },
      animation: {
        'fade-in':   'fadeIn 0.2s ease-out',
        'slide-up':  'slideUp 0.25s ease-out',
        'spin-slow': 'spin 1s linear infinite',
      },
      keyframes: {
        fadeIn:  { from: { opacity: 0 },                          to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
}
