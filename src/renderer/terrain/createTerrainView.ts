import {
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  InstancedMesh,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  ConeGeometry,
  PlaneGeometry,
  type Group,
} from "three";
import { ELEVATION_STEP, HEX_SIZE } from "../../config";
import { hexToWorld } from "../../game/hex/layout";
import { hexNeighborOnEdge } from "../../game/hex/math";
import { mapCell, type BattleMap } from "../../game/map/battleMap";
import { surfaceY } from "../../game/map/surface";
import type { HexCell } from "../../game/map/types";
import type { RenderMode } from "../../game/state";
import { visualTheme } from "../theme";

function hexCorner(centerX: number, centerZ: number, size: number, i: number): { x: number; z: number } {
  const angle = (Math.PI / 180) * (60 * i - 30);
  return {
    x: centerX + size * Math.cos(angle),
    z: centerZ + size * Math.sin(angle),
  };
}

function hash01(q: number, r: number): number {
  const n = Math.sin(q * 12.9898 + r * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

function terrainTopColor(cell: HexCell): Color {
  const t = visualTheme.terrain;
  const u = hash01(cell.coord.q, cell.coord.r);
  const color = new Color();
  switch (cell.terrain) {
    case "FIELD":
      color.set(t.field).lerp(new Color(t.fieldLight), u * 0.45);
      break;
    case "FOREST":
      color.set(t.forest).lerp(new Color(t.forestDark), u * 0.4);
      break;
    case "SWAMP":
      color.set(t.swamp);
      break;
    case "WATER":
      color.set(t.water).lerp(new Color(t.ford), u * 0.08);
      return color;
    case "FORD":
      color.set(t.ford);
      break;
  }
  color.offsetHSL(0, 0, (u - 0.5) * 0.08);
  color.offsetHSL(0, 0, (cell.elevation / 4 - 0.2) * 0.025);
  return color;
}

function shadeWall(base: Color, edge: number): Color {
  const angle = (Math.PI / 180) * (60 * edge);
  const wrap = Math.cos(angle) * 0.28 + Math.sin(angle) * 0.16;
  return base.clone().offsetHSL(0, 0, wrap * 0.06);
}

function rimFromTop(cell: HexCell, top: Color): Color {
  if (cell.terrain === "WATER") {
    return top.clone().offsetHSL(0, 0.02, -0.03);
  }
  if (cell.terrain === "FORD") {
    return top.clone().offsetHSL(0, 0, -0.02);
  }
  return top.clone().lerp(new Color(visualTheme.terrain.earth), 0.22).offsetHSL(0, 0, -0.03);
}

function wallColor(cell: HexCell, edge: number, drop: number): Color {
  if (cell.terrain === "WATER") {
    return shadeWall(new Color(visualTheme.terrain.water), edge);
  }
  if (cell.terrain === "FORD") {
    return shadeWall(new Color(visualTheme.terrain.ford), edge);
  }
  const earth = new Color(visualTheme.terrain.earth);
  const rock = new Color(visualTheme.terrain.rock);
  return shadeWall(drop > ELEVATION_STEP * 1.5 ? rock : earth, edge);
}

function pushTri(
  positions: number[],
  colors: number[],
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  cx: number,
  cy: number,
  cz: number,
  color: Color,
): void {
  positions.push(ax, ay, az, bx, by, bz, cx, cy, cz);
  for (let i = 0; i < 3; i++) {
    colors.push(color.r, color.g, color.b);
  }
}

function geometryFrom(positions: number[], colors: number[]): BufferGeometry {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute("color", new BufferAttribute(new Float32Array(colors), 3));
  geometry.computeVertexNormals();
  return geometry;
}

function buildTerrainGeometry(map: BattleMap): { tops: BufferGeometry; walls: BufferGeometry } {
  const topPos: number[] = [];
  const topCol: number[] = [];
  const wallPos: number[] = [];
  const wallCol: number[] = [];
  const rimDrop = 0.006;
  const mapSkirt = 0.016;

  for (const cell of map.cells.values()) {
    const { x, z } = hexToWorld(cell.coord, HEX_SIZE);
    const topY = surfaceY(cell);
    const rimY = topY - rimDrop;
    const wet = cell.terrain === "WATER" || cell.terrain === "FORD";
    const innerSize = HEX_SIZE * (wet ? 0.99 : 0.94);
    const outerSize = HEX_SIZE * (wet ? 1.005 : 1.03);
    const top = terrainTopColor(cell);
    const rim = rimFromTop(cell, top);
    const inner = Array.from({ length: 6 }, (_, i) => hexCorner(x, z, innerSize, i));
    const outer = Array.from({ length: 6 }, (_, i) => hexCorner(x, z, outerSize, i));

    for (let i = 0; i < 6; i++) {
      const ia = inner[i];
      const ib = inner[(i + 1) % 6];
      const oa = outer[i];
      const ob = outer[(i + 1) % 6];
      if (!ia || !ib || !oa || !ob) {
        continue;
      }

      // Winding (center, ib, ia) so tops face +Y with pointy-top XZ corners.
      pushTri(topPos, topCol, x, topY, z, ib.x, topY, ib.z, ia.x, topY, ia.z, top);
      pushTri(topPos, topCol, ia.x, topY, ia.z, ib.x, topY, ib.z, ob.x, rimY, ob.z, rim);
      pushTri(topPos, topCol, ia.x, topY, ia.z, ob.x, rimY, ob.z, oa.x, rimY, oa.z, rim);

      const neighbor = mapCell(map, hexNeighborOnEdge(cell.coord, i));
      const neighborTop = neighbor ? surfaceY(neighbor) : rimY - mapSkirt;
      const drop = rimY - neighborTop;
      if (drop < 0.015) {
        continue;
      }
      const wetNeighbor =
        neighbor !== undefined &&
        (neighbor.terrain === "WATER" || neighbor.terrain === "FORD") &&
        cell.terrain !== "WATER" &&
        cell.terrain !== "FORD";
      const wa = wetNeighbor ? ia : oa;
      const wb = wetNeighbor ? ib : ob;
      const bottomY = neighbor ? neighborTop : rimY - mapSkirt;
      const wall = wetNeighbor
        ? shadeWall(new Color(visualTheme.terrain.water).lerp(new Color(visualTheme.terrain.earth), 0.28), i)
        : wallColor(cell, i, drop);
      pushTri(wallPos, wallCol, wa.x, rimY, wa.z, wb.x, rimY, wb.z, wa.x, bottomY, wa.z, wall);
      pushTri(wallPos, wallCol, wb.x, rimY, wb.z, wb.x, bottomY, wb.z, wa.x, bottomY, wa.z, wall);
    }
  }

  return { tops: geometryFrom(topPos, topCol), walls: geometryFrom(wallPos, wallCol) };
}

function treeSeed(cell: HexCell, index: number): number {
  return Math.abs(Math.sin(cell.coord.q * 12.9898 + cell.coord.r * 78.233 + index * 3.1) * 43758.5453) % 1;
}

function addTrees(
  parent: Group,
  map: BattleMap,
  mode: RenderMode,
): InstancedMesh[] {
  const forestCells = [...map.cells.values()].filter((c) => c.terrain === "FOREST");
  const perHex = mode === "DETAILED" ? 3 : 1;
  const count = forestCells.length * perHex;
  const dummy = new Object3D();

  const trunks = new InstancedMesh(
    new CylinderGeometry(0.045, 0.06, 0.2, 5),
    matte(visualTheme.materials.woodDark),
    count,
  );
  const low = new InstancedMesh(new ConeGeometry(0.2, 0.22, 6), matte(visualTheme.terrain.forestDark), count);
  const mid = new InstancedMesh(new ConeGeometry(0.16, 0.2, 6), matte(visualTheme.terrain.forest), count);
  const top = new InstancedMesh(new ConeGeometry(0.11, 0.18, 6), matte(visualTheme.terrain.forestDark), count);
  for (const mesh of [trunks, low, mid, top]) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
  }

  let i = 0;
  for (const cell of forestCells) {
    const { x, z } = hexToWorld(cell.coord, HEX_SIZE);
    const y = cell.elevation * ELEVATION_STEP;
    for (let t = 0; t < perHex; t++) {
      const angle = treeSeed(cell, t) * Math.PI * 2;
      const radius = (0.12 + treeSeed(cell, t + 9) * 0.32) * (perHex === 1 ? 0.35 : 1);
      const tx = x + Math.cos(angle) * radius;
      const tz = z + Math.sin(angle) * radius;
      const s = 0.85 + treeSeed(cell, t + 2) * 0.4;
      dummy.rotation.set(0, treeSeed(cell, t + 4) * Math.PI, 0);
      dummy.scale.setScalar(s);
      dummy.position.set(tx, y + 0.1, tz);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);
      dummy.position.y = y + 0.28;
      dummy.updateMatrix();
      low.setMatrixAt(i, dummy.matrix);
      dummy.position.y = y + 0.42;
      dummy.updateMatrix();
      mid.setMatrixAt(i, dummy.matrix);
      dummy.position.y = y + 0.54;
      dummy.updateMatrix();
      top.setMatrixAt(i, dummy.matrix);
      i += 1;
    }
  }

  parent.add(trunks, low, mid, top);
  return [trunks, low, mid, top];
}

