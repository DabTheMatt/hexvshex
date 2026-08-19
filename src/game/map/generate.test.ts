import { describe, expect, it } from "vitest";
import { hexDistance } from "../hex/math";
import { generateBattleMap } from "./generate";

describe("map generation", () => {
  it("builds a 40×40 rectangular hex map", () => {
    const map = generateBattleMap(1);
    expect(map.cells.size).toBe(40 * 40);
  });

  it("includes a connected watercourse and at least one ford", () => {
    const map = generateBattleMap(1);
    const water = [...map.cells.values()].filter((c) => c.terrain === "WATER");
    const fords = [...map.cells.values()].filter((c) => c.terrain === "FORD");
    expect(water.length).toBeGreaterThan(20);
    expect(fords.length).toBeGreaterThan(0);

    const wet = [...map.cells.values()].filter(
      (c) => c.terrain === "WATER" || c.terrain === "FORD",
    );
    const connected = wet.every((cell) =>
      wet.some(
        (other) =>
          (other.coord.q !== cell.coord.q || other.coord.r !== cell.coord.r) &&
          hexDistance(cell.coord, other.coord) === 1,
      ),
    );
    expect(connected).toBe(true);
  });

  it("keeps elevation in the discrete 0–4 range", () => {
    const map = generateBattleMap(99);
    for (const cell of map.cells.values()) {
      expect(cell.elevation).toBeGreaterThanOrEqual(0);
      expect(cell.elevation).toBeLessThanOrEqual(4);
    }
  });
});
