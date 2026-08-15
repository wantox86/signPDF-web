export default {
  content: ['./src/**/*.{astro,html,js,ts}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        // Matches signPdf's Material 3 sp_primary (app/src/main/res/values/colors.xml) so the
        // web presence shares a brand color with the Android app instead of picking a new one.
        brand: {
          DEFAULT: '#5B2BE0',
          dark: '#3F1CA3',
        }
      }
    }
  }
}
