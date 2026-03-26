/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f7fbf8",
          100: "#e6f4eb",
          200: "#c7e8d4",
          300: "#a1d8b9",
          400: "#71c396",
          500: "#3fa56f",
          600: "#2f8358",
          700: "#276847",
          800: "#20533a",
          900: "#1b4431"
        },
        ink: "#1f2937",
        ember: "#f97316"
      },
      boxShadow: {
        card: "0 20px 45px -20px rgba(24, 39, 75, 0.22)"
      }
    },
  },
  plugins: [],
};
