/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Splitwise-inspired palette
        brand: {
          50: '#e9f9f4',
          100: '#c8f0e4',
          200: '#9ce5d1',
          300: '#66d6b8',
          400: '#34c89f',
          500: '#1cc29f', // primary teal
          600: '#16a085',
          700: '#147d69',
          800: '#0f5f50',
          900: '#0a4338'
        },
        owe: '#ff652f',     // you owe (orange/red)
        owed: '#1cc29f',    // you are owed (teal/green)
        ink: '#2c2c2c',
        muted: '#6b7280'
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif']
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)',
        fab: '0 4px 14px rgba(28,194,159,0.45)'
      }
    }
  },
  plugins: []
}
