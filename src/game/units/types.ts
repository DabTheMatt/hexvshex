import type { HexCoord } from "../hex/coords";

export type UnitType =
  | "FOOT_KNIGHTS"
  | "MOUNTED_KNIGHTS"
  | "SPEARMEN"
  | "ARCHERS"
  | "GENERAL";

export type ArmyId = 0 | 1;

export interface Unit {
  id: string;
  type: UnitType;
  army: ArmyId;
  position: HexCoord;
  hp: number;
}

export interface UnitDefinition {
  type: UnitType;
  movement: number;
  attack: number;
  defense: number;
  range: number;
  maxHp: number;
}
