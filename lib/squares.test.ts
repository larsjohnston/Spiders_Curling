import { describe, expect, it } from "vitest";
import { seasonYear } from "./season";
import { squareName, squareNumber } from "./squares";

describe("squares", () => {
  it("reads the square number and year from a season name", () => {
    expect(squareNumber("2026/27 2nd Square")).toBe(2);
    expect(squareNumber("2026/27 1st Square")).toBe(1);
    expect(squareNumber("Winter league")).toBeNull();
    expect(seasonYear("2026/27 2nd Square")).toBe("2026/27");
  });

  it("builds the name of another square in the same year", () => {
    expect(squareName("2026/27 2nd Square", 3)).toBe("2026/27 3rd Square");
    expect(squareName("2026/27 2nd Square", 1)).toBe("2026/27 1st Square");
  });
});
