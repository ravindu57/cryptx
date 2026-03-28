import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
        "./components/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                navy: {
                    950: "#04071a",
                    900: "#060c24",
                    800: "#0a1230",
                    700: "#0e1940",
                    600: "#141f52",
                },
                cyan: {
                    400: "#22d3ee",
                    500: "#06b6d4",
                    600: "#0891b2",
                },
                violet: {
                    400: "#a78bfa",
                    500: "#8b5cf6",
                    600: "#7c3aed",
                },
            },
            fontFamily: {
                sans: ["Inter", "sans-serif"],
                display: ["Space Grotesk", "sans-serif"],
            },
            backgroundImage: {
                "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
                "hero-glow":
                    "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(34,211,238,0.15), transparent)",
            },
            animation: {
                "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
                "slide-up": "slideUp 0.4s ease-out",
                ticker: "ticker 30s linear infinite",
                "glow-cyan": "glowCyan 2s ease-in-out infinite alternate",
            },
            keyframes: {
                slideUp: {
                    "0%": { transform: "translateY(20px)", opacity: "0" },
                    "100%": { transform: "translateY(0)", opacity: "1" },
                },
                ticker: {
                    "0%": { transform: "translateX(0)" },
                    "100%": { transform: "translateX(-50%)" },
                },
                glowCyan: {
                    "0%": { boxShadow: "0 0 10px rgba(34,211,238,0.3)" },
                    "100%": { boxShadow: "0 0 30px rgba(34,211,238,0.7)" },
                },
            },
        },
    },
    plugins: [],
};

export default config;
