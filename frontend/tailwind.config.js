/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./views/**/*.ejs",
        "./public/**/*.html",
        "./public/js/**/*.js"
    ],
    theme: {
        extend: {
            colors: {
                'health-good': '#10b981',
                'health-warning': '#d97706',
                'health-danger': '#ef4444',
                'bio-safe': '#059669',
                'deep-emerald': '#065f46',
                'brand': {
                    50: '#f0fdf4',
                    100: '#dcfce7',
                    200: '#bbf7d0',
                    300: '#6ee7b7',
                    400: '#34d399',
                    500: '#10b981',
                    600: '#059669',
                    700: '#047857',
                    800: '#065f46',
                    900: '#064e3b',
                    950: '#022c22',
                },
                'gold': {
                    100: '#fef3c7',
                    300: '#fcd34d',
                    400: '#fbbf24',
                    500: '#f59e0b',
                    600: '#d97706',
                },
                'surface-dark': '#0f172a',
                'surface-light': '#f8fafc',
                'surface-sage': '#f0fdf4',
            },
            fontFamily: {
                sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
            },
            animation: {
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'float': 'float 3.5s ease-in-out infinite',
                'float-slow': 'float 7s ease-in-out infinite',
                'shimmer': 'shimmer 2.8s linear infinite',
                'glow-pulse': 'glowPulse 2.5s ease-in-out infinite',
                'beacon-red': 'beaconRed 2s ease-in-out infinite',
                'pulse-amber': 'pulseAmber 2.4s ease-in-out infinite',
                'slide-up': 'slideUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) both',
                'fade-in': 'fadeIn 0.35s ease-out both',
                'shake': 'shake 0.4s cubic-bezier(.36,.07,.19,.97) both',
            },
            keyframes: {
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-8px)' },
                },
                shimmer: {
                    '0%': { backgroundPosition: '-200% 0' },
                    '100%': { backgroundPosition: '200% 0' },
                },
                glowPulse: {
                    '0%, 100%': { boxShadow: '0 0 8px rgba(16, 185, 129, 0.3)' },
                    '50%': { boxShadow: '0 0 22px rgba(16, 185, 129, 0.6)' },
                },
                beaconRed: {
                    '0%, 100%': { boxShadow: '0 0 0 0 rgba(239, 68, 68, 0.5)' },
                    '50%': { boxShadow: '0 0 0 8px rgba(239, 68, 68, 0)' },
                },
                pulseAmber: {
                    '0%, 100%': { boxShadow: '0 0 0 0 rgba(217, 119, 6, 0.45)' },
                    '50%': { boxShadow: '0 0 0 6px rgba(217, 119, 6, 0)' },
                },
                slideUp: {
                    '0%': { transform: 'translateY(14px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                shake: {
                    '10%, 90%': { transform: 'translate3d(-1px, 0, 0)' },
                    '20%, 80%': { transform: 'translate3d(2px, 0, 0)' },
                    '30%, 50%, 70%': { transform: 'translate3d(-3px, 0, 0)' },
                    '40%, 60%': { transform: 'translate3d(3px, 0, 0)' },
                },
            },
            boxShadow: {
                'glow-emerald': '0 10px 28px -6px rgba(16, 185, 129, 0.32)',
                'glow-red': '0 10px 28px -6px rgba(239, 68, 68, 0.32)',
                'glow-gold': '0 10px 28px -6px rgba(245, 158, 11, 0.35)',
                'glass': '0 8px 32px rgba(6, 95, 70, 0.06), 0 1px 3px rgba(15, 23, 42, 0.04)',
            },
            backgroundImage: {
                'brand-gradient': 'linear-gradient(135deg, #065f46 0%, #10b981 100%)',
                'hero-gradient': 'linear-gradient(135deg, #0f172a 0%, #022c22 55%, #064e3b 100%)',
            },
        },
    },
    plugins: [],
}
