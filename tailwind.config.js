/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: 'rgb(var(--bg-primary) / <alpha-value>)',
          secondary: 'rgb(var(--bg-secondary) / <alpha-value>)',
          elevated: 'rgb(var(--bg-elevated) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--accent) / <alpha-value>)',
          light: 'rgb(var(--accent-light) / <alpha-value>)',
        },
        ivory: 'rgb(var(--ivory) / <alpha-value>)',
        rim: 'rgb(var(--rim) / <alpha-value>)',
        glass: {
          DEFAULT: 'rgba(255, 255, 255, 0.045)',
          border: 'rgba(255, 255, 255, 0.11)',
          hover: 'rgba(255, 255, 255, 0.09)',
        },
      },
      borderRadius: { panel: 'var(--panel-radius)' },
      fontWeight: { extrabold: '700', black: '700' },
      fontFamily: {
        sans: ['var(--font-body)'],
        display: ['var(--font-heading)'],
        mono: ['var(--font-code)'],
      },
      boxShadow: {
        glow: '0 0 28px rgb(var(--accent) / 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.15)',
        'glow-sm': '0 0 16px rgb(var(--accent) / 0.26), inset 0 1px 0 rgba(255, 255, 255, 0.10)',
        glass: '0 14px 36px -10px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.09)',
        'glass-hover': '0 20px 44px -12px rgba(0, 0, 0, 0.78), 0 0 22px rgb(var(--accent) / 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.16)',
      },
    },
  },
  plugins: [],
}