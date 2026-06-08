export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef5ff",
          500: "#2563eb",
          700: "#1d4ed8",
          950: "#0b1220",
        },
      },
      boxShadow: {
        glass: "0 24px 70px rgba(15, 23, 42, 0.14)",
      },
    },
  },
  plugins: [],
};