function matte(color: string): MeshStandardMaterial {
  return new MeshStandardMaterial({ color, roughness: 0.92, metalness: 0.02 });
}

function terrainMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.94,
    metalness: 0.0,
    flatShading: true,
  });
}

function addUnderlay(parent: Group, map: BattleMap): Mesh {
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const cell of map.cells.values()) {
    const { x, z } = hexToWorld(cell.coord, HEX_SIZE);
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minZ = Math.min(minZ, z);
    maxZ = Math.max(maxZ, z);
  }
  const pad = HEX_SIZE * 3;
  const plane = new Mesh(
    new PlaneGeometry(maxX - minX + pad * 2, maxZ - minZ + pad * 2),
    matte(visualTheme.terrain.earth),
  );
  plane.rotation.x = -Math.PI / 2;
  plane.position.set((minX + maxX) / 2, -0.12, (minZ + maxZ) / 2);
  plane.receiveShadow = true;
  parent.add(plane);
  return plane;
}

export interface TerrainView {
  dispose: () => void;
  pickMeshes: Mesh[];
}

export function createTerrainView(parent: Group, map: BattleMap, mode: RenderMode): TerrainView {
  const { tops, walls } = buildTerrainGeometry(map);
  const topMaterial = terrainMaterial();
  const wallMaterial = terrainMaterial();
  const topMesh = new Mesh(tops, topMaterial);
  const wallMesh = new Mesh(walls, wallMaterial);
  topMesh.receiveShadow = true;
  wallMesh.receiveShadow = false;
  parent.add(topMesh, wallMesh);
  const underlay = addUnderlay(parent, map);
  const trees = addTrees(parent, map, mode);

  return {
    pickMeshes: [topMesh, wallMesh],
    dispose() {
      parent.remove(topMesh, wallMesh, underlay);
      tops.dispose();
      walls.dispose();
      underlay.geometry.dispose();
      const underMat = underlay.material;
      if (!Array.isArray(underMat)) {
        underMat.dispose();
      }
      topMaterial.dispose();
      wallMaterial.dispose();
      for (const tree of trees) {
        parent.remove(tree);
        tree.geometry.dispose();
        const mat = tree.material;
        if (Array.isArray(mat)) {
          for (const m of mat) {
            m.dispose();
          }
        } else {
          mat.dispose();
        }
      }
    },
  };
}
