/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Text"',
          '"SF Pro Display"',
          'Inter',
          '"Segoe UI"',
          'Helvetica',
          'Arial',
          'sans-serif'
        ],
        display: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          'Inter',
          'sans-serif'
        ],
        mono: [
          '"SF Mono"',
          'ui-monospace',
          'Menlo',
          'Monaco',
          '"JetBrains Mono"',
          'monospace'
        ],
      },
      colors: {
        apple: {
          canvas: '#F5F5F7',
          card: '#FFFFFF',
          cardHover: '#FAFAFC',
          border: 'rgba(0, 0, 0, 0.08)',
          subtle: 'rgba(0, 0, 0, 0.04)',
          text: '#1D1D1F',
          secondary: '#86868B',
          tertiary: '#AEAEB2',
          blue: '#0071E3',
          blueHover: '#0077ED',
          blueLight: '#EBF4FF',
          green: '#34C759',
          indigo: '#5856D6',
          purple: '#AF52DE',
          orange: '#FF9500',
          red: '#FF3B30',
          teal: '#30B0C7',
        }
      },
      boxShadow: {
        'apple-sm': '0 1px 2px rgba(0, 0, 0, 0.04)',
        'apple-card': '0 2px 8px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.02)',
        'apple-float': '0 12px 32px rgba(0, 0, 0, 0.08), 0 2px 6px rgba(0, 0, 0, 0.04)',
        'apple-segmented': '0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)',
      }
    },
  },
  plugins: [],
}
