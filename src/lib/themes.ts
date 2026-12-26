export interface ThemeVars {
  bg: string;
  bg2: string;
  card: string;
  ink: string;
  muted: string;
  accent: string;
  accent2: string;
  line: string;
  gold: string;
}

export interface Theme {
  id: string;
  label: string;
  vars: ThemeVars;
}

export const themes: Record<string, Theme> = {
  "classic-gold": {
    id: "classic-gold",
    label: "Classic Gold",
    vars: {
      bg: "#faf5e9",
      bg2: "#f1e6cf",
      card: "#fffdf6",
      ink: "#3d3125",
      muted: "#8a7a5c",
      accent: "#a8842c",
      accent2: "#c9a24b",
      line: "#d9c9a3",
      gold: "#b8912f",
    },
  },
  "floral-pastel": {
    id: "floral-pastel",
    label: "Floral Pastel",
    vars: {
      bg: "#fdf1f3",
      bg2: "#f7e3ea",
      card: "#fffafc",
      ink: "#4c3a44",
      muted: "#9a7f8d",
      accent: "#c07a92",
      accent2: "#e3a9bc",
      line: "#eccfd9",
      gold: "#c07a92",
    },
  },
  "minimal-dark": {
    id: "minimal-dark",
    label: "Minimal Dark",
    vars: {
      bg: "#0e0e11",
      bg2: "#17171c",
      card: "#15151a",
      ink: "#ece7dc",
      muted: "#9a9484",
      accent: "#d8c49a",
      accent2: "#a8926a",
      line: "#2c2c33",
      gold: "#d8c49a",
    },
  },
};

export const themeList = Object.values(themes);

export function getTheme(id: string): Theme {
  return themes[id] ?? themes["classic-gold"];
}
