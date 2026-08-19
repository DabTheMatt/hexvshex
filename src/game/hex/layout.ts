import type { HexCoord } from "./coords";
import { axialRound } from "./math";

const SQRT3 = Math.sqrt(3);

/** Pointy-top axial → world XZ (Y is up in the renderer). */
export function hexToWorld(coord: HexCoord, hexSize: number): { x: number; z: number } {
  return {
    x: hexSize * (SQRT3 * coord.q + (SQRT3 / 2) * coord.r),
    z: hexSize * ((3 / 2) * coord.r),
  };
}

export function worldToHex(x: number, z: number, hexSize: number): HexCoord {
  const q = ((SQRT3 / 3) * x - (1 / 3) * z) / hexSize;
  const r = ((2 / 3) * z) / hexSize;
  return axialRound(q, r);
}
