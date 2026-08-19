import type { HexCoord } from "../hex/coords";
import type { TerrainType } from "../terrain/types";

export type Elevation = 0 | 1 | 2 | 3 | 4;

export interface HexCell {
  coord: HexCoord;
  terrain: TerrainType;
  elevation: Elevation;
}
