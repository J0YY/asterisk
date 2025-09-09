import type { Config } from 'tailwindcss';

export default {
  content: [
    './src/**/*.{ts,tsx}',
    '../../apps/web/**/*.{ts,tsx}',
    '../../apps/extension/**/*.{ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        asterisk: {
          purple: '#7c3aed'
        }
      },
      borderRadius: {
        '2xl': '1rem'
      }
    }
  },
  plugins: []
} satisfies Config;


