/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#fdfaf3',
          100: '#f5ecd7',
          200: '#efe2c5',
          300: '#e6d3a8',
        },
        ink: {
          DEFAULT: '#1d3557',
          soft: '#3a506b',
          muted: '#5c7185',
        },
        tangerine: {
          50: '#fdf0e9',
          100: '#fbe0d0',
          DEFAULT: '#e76f51',
          dark: '#c9583c',
        },
        mustard: {
          50: '#fdf6de',
          100: '#faedbb',
          DEFAULT: '#e9c46a',
          dark: '#d4a93f',
        },
        teal: {
          50: '#e8f3f2',
          100: '#cfe5e3',
          DEFAULT: '#2a9d8f',
          dark: '#1f7a70',
        },
        coral: {
          50: '#fdeeee',
          100: '#f9d9d9',
          DEFAULT: '#e63946',
          dark: '#c22733',
        },
        navy: {
          100: '#2a4368',
          200: '#24405f',
          DEFAULT: '#1d3557',
          deep: '#14263f',
        },
      },
      fontFamily: {
        display: ['"Archivo Black"', 'system-ui', 'sans-serif'],
        sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"Space Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        chunk: '4px 4px 0 0 #1d3557',
        'chunk-sm': '2px 2px 0 0 #1d3557',
        'chunk-lg': '7px 7px 0 0 #1d3557',
        'chunk-teal': '4px 4px 0 0 #1f7a70',
        'chunk-orange': '4px 4px 0 0 #c9583c',
        'chunk-coral': '4px 4px 0 0 #c22733',
        'chunk-mustard': '4px 4px 0 0 #d4a93f',
      },
      animation: {
        wiggle: 'wiggle 2.6s ease-in-out infinite',
        marquee: 'marquee 28s linear infinite',
        'pulse-ring': 'pulse-ring 1.6s cubic-bezier(0.22, 1, 0.36, 1) infinite',
        float: 'float 5s ease-in-out infinite',
        blink: 'blink 1.1s step-end infinite',
        'spin-slow': 'spin 7s linear infinite',
      },
      keyframes: {
        wiggle: {
          '0%, 100%': { transform: 'rotate(-2.5deg)' },
          '50%': { transform: 'rotate(2.5deg)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(1)', opacity: '0.7' },
          '100%': { transform: 'scale(1.9)', opacity: '0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-9px)' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
      },
    },
  },
  plugins: [],
};
