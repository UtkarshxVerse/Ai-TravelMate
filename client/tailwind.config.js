/** @type {import('tailwindcss').Config} */
// TravelMate design system — MATCHES the live preview (ai-travelmate):
// white background, mint-green section bands, vivid green primary/accent,
// dark-green footer. Fonts: Outfit (ExtraBold headings) + Caveat script accents.
//
// Palette remap: the codebase historically used Tailwind's teal-* (primary)
// and amber-* (accent) utility scales everywhere. Both scales — plus the
// custom `brand` / `accent` scales — are redefined here to the preview's
// green scale, so every page picks up the new look from this one file and
// no utility class renders teal or orange/amber any more.
const previewGreen = {
  50: '#ecfdf3', 100: '#d1fadf', 200: '#a6f4c5', 300: '#6ce9a6',
  400: '#32d583', 500: '#12b76a', 600: '#039855', 700: '#027a48',
  800: '#05603a', 900: '#054f31', 950: '#053321',
};
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        teal: previewGreen,
        amber: previewGreen,
        brand: previewGreen,
        accent: previewGreen,
        mint: { 50: '#ecfdf3', 100: '#d1fadf', 200: '#a6f4c5' },
        ink: '#0a1f16',
      },
      fontFamily: {
        sans: ['Outfit', 'system-ui', 'sans-serif'],
        script: ['Caveat', 'cursive'],
      },
      boxShadow: {
        soft: '0 6px 24px -8px rgb(5 51 33 / 0.12)',
        card: '0 10px 34px -12px rgb(5 51 33 / 0.18)',
        lift: '0 22px 44px -18px rgb(5 51 33 / 0.28)',
      },
    },
  },
  plugins: [],
};
