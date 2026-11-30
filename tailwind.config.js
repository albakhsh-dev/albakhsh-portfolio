/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        void: {
          DEFAULT: '#05060A',
          darker: '#020306',
          surface: '#0B0D14',
          card: 'rgba(11, 13, 20, 0.75)',
          border: 'rgba(255, 255, 255, 0.08)',
          'border-active': 'rgba(0, 240, 255, 0.4)',
        },
        cyan: {
          neon: '#00F0FF',
          glow: 'rgba(0, 240, 255, 0.35)',
          dim: 'rgba(0, 240, 255, 0.15)',
        },
        lime: {
          neon: '#CCFF00',
          glow: 'rgba(204, 255, 0, 0.35)',
          dim: 'rgba(204, 255, 0, 0.15)',
        },
      },
      fontFamily: {
        display: ['Space Grotesk', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'cyan-glow': '0 0 35px -5px rgba(0, 240, 255, 0.4)',
        'lime-glow': '0 0 35px -5px rgba(204, 255, 0, 0.4)',
        'glass-panel': '0 20px 50px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
      },
    },
  },
  plugins: [],
};
