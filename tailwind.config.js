/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      // Variáveis em index.css: no modo escuro tinta e papel trocam de lugar.
      black: 'rgb(var(--ink) / <alpha-value>)',
      white: 'rgb(var(--paper) / <alpha-value>)',
      snow: '#FFFFFF', // branco fixo (texto sobre blocos escuros)
      mute: 'rgb(var(--mute) / <alpha-value>)',
    },
    extend: {
      fontFamily: {
        display: ['"Fraunces Variable"', 'Fraunces', 'Georgia', 'serif'],
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
        music: ['"Noto Music"', 'serif'],
      },
      borderWidth: {
        1.5: '1.5px',
        3: '3px',
      },
    },
  },
  plugins: [],
};
