import { MAP_HEIGHT, MAP_WIDTH } from "../../config";
import { hexKey, type HexCoord } from "../hex/coords";
import { hexNeighbors, offsetToAxial } from "../hex/math";
import type { HexCell } from "./types";

export interface BattleMap {
  width: number;
  height: number;
  cells: Map<string, HexCell>;
}

export function createEmptyMap(
  width = MAP_WIDTH,
  height = MAP_HEIGHT,
): BattleMap {
  return { width, height, cells: new Map() };
}

export function mapCell(map: BattleMap, coord: HexCoord): HexCell | undefined {
  return map.cells.get(hexKey(coord));
}

export function forEachCell(map: BattleMap, visit: (cell: HexCell) => void): void {
  for (const cell of map.cells.values()) {
    visit(cell);
  }
}

export function allCoords(map: BattleMap): HexCoord[] {
  const coords: HexCoord[] = [];
  for (let row = 0; row < map.height; row++) {
    for (let col = 0; col < map.width; col++) {
      coords.push(offsetToAxial(col, row));
    }
  }
  return coords;
}

export function mapHas(map: BattleMap, coord: HexCoord): boolean {
  return map.cells.has(hexKey(coord));
}

export function walkableNeighbors(map: BattleMap, coord: HexCoord): HexCell[] {
  return hexNeighbors(coord)
    .map((n) => mapCell(map, n))
    .filter((cell): cell is HexCell => cell !== undefined);
}
