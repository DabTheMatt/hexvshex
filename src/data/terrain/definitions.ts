import type { TerrainType } from "../../game/terrain/types";

export interface TerrainDefinition {
  type: TerrainType;
  moveCost: number;
}

export const TERRAIN_DEFINITIONS: Record<TerrainType, TerrainDefinition> = {
  FIELD: { type: "FIELD", moveCost: 1 },
  FOREST: { type: "FOREST", moveCost: 2 },
  SWAMP: { type: "SWAMP", moveCost: 3 },
  WATER: { type: "WATER", moveCost: Infinity },
  FORD: { type: "FORD", moveCost: 2 },
};
