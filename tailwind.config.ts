import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: { extend: {
  "colors": {
    "surface-container-highest": "#323445",
    "secondary-fixed": "#ecdcff",
    "inverse-surface": "#e0e1f7",
    "secondary": "#d5bbff",
    "on-primary-fixed-variant": "#574500",
    "on-error-container": "#ffdad6",
    "on-surface-variant": "#d0c5af",
    "tertiary": "#efcb5c",
    "primary-fixed-dim": "#e9c349",
    "tertiary-container": "#d2af44",
    "background": "#101222",
    "on-primary-fixed": "#241a00",
    "on-tertiary-fixed-variant": "#574500",
    "inverse-primary": "#735c00",
    "primary": "#f2ca50",
    "on-secondary-fixed-variant": "#553489",
    "on-secondary-container": "#c7a5ff",
    "secondary-container": "#553489",
    "surface-tint": "#e9c349",
    "on-secondary": "#3d1b71",
    "inverse-on-surface": "#2d2f40",
    "on-error": "#690005",
    "primary-container": "#d4af37",
    "on-tertiary-container": "#554300",
    "on-surface": "#e0e1f7",
    "on-secondary-fixed": "#270058",
    "outline-variant": "#4d4635",
    "error": "#ffb4ab",
    "tertiary-fixed-dim": "#e7c355",
    "surface": "#101222",
    "error-container": "#93000a",
    "on-tertiary-fixed": "#241a00",
    "surface-container": "#1c1f2e",
    "surface-container-high": "#272939",
    "on-background": "#e0e1f7",
    "surface-container-low": "#181a2a",
    "on-tertiary": "#3d2f00",
    "surface-container-lowest": "#0b0d1c",
    "primary-fixed": "#ffe088",
    "tertiary-fixed": "#ffe089",
    "on-primary-container": "#554300",
    "outline": "#99907c",
    "surface-variant": "#323445",
    "on-primary": "#3c2f00",
    "secondary-fixed-dim": "#d5bbff",
    "surface-bright": "#363849",
    "surface-dim": "#101222"
  },
  "borderRadius": {
    "DEFAULT": "0.25rem",
    "lg": "0.5rem",
    "xl": "0.75rem",
    "full": "9999px"
  },
  "spacing": {
    "space-xs": "0.25rem",
    "gutter": "1.5rem",
    "margin": "1.5rem",
    "space-md": "1rem",
    "space-sm": "0.5rem",
    "space-lg": "1.5rem",
    "space-xl": "2.5rem"
  },
  "fontFamily": {
    "display-lg-mobile": [
      "var(--font-display)",
      "serif"
    ],
    "display-lg": [
      "var(--font-display)",
      "serif"
    ],
    "headline-md": [
      "var(--font-display)",
      "serif"
    ],
    "label-lg": [
      "var(--font-body)",
      "sans-serif"
    ],
    "label-sm": [
      "var(--font-body)",
      "sans-serif"
    ],
    "body-lg": [
      "var(--font-body)",
      "sans-serif"
    ],
    "headline-lg": [
      "var(--font-display)",
      "serif"
    ],
    "body-md": [
      "var(--font-body)",
      "sans-serif"
    ],
    "headline-sm": [
      "var(--font-display)",
      "serif"
    ],
    "title-md": [
      "var(--font-body)",
      "sans-serif"
    ],
    "headline-lg-mobile": [
      "var(--font-display)",
      "serif"
    ],
    "body-sm": [
      "var(--font-body)",
      "sans-serif"
    ]
  },
  "fontSize": {
    "display-lg-mobile": [
      "36px",
      {
        "lineHeight": "44px",
        "letterSpacing": "-0.02em",
        "fontWeight": "600"
      }
    ],
    "display-lg": [
      "56px",
      {
        "lineHeight": "64px",
        "letterSpacing": "-0.02em",
        "fontWeight": "600"
      }
    ],
    "headline-md": [
      "28px",
      {
        "lineHeight": "36px",
        "letterSpacing": "-0.01em",
        "fontWeight": "500"
      }
    ],
    "label-lg": [
      "14px",
      {
        "lineHeight": "20px",
        "letterSpacing": "0.04em",
        "fontWeight": "600"
      }
    ],
    "label-sm": [
      "11px",
      {
        "lineHeight": "16px",
        "letterSpacing": "0.08em",
        "fontWeight": "600"
      }
    ],
    "body-lg": [
      "17px",
      {
        "lineHeight": "28px",
        "letterSpacing": "0em",
        "fontWeight": "400"
      }
    ],
    "headline-lg": [
      "40px",
      {
        "lineHeight": "48px",
        "letterSpacing": "-0.015em",
        "fontWeight": "500"
      }
    ],
    "body-md": [
      "15px",
      {
        "lineHeight": "24px",
        "letterSpacing": "0em",
        "fontWeight": "400"
      }
    ],
    "headline-sm": [
      "22px",
      {
        "lineHeight": "30px",
        "letterSpacing": "0em",
        "fontWeight": "500"
      }
    ],
    "title-md": [
      "18px",
      {
        "lineHeight": "26px",
        "letterSpacing": "0em",
        "fontWeight": "600"
      }
    ],
    "headline-lg-mobile": [
      "28px",
      {
        "lineHeight": "36px",
        "letterSpacing": "-0.01em",
        "fontWeight": "500"
      }
    ],
    "body-sm": [
      "13px",
      {
        "lineHeight": "20px",
        "letterSpacing": "0.01em",
        "fontWeight": "400"
      }
    ]
  }
} },
  plugins: [],
};
export default config;
