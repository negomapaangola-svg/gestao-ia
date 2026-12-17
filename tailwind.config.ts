import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./features/**/*.{ts,tsx}"],
  theme: {
    colors: {
      transparent: "transparent",
      bege: "#F5F0E8",
      carvao: "#1E1E1E",
      verde: "#0E9A6B",
      vermelho: "#D64545",
      cinza: "#E8E2D6",
      branco: "#FFFFFF",
    },
    extend: {},
  },
  plugins: [],
};
export default config;
