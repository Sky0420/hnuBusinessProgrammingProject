/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        page: 'var(--color-page)',
        surface: 'var(--color-surface)',
        line: 'var(--color-line)',
        ink: {
          DEFAULT: 'var(--color-ink)',
          muted: 'var(--color-ink-muted)',
          subtle: 'var(--color-ink-subtle)',
        },
        brand: {
          50: 'var(--color-brand-50)',
          100: 'var(--color-brand-100)',
          300: 'var(--color-brand-300)',
          500: 'var(--color-brand-500)',
          600: 'var(--color-brand-600)',
          700: 'var(--color-brand-700)',
        },
        accent: 'var(--color-accent)',
      },
      fontFamily: {
        sans: ['Pretendard', 'Noto Sans KR', 'Segoe UI', 'sans-serif'],
        display: ['Pretendard', 'Noto Sans KR', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        card: '0 16px 40px rgba(34, 49, 91, 0.07)',
      },
    },
  },
  plugins: [],
}

