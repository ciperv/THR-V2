/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        oled: '#000000',
        surface: {
          DEFAULT: '#08080A',
          alt: '#09090B',
          hover: '#0F0F12',
        },
        line: {
          DEFAULT: '#1E1E22',
          subtle: '#141417',
          chip: '#27272A',
          hover: '#323238',
        },
        ink: {
          DEFAULT: '#FAFAFA',
          2: '#E4E4E7',
          3: '#A1A1AA',
          4: '#71717A',
          5: '#52525B',
        },
        select: '#141417',
      },
      fontFamily: {
        sans: ['Geist', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: [
          '"JetBrains Mono"',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Consolas',
          'monospace',
        ],
      },
    },
  },
  plugins: [],
};
