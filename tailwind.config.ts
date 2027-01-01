import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
        // No serif on this site. Legacy `font-serif` resolves to the sans.
        serif: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        display: [
          'clamp(2.9rem, 6.4vw, 6rem)',
          { lineHeight: '0.92', letterSpacing: '-0.05em', fontWeight: '500' },
        ],
        h1: [
          'clamp(2.25rem, 4.4vw, 3.5rem)',
          { lineHeight: '1.02', letterSpacing: '-0.04em', fontWeight: '500' },
        ],
        h2: [
          'clamp(1.9rem, 3.2vw, 2.75rem)',
          { lineHeight: '1.04', letterSpacing: '-0.035em', fontWeight: '500' },
        ],
        h3: [
          'clamp(1.375rem, 2vw, 1.875rem)',
          { lineHeight: '1.12', letterSpacing: '-0.025em', fontWeight: '500' },
        ],
        'body-lg': ['1.125rem', { lineHeight: '1.65' }],
        body: ['1rem', { lineHeight: '1.6' }],
        small: ['0.875rem', { lineHeight: '1.5' }],
        xs: ['0.75rem', { lineHeight: '1.4', letterSpacing: '0.02em' }],
      },
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--bg-elevated)',
        card: 'var(--bg-card)',
        'card-hover': 'var(--bg-card-hover)',
        ink: 'var(--text)',
        secondary: 'var(--text-secondary)',
        muted: 'var(--text-muted)',
        subtle: 'var(--text-subtle)',
        accent: 'var(--accent)',
        'accent-bright': 'var(--accent-bright)',
        'accent-secondary': 'var(--accent-secondary)',
        'accent-2': 'var(--accent-2)',
        line: 'var(--border)',
        primary: {
          DEFAULT: '#E1E0CC',
          foreground: '#000000',
        },
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        DEFAULT: 'var(--radius)',
        lg: 'var(--radius-lg)',
      },
      maxWidth: {
        container: 'var(--container)',
        narrow: 'var(--container-narrow)',
      },
      transitionTimingFunction: {
        expo: 'cubic-bezier(0.16, 1, 0.3, 1)',
        inout: 'cubic-bezier(0.65, 0, 0.35, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
