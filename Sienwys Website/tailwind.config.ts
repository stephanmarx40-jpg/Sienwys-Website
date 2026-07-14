import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        coal: "var(--background-primary)",
        graphite: "var(--background-secondary)",
        ash: "var(--text-muted)",
        bone: "var(--text-primary)",
        copper: "var(--accent)",
        bronze: "#a97842",
        gold: "#d8a642"
      },
      boxShadow: {
        cinematic: "0 30px 80px rgba(0, 0, 0, 0.35)"
      }
    }
  },
  plugins: []
};

export default config;
