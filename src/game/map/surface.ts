import { ELEVATION_STEP } from "../../config";
import type { HexCell } from "./types";

export function surfaceY(cell: HexCell): number {
  const waterDrop = 0.04;
  return (
    cell.elevation * ELEVATION_STEP +
    (cell.terrain === "WATER" ? -waterDrop : 0) +
    (cell.terrain === "FORD" ? -waterDrop * 0.4 : 0)
  );
}
