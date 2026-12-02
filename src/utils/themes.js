export const THEMES = Object.freeze({
  cassette_neon: { label: "Cassette Neon" },
  vista_glass: { label: "Vista Glass" },
  msn_bubblegum: { label: "MSN Bubblegum" },
  midnight_terminal: { label: "Midnight Terminal" },
  household_warm: { label: "Household Warm" },
});
export function resolveTheme(people, active) {
  if (active === "household") return "household_warm";
  const theme = people.find(p => String(p.id) === String(active))?.tema;
  return Object.hasOwn(THEMES, theme) ? theme : "cassette_neon";
}
export function changeProfileTheme(people, id, theme) {
  if (!Object.hasOwn(THEMES, theme)) return people;
  return people.map(p => String(p.id) === String(id) ? {...p, tema: theme} : p);
}
