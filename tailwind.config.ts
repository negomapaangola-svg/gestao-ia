import type { Config } from "tailwindcss";

// Identidade visual (Sessão J): os nomes das classes mantêm-se; os valores seguem design/tokens/tokens.css.
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./features/**/*.{ts,tsx}"],
  theme: {
    colors: {
      transparent: "transparent",
      bege: "#F8FAFC",
      carvao: "#0B3F43",
      verde: "#0F766E",
      vermelho: "#B4534B",
      cinza: "#E2E8E6",
      branco: "#FFFFFF",
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        titulo: ["var(--font-sora)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
