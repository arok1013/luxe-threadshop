import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                display: ['Cormorant Garamond', 'Georgia', 'serif'],
                heading: ['Playfair Display', 'Georgia', 'serif'],
                body: ['Jost', 'sans-serif'],
                sans: ['Jost', ...defaultTheme.fontFamily.sans],
            },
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
            },
            backgroundImage: {
                'gradient-gold': 'linear-gradient(135deg, #C9A84C 0%, #E2C97E 50%, #C9A84C 100%)',
                'gradient-dark': 'linear-gradient(180deg, #0A0A0A 0%, #141414 100%)',
            },
            boxShadow: {
                gold: '0 0 20px rgba(201,168,76,0.3)',
                glow: '0 0 40px rgba(201,168,76,0.15), 0 8px 32px rgba(0,0,0,0.6)',
                'elevated': '0 8px 32px rgba(0,0,0,0.6)',
            },
            animation: {
                'fade-in': 'fadeIn 0.5s ease forwards',
                'slide-up': 'slideUp 0.5s ease forwards',
                'pulse-gold': 'pulseGold 2s ease-in-out infinite',
                'spin-slow': 'spin 3s linear infinite',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { opacity: '0', transform: 'translateY(20px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                pulseGold: {
                    '0%, 100%': { boxShadow: '0 0 20px rgba(201,168,76,0.3)' },
                    '50%': { boxShadow: '0 0 40px rgba(201,168,76,0.6)' },
                },
            },
        },
    },

    plugins: [forms],
};
