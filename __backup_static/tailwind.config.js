/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./*.html",
    "./src/**/*.{js,ts,jsx,tsx,html}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: '#0A0A0A',
        charcoal: '#141414',
        graphite: '#1E1E1E',
        iron: '#2A2A2A',
        ash: '#3D3D3D',
        gold: {
          DEFAULT: '#C9A84C',
          light: '#E2C97E',
          pale: '#F5E8C0',
          muted: '#7A6330',
        },
        cream: '#EDE8DE',
        silver: '#A0A0A0',
        dim: '#6B6B6B',
        success: '#2ECC71',
        warning: '#F39C12',
        error: '#E74C3C',
        info: '#3498DB',
      },
      fontFamily: {
        display: ['Cormorant Garamond', 'Georgia', 'serif'],
        heading: ['Playfair Display', 'Georgia', 'serif'],
        body: ['Jost', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      fontSize: {
        'hero': '5.5rem',
      },
      boxShadow: {
        'gold': '0 0 20px rgba(201,168,76,0.3)',
        'glow': '0 0 40px rgba(201,168,76,0.15), 0 8px 32px rgba(0,0,0,0.6)',
      },
      backgroundImage: {
        'gradient-gold': 'linear-gradient(135deg, #C9A84C 0%, #E2C97E 50%, #C9A84C 100%)',
        'gradient-dark': 'linear-gradient(180deg, #0A0A0A 0%, #141414 100%)',
      },
      transitionDuration: {
        '400': '400ms',
      }
    },
  },
  plugins: [],
}
