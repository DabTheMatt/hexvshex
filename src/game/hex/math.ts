import { hex, type HexCoord } from "./coords";

const AXIAL_DIRECTIONS: readonly HexCoord[] = [
  hex(1, 0),
  hex(1, -1),
  hex(0, -1),
  hex(-1, 0),
  hex(-1, 1),
  hex(0, 1),
];

/**
 * Neighbors in the same order as pointy-top edges.
 * Corner i is at 60°·i − 30 in XZ (x = cos, z = sin); edge i faces 60°·i.
 */
const POINTY_EDGE_NEIGHBORS: readonly HexCoord[] = [
  hex(1, 0),
  hex(0, 1),
  hex(-1, 1),
  hex(-1, 0),
  hex(0, -1),
  hex(1, -1),
];

export function hexNeighbors(coord: HexCoord): HexCoord[] {
  return AXIAL_DIRECTIONS.map((dir) => hex(coord.q + dir.q, coord.r + dir.r));
}

export function hexNeighborOnEdge(coord: HexCoord, edge: number): HexCoord {
  const dir = POINTY_EDGE_NEIGHBORS[((edge % 6) + 6) % 6];
  if (!dir) {
    throw new Error(`Invalid hex edge: ${edge}`);
  }
  return hex(coord.q + dir.q, coord.r + dir.r);
}

export function hexDistance(a: HexCoord, b: HexCoord): number {
  return (
    (Math.abs(a.q - b.q) +
      Math.abs(a.q + a.r - b.q - b.r) +
      Math.abs(a.r - b.r)) /
    2
  );
}

export function hexesInRadius(center: HexCoord, radius: number): HexCoord[] {
  const results: HexCoord[] = [];
  for (let q = -radius; q <= radius; q++) {
    const r1 = Math.max(-radius, -q - radius);
    const r2 = Math.min(radius, -q + radius);
    for (let r = r1; r <= r2; r++) {
      results.push(hex(center.q + q, center.r + r));
    }
  }
  return results;
}

interface CubeCoord {
  q: number;
  r: number;
  s: number;
}

function cubeRound(cube: CubeCoord): CubeCoord {
  let q = Math.round(cube.q);
  let r = Math.round(cube.r);
  let s = Math.round(cube.s);

  const dq = Math.abs(q - cube.q);
  const dr = Math.abs(r - cube.r);
  const ds = Math.abs(s - cube.s);

  if (dq > dr && dq > ds) {
    q = -r - s;
  } else if (dr > ds) {
    r = -q - s;
  } else {
    s = -q - r;
  }

  return { q, r, s };
}

export function axialRound(q: number, r: number): HexCoord {
  const rounded = cubeRound({ q, r, s: -q - r });
  return hex(rounded.q, rounded.r);
}

/** even-r offset (col, row) → axial, for a rectangular battlefield. */
export function offsetToAxial(col: number, row: number): HexCoord {
  return hex(col - (row >> 1), row);
}

export function axialToOffset(coord: HexCoord): { col: number; row: number } {
  return { col: coord.q + (coord.r >> 1), row: coord.r };
}
