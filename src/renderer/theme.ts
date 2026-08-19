export const visualTheme = {
  terrain: {
    field: "#B8C99A",
    fieldLight: "#CAD6A5",
    forest: "#789B78",
    forestDark: "#607F68",
    swamp: "#9A9B76",
    water: "#79AFC1",
    ford: "#B6B58D",
    earth: "#B69B7D",
    rock: "#9D9A91",
  },
  world: {
    sky: "#4E6876",
  },
  players: {
    blue: {
      primary: "#3978C5",
      light: "#67A6E8",
      dark: "#28578E",
      heraldry: "#E5EEF5",
    },
    red: {
      primary: "#D85C5C",
      light: "#EC8580",
      dark: "#963F48",
      heraldry: "#F5E8DD",
    },
  },
  materials: {
    steel: "#B7BCC0",
    steelDark: "#777F84",
    wood: "#9A7455",
    woodDark: "#745742",
    leather: "#8A654F",
    clothLight: "#DDD5C5",
    clothDark: "#686762",
    horseKary: "#3A322E",
    horseGniady: "#6E3F24",
    horseKasztan: "#8A4E2E",
    horseSiwy: "#B5AFA8",
    horseBulany: "#C6B07A",
  },
  interaction: {
    selected: "#F2C96D",
    hover: "#F6DFA0",
    movement: "#79B9B2",
    disabled: "#8E9694",
  },
  ui: {
    background: "#F3F0E8",
    text: "#30383A",
    textSecondary: "#626B6B",
    border: "#D6D2C8",
  },
} as const;

export type VisualTheme = typeof visualTheme;

export function playerTheme(army: 0 | 1) {
  return army === 0 ? visualTheme.players.blue : visualTheme.players.red;
}

export function applyCssTheme(root: HTMLElement = document.documentElement): void {
  const { ui, world } = visualTheme;
  root.style.setProperty("--ui-bg", ui.background);
  root.style.setProperty("--ui-text", ui.text);
  root.style.setProperty("--ui-text-secondary", ui.textSecondary);
  root.style.setProperty("--ui-border", ui.border);
  root.style.setProperty("--world-sky", world.sky);
}
