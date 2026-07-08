/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Manrope', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        // NB: literal hex (not var()) so Tailwind's /opacity modifiers work.
        // CSS variables in index.css mirror these for the component classes.
        bg: '#F4F5FB',
        surface: '#FFFFFF',
        ink: '#16182D',
        muted: '#666A86',
        faint: '#9AA0BD',
        line: 'rgba(24,27,66,0.08)',
        accent: {
          DEFAULT: '#635BFF',
          2: '#9B7BFF',
          soft: '#EEECFF',
          ink: '#4B45D6',
        },
        success: '#10B981',
        warning: '#F59E0B',
        danger: '#F43F5E',
        info: '#3B82F6',
      },
      boxShadow: {
        xs: '0 1px 2px rgba(22,24,45,0.05)',
        sm: '0 1px 2px rgba(22,24,45,0.05), 0 2px 6px rgba(22,24,45,0.04)',
        md: '0 6px 16px -6px rgba(30,33,70,0.10), 0 2px 6px -2px rgba(30,33,70,0.06)',
        lg: '0 28px 64px -24px rgba(48,44,120,0.24), 0 10px 24px -14px rgba(30,33,70,0.14)',
        glow: '0 16px 44px -14px rgba(99,91,255,0.50)',
        inset: 'inset 0 1px 1px rgba(255,255,255,0.55)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      backgroundImage: {
        'gradient-accent': 'linear-gradient(135deg, var(--accent) 0%, var(--accent-2) 100%)',
      },
      transitionTimingFunction: {
        spring: 'cubic-bezier(0.32, 0.72, 0, 1)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.6s cubic-bezier(0.32,0.72,0,1) both',
        float: 'float 6s ease-in-out infinite',
        'pop-in': 'pop-in 0.4s cubic-bezier(0.32,0.72,0,1) both',
      },
    },
  },
  plugins: [],
}
