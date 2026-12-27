import type { Config } from 'tailwindcss';

// These keys replace Tailwind's defaults on purpose: with no other colors,
// radii or shadows available, the UI cannot drift from the brand system.
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      ink: '#111111',
      canvas: '#FFFFFF',
      surface: '#F5F5F5',
      muted: '#757575',
    },
    borderRadius: { none: '0', DEFAULT: '2px', md: '4px' },
    boxShadow: { none: 'none' },
    fontFamily: {
      display: ['Anton', 'sans-serif'],
      body: ['Inter Variable', 'Inter', 'Helvetica', 'Arial', 'sans-serif'],
    },
    extend: {
      fontSize: {
        hero: ['clamp(5rem, 19vw, 19rem)', { lineHeight: '0.95' }],
        headline: ['clamp(2.75rem, 6.5vw, 6.5rem)', { lineHeight: '1' }],
        title: ['clamp(2rem, 3.2vw, 3rem)', { lineHeight: '1' }],
      },
    },
  },
  plugins: [],
};

export default config;
