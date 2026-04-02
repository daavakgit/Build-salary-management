/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        midnight: "#050816",
        panel: "rgba(15, 23, 42, 0.65)",
        accent: {
          DEFAULT: "#22d3ee",
          soft: "#67e8f9",
          deep: "#0891b2",
        },
      },
      boxShadow: {
        glow: "0 20px 60px rgba(34, 211, 238, 0.12)",
      },
      backgroundImage: {
        "hero-grid":
          "radial-gradient(circle at top left, rgba(34, 211, 238, 0.16), transparent 35%), radial-gradient(circle at top right, rgba(59, 130, 246, 0.14), transparent 30%), linear-gradient(135deg, #020617 0%, #0f172a 55%, #111827 100%)",
      },
    },
  },
  plugins: [],
};
