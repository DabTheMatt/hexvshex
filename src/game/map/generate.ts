import { MAP_HEIGHT, MAP_SEED, MAP_WIDTH } from "../../config";
import { hexKey, type HexCoord } from "../hex/coords";
import { hexDistance, hexNeighbors, offsetToAxial } from "../hex/math";
import { createRng, randInt } from "../../utils/rng";
import {
  allCoords,
  createEmptyMap,
  mapCell,
  mapHas,
  type BattleMap,
} from "./battleMap";
import type { Elevation, HexCell } from "./types";

function asElevation(value: number): Elevation {
  const clamped = Math.max(0, Math.min(4, Math.round(value)));
  return clamped as Elevation;
}

function setCell(map: BattleMap, cell: HexCell): void {
  map.cells.set(hexKey(cell.coord), cell);
}

function blobCenters(
  rng: () => number,
  map: BattleMap,
  count: number,
): HexCoord[] {
  const coords = allCoords(map);
  const centers: HexCoord[] = [];
  for (let i = 0; i < count; i++) {
    const chosen = coords[randInt(rng, 0, coords.length - 1)];
    if (chosen) {
      centers.push(chosen);
    }
  }
  return centers;
}

function paintBlobs(
  map: BattleMap,
  centers: HexCoord[],
  radius: number,
  paint: (cell: HexCell, falloff: number) => void,
): void {
  for (const cell of map.cells.values()) {
    let best = Infinity;
    for (const center of centers) {
      best = Math.min(best, hexDistance(cell.coord, center));
    }
    if (best <= radius) {
      paint(cell, 1 - best / (radius + 1));
    }
  }
}

function buildRiver(map: BattleMap, rng: () => number): HexCoord[] {
  const startCol = randInt(rng, 8, map.width - 9);
  const endCol = randInt(rng, 8, map.width - 9);
  let current = offsetToAxial(startCol, 0);
  const end = offsetToAxial(endCol, map.height - 1);
  const path: HexCoord[] = [current];
  const seen = new Set<string>([hexKey(current)]);

  for (let step = 0; step < map.width * map.height; step++) {
    if (current.r >= map.height - 1 || hexDistance(current, end) === 0) {
      break;
    }

    const options = hexNeighbors(current).filter((n) => mapHas(map, n) && !seen.has(hexKey(n)));
    if (options.length === 0) {
      break;
    }

    options.sort((a, b) => {
      const da = hexDistance(a, end) + (a.r < current.r ? 4 : 0);
      const db = hexDistance(b, end) + (b.r < current.r ? 4 : 0);
      return da - db;
    });

    const roll = rng();
    const pickIndex = roll < 0.62 ? 0 : roll < 0.88 ? Math.min(1, options.length - 1) : Math.min(2, options.length - 1);
    const next = options[pickIndex] ?? options[0];
    if (!next) {
      break;
    }
    current = next;
    path.push(current);
    seen.add(hexKey(current));
  }

  return path;
}

export function generateBattleMap(seed = MAP_SEED): BattleMap {
  const rng = createRng(seed);
  const map = createEmptyMap(MAP_WIDTH, MAP_HEIGHT);

  for (const coord of allCoords(map)) {
    setCell(map, { coord, terrain: "FIELD", elevation: 0 });
  }

  const hills = blobCenters(rng, map, 7);
  paintBlobs(map, hills, 5, (cell, falloff) => {
    cell.elevation = asElevation(cell.elevation + falloff * 4);
  });

  const ridges = blobCenters(rng, map, 4);
  paintBlobs(map, ridges, 3, (cell, falloff) => {
    if (falloff > 0.45) {
      cell.elevation = asElevation(Math.max(cell.elevation, 2 + falloff * 2));
    }
  });

  const forests = blobCenters(rng, map, 9);
  paintBlobs(map, forests, 3, (cell, falloff) => {
    if (cell.terrain === "FIELD" && falloff > 0.2) {
      cell.terrain = "FOREST";
    }
  });

  const swamps = blobCenters(rng, map, 4);
  paintBlobs(map, swamps, 3, (cell, falloff) => {
    if (cell.terrain === "WATER" || cell.terrain === "FORD") {
      return;
    }
    if (falloff > 0.25) {
      cell.terrain = "SWAMP";
      cell.elevation = asElevation(Math.min(cell.elevation, 1));
    }
  });

  const river = buildRiver(map, rng);
  for (const coord of river) {
    const cell = mapCell(map, coord);
    if (!cell) {
      continue;
    }
    cell.terrain = "WATER";
    cell.elevation = 0;
    for (const n of hexNeighbors(coord)) {
      const neighbor = mapCell(map, n);
      if (neighbor && neighbor.terrain !== "WATER" && rng() < 0.22) {
        neighbor.terrain = "WATER";
        neighbor.elevation = 0;
      }
    }
  }

  const fordCandidates = river.filter((coord) => {
    const row = coord.r;
    return row > map.height * 0.25 && row < map.height * 0.75;
  });
  const fordCount = Math.min(2, fordCandidates.length);
  for (let i = 0; i < fordCount; i++) {
    const index = Math.floor(((i + 1) * fordCandidates.length) / (fordCount + 1));
    const coord = fordCandidates[index];
    if (!coord) {
      continue;
    }
    const cell = mapCell(map, coord);
    if (cell) {
      cell.terrain = "FORD";
      cell.elevation = 0;
    }
    for (const n of hexNeighbors(coord)) {
      const neighbor = mapCell(map, n);
      if (neighbor && neighbor.terrain === "WATER" && rng() < 0.5) {
        neighbor.terrain = "FORD";
        neighbor.elevation = 0;
      }
    }
  }

  return map;
}

export function mapCenter(map: BattleMap): HexCoord {
  return offsetToAxial(Math.floor(map.width / 2), Math.floor(map.height / 2));
}
