import { describe, expect, it } from "vitest";
import { hex } from "./coords";
import { hexToWorld, worldToHex } from "./layout";
import {
  axialRound,
  hexDistance,
  hexNeighborOnEdge,
  hexNeighbors,
  hexesInRadius,
  offsetToAxial,
} from "./math";

describe("hex math", () => {
  it("returns six neighbors", () => {
    const origin = hex(0, 0);
    const neighbors = hexNeighbors(origin);
    expect(neighbors).toHaveLength(6);
    for (const n of neighbors) {
      expect(hexDistance(origin, n)).toBe(1);
    }
  });

  it("computes cube distance on axial coords", () => {
    expect(hexDistance(hex(0, 0), hex(0, 0))).toBe(0);
    expect(hexDistance(hex(2, -1), hex(-1, 2))).toBe(3);
    expect(hexDistance(hex(0, 0), hex(4, -2))).toBe(4);
  });

  it("lists every hex in a radius", () => {
    expect(hexesInRadius(hex(0, 0), 0)).toHaveLength(1);
    expect(hexesInRadius(hex(3, -1), 2)).toHaveLength(1 + 6 + 12);
  });

  it("rounds fractional axial coordinates", () => {
    expect(axialRound(0.2, -0.1)).toEqual(hex(0, 0));
    expect(axialRound(0.9, -0.1)).toEqual(hex(1, 0));
  });

  it("converts even-r offset to axial and back for a rectangle", () => {
    const a = offsetToAxial(5, 8);
    expect(a).toEqual(hex(5 - 4, 8));
  });

  it("round-trips world positions through hex layout", () => {
    const size = 1.25;
    const original = hex(7, -3);
    const { x, z } = hexToWorld(original, size);
    expect(worldToHex(x, z, size)).toEqual(original);
  });

  it("orders edge neighbors to match pointy-top wall faces", () => {
    const origin = hex(0, 0);
    const o = hexToWorld(origin, 1);
    const neighborSet = new Set(hexNeighbors(origin).map((n) => `${n.q},${n.r}`));
    const edgeSet = new Set(
      Array.from({ length: 6 }, (_, i) => hexNeighborOnEdge(origin, i)).map(
        (n) => `${n.q},${n.r}`,
      ),
    );
    expect(edgeSet).toEqual(neighborSet);

    for (let i = 0; i < 6; i++) {
      const n = hexNeighborOnEdge(origin, i);
      const w = hexToWorld(n, 1);
      const angle = Math.atan2(w.z - o.z, w.x - o.x);
      const expected = (Math.PI / 180) * (60 * i);
      let diff = angle - expected;
      while (diff > Math.PI) {
        diff -= Math.PI * 2;
      }
      while (diff < -Math.PI) {
        diff += Math.PI * 2;
      }
      expect(Math.abs(diff)).toBeLessThan(0.05);
    }
  });
});
