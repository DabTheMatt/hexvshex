import { UNIT_DEFINITIONS } from "../../data/units/definitions";
import { hexKey } from "../hex/coords";
import { hexDistance, hexesInRadius, offsetToAxial } from "../hex/math";
import { mapCell, type BattleMap } from "../map/battleMap";
import type { HexCell } from "../map/types";
import type { ArmyId, Unit, UnitType } from "./types";

interface ClusterSpec {
  army: ArmyId;
  type: UnitType;
  col: number;
  row: number;
  count: number;
}

const CLUSTERS: ClusterSpec[] = [
  { army: 0, type: "FOOT_KNIGHTS", col: 6, row: 8, count: 8 },
  { army: 0, type: "MOUNTED_KNIGHTS", col: 7, row: 16, count: 7 },
  { army: 0, type: "SPEARMEN", col: 6, row: 24, count: 9 },
  { army: 0, type: "ARCHERS", col: 9, row: 32, count: 7 },
  { army: 0, type: "GENERAL", col: 8, row: 20, count: 6 },
  { army: 1, type: "FOOT_KNIGHTS", col: 33, row: 8, count: 8 },
  { army: 1, type: "MOUNTED_KNIGHTS", col: 32, row: 16, count: 7 },
  { army: 1, type: "SPEARMEN", col: 33, row: 24, count: 9 },
  { army: 1, type: "ARCHERS", col: 30, row: 32, count: 7 },
  { army: 1, type: "GENERAL", col: 31, row: 20, count: 6 },
];

function occupied(units: Unit[]): Set<string> {
  return new Set(units.map((unit) => hexKey(unit.position)));
}

function placeCluster(map: BattleMap, units: Unit[], spec: ClusterSpec): void {
  const taken = occupied(units);
  const center = offsetToAxial(spec.col, spec.row);
  const nearby = hexesInRadius(center, 4)
    .map((coord) => mapCell(map, coord))
    .filter((cell): cell is HexCell => {
      if (!cell) {
        return false;
      }
      if (cell.terrain === "WATER") {
        return false;
      }
      return !taken.has(hexKey(cell.coord));
    })
    .sort((a, b) => hexDistance(a.coord, center) - hexDistance(b.coord, center));

  let placed = 0;
  for (const cell of nearby) {
    if (!cell || placed >= spec.count) {
      break;
    }
    units.push({
      id: `${spec.army}-${spec.type}-${placed}`,
      type: spec.type,
      army: spec.army,
      position: cell.coord,
      hp: UNIT_DEFINITIONS[spec.type].maxHp,
    });
    placed += 1;
  }
}

export function placeDemoUnits(map: BattleMap): Unit[] {
  const units: Unit[] = [];
  for (const spec of CLUSTERS) {
    placeCluster(map, units, spec);
  }
  return units;
}
