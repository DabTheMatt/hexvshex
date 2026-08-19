import type { UnitDefinition, UnitType } from "../../game/units/types";

export const UNIT_DEFINITIONS: Record<UnitType, UnitDefinition> = {
  FOOT_KNIGHTS: {
    type: "FOOT_KNIGHTS",
    movement: 3,
    attack: 4,
    defense: 5,
    range: 1,
    maxHp: 10,
  },
  MOUNTED_KNIGHTS: {
    type: "MOUNTED_KNIGHTS",
    movement: 6,
    attack: 5,
    defense: 3,
    range: 1,
    maxHp: 8,
  },
  SPEARMEN: {
    type: "SPEARMEN",
    movement: 3,
    attack: 3,
    defense: 4,
    range: 1,
    maxHp: 9,
  },
  ARCHERS: {
    type: "ARCHERS",
    movement: 4,
    attack: 3,
    defense: 2,
    range: 3,
    maxHp: 6,
  },
  GENERAL: {
    type: "GENERAL",
    movement: 5,
    attack: 5,
    defense: 4,
    range: 1,
    maxHp: 12,
  },
};
