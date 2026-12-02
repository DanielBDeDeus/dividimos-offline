import { describe, it, expect } from "vitest";
import { resolveTheme, changeProfileTheme } from "./themes";
describe("isolated profile themes", () => {
 const people = [{id:1, tema:"vista_glass"}, {id:2, tema:"msn_bubblegum"}];
 it("uses the selected person's theme, including string IDs", () => {
  expect(resolveTheme(people,"1")).toBe("vista_glass");
  expect(resolveTheme(people,2)).toBe("msn_bubblegum");
 });
 it("changes only the intended person and does not mutate state", () => {
  const next=changeProfileTheme(people,"2","midnight_terminal");
  expect(resolveTheme(next,"2")).toBe("midnight_terminal");
  expect(next[0]).toBe(people[0]);
  expect(people[1].tema).toBe("msn_bubblegum");
 });
 it("has a separate household palette and safe legacy fallback", () => {
  expect(resolveTheme(people,"household")).toBe("household_warm");
  expect(resolveTheme([{id:3,tema:"purple"}],"3")).toBe("cassette_neon");
  expect(changeProfileTheme(people,1,"unknown")).toBe(people);
 });
});
