/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1c2a24",
        moss: "#365b48",
        sage: "#dfe9df",
        paper: "#f6f7f5"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Georgia", "serif"]
      },
      boxShadow: {
        card: "0 24px 80px -36px rgba(31, 52, 40, 0.28)"
      }
    }
  },
  plugins: []
};