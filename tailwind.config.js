/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: 'var(--ink)',
        'ink-2': 'var(--ink-2)',
        'ink-3': 'var(--ink-3)',
        flame: 'var(--flame)',
        'flame-glow': 'var(--flame-glow)',
        lime: 'var(--lime)',
        berry: 'var(--berry)',
        cream: 'var(--cream)',
        mist: 'var(--mist)',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: { card: '24px', sheet: '28px', pill: '9999px' },
      boxShadow: { glow: 'var(--shadow-glow)' },
      letterSpacing: { tightest: '-0.03em' },
    },
  },
  plugins: [],
}
