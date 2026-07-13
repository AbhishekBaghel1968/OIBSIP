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
        cyber: {
          dark: '#03001e',
          violet: '#7303c0',
          pink: '#ec38bc',
          blue: '#03001e',
          cyan: '#00f2fe',
          yellow: '#f4fe00',
          card: 'rgba(115, 3, 192, 0.08)',
          cardBorder: 'rgba(0, 242, 254, 0.2)'
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
        mono: ['Courier New', 'Courier', 'monospace']
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow-cyan': 'glowCyan 2s ease-in-out infinite alternate',
        'glow-pink': 'glowPink 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glowCyan: {
          '0%': { boxShadow: '0 0 5px rgba(0, 242, 254, 0.2), 0 0 10px rgba(0, 242, 254, 0.1)' },
          '100%': { boxShadow: '0 0 15px rgba(0, 242, 254, 0.6), 0 0 25px rgba(0, 242, 254, 0.3)' },
        },
        glowPink: {
          '0%': { boxShadow: '0 0 5px rgba(236, 56, 188, 0.2), 0 0 10px rgba(236, 56, 188, 0.1)' },
          '100%': { boxShadow: '0 0 15px rgba(236, 56, 188, 0.6), 0 0 25px rgba(236, 56, 188, 0.3)' },
        }
      }
    },
  },
  plugins: [],
}
