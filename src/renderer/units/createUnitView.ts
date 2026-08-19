import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  TorusGeometry,
} from "three";
import { HEX_SIZE } from "../../config";
import { hexToWorld } from "../../game/hex/layout";
import { mapCell, type BattleMap } from "../../game/map/battleMap";
import { surfaceY } from "../../game/map/surface";
import type { RenderMode } from "../../game/state";
import type { ArmyId, Unit, UnitType } from "../../game/units/types";
import { visualTheme } from "../theme";

type Mat = MeshStandardMaterial;

function mat(color: string, roughness = 0.82, metalness = 0.04): Mat {
  return new MeshStandardMaterial({ color, roughness, metalness });
}

const steel = mat(visualTheme.materials.steel, 0.45, 0.18);
const steelDark = mat(visualTheme.materials.steelDark, 0.5, 0.16);
const leather = mat(visualTheme.materials.leather, 0.92, 0.02);
const wood = mat(visualTheme.materials.wood, 0.92, 0.02);
const trousers = mat(visualTheme.materials.woodDark, 0.92, 0.02);
const skin = mat(visualTheme.materials.clothLight, 0.88, 0.0);
const eye = mat(visualTheme.ui.text, 0.9, 0.0);
const icon = mat("#F7F4EE", 0.92, 0.0);
const horseCoats = [
  mat(visualTheme.materials.horseKary, 0.9, 0.02),
  mat(visualTheme.materials.horseGniady, 0.9, 0.02),
  mat(visualTheme.materials.horseKasztan, 0.9, 0.02),
  mat(visualTheme.materials.horseSiwy, 0.9, 0.02),
  mat(visualTheme.materials.horseBulany, 0.9, 0.02),
] as const;

const army = {
  tunic: [mat(visualTheme.players.blue.primary, 0.78, 0.02), mat(visualTheme.players.red.primary, 0.78, 0.02)],
} as const;

function part(geometry: Mesh["geometry"], material: Mat, x: number, y: number, z: number): Mesh {
  const m = new Mesh(geometry, material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function box(w: number, h: number, d: number, material: Mat, x: number, y: number, z: number): Mesh {
  return part(new BoxGeometry(w, h, d), material, x, y, z);
}

/** Block figures face local +Z. Army 0 looks +X (east), army 1 looks −X (west). */
function facingYaw(armyId: ArmyId): number {
  return armyId === 0 ? Math.PI / 2 : -Math.PI / 2;
}

function blockBody(tunic: Mat, showHead: boolean): Group {
  const g = new Group();
  g.add(box(0.08, 0.16, 0.08, trousers, -0.055, 0.08, 0));
  g.add(box(0.08, 0.16, 0.08, trousers, 0.055, 0.08, 0));
  g.add(box(0.22, 0.24, 0.14, tunic, 0, 0.28, 0));
  g.add(box(0.24, 0.045, 0.16, leather, 0, 0.18, 0));
  g.add(box(0.06, 0.18, 0.06, tunic, -0.15, 0.28, 0.01));
  g.add(box(0.06, 0.18, 0.06, tunic, 0.15, 0.28, 0.01));
  if (showHead) {
    g.add(box(0.15, 0.15, 0.15, skin, 0, 0.46, 0.01));
    g.add(box(0.025, 0.025, 0.02, eye, -0.035, 0.48, 0.09));
    g.add(box(0.025, 0.025, 0.02, eye, 0.035, 0.48, 0.09));
  }
  return g;
}

function conicalHelm(group: Group, y: number): void {
  const brim = part(new CylinderGeometry(0.12, 0.12, 0.03, 6), steel, 0, y, 0.01);
  const cone = part(new ConeGeometry(0.11, 0.16, 6), steel, 0, y + 0.09, 0);
  const tip = part(new ConeGeometry(0.025, 0.06, 5), steelDark, 0, y + 0.19, 0);
  group.add(brim, cone, tip);
}

function greatHelm(group: Group): void {
  group.add(box(0.18, 0.22, 0.2, steel, 0, 0.52, 0.02));
  group.add(box(0.16, 0.035, 0.04, steelDark, 0, 0.5, 0.12));
  group.add(box(0.035, 0.1, 0.04, steelDark, 0, 0.44, 0.12));
}

function kiteShield(tunic: Mat, kind: "cross" | "chevron" | "tower", scale = 1): Group {
  const g = new Group();
  g.add(box(0.18, 0.22, 0.045, tunic, 0, 0.02, 0));
  g.add(box(0.14, 0.1, 0.045, tunic, 0, -0.12, 0));
  if (kind === "cross") {
    g.add(box(0.11, 0.03, 0.03, icon, 0, 0.02, 0.028));
    g.add(box(0.03, 0.12, 0.03, icon, 0, 0.02, 0.028));
  } else if (kind === "chevron") {
    const a = box(0.09, 0.03, 0.03, icon, -0.025, 0.03, 0.028);
    const b = box(0.09, 0.03, 0.03, icon, 0.025, 0.03, 0.028);
    a.rotation.z = 0.72;
    b.rotation.z = -0.72;
    g.add(a, b);
  } else {
    g.add(box(0.07, 0.09, 0.03, icon, 0, -0.02, 0.028));
    g.add(box(0.11, 0.035, 0.03, icon, 0, 0.05, 0.028));
    g.add(box(0.03, 0.05, 0.03, icon, -0.04, 0.07, 0.028));
    g.add(box(0.03, 0.05, 0.03, icon, 0.04, 0.07, 0.028));
  }
  g.position.set(-0.18, 0.26, 0.05);
  g.scale.setScalar(scale);
  return g;
}

function shortSword(): Group {
  const g = new Group();
  g.add(box(0.045, 0.28, 0.03, steel, 0.2, 0.32, 0.05));
  g.add(box(0.12, 0.03, 0.04, steelDark, 0.2, 0.18, 0.05));
  g.add(box(0.03, 0.08, 0.03, leather, 0.2, 0.13, 0.05));
  return g;
}

function longSword(): Group {
  const g = new Group();
  g.add(box(0.05, 0.36, 0.032, steel, 0.21, 0.36, 0.05));
  g.add(box(0.13, 0.035, 0.04, steelDark, 0.21, 0.18, 0.05));
  g.add(box(0.032, 0.09, 0.032, leather, 0.21, 0.12, 0.05));
  return g;
}

function spear(): Group {
  const g = new Group();
  g.add(box(0.03, 0.92, 0.03, wood, 0.2, 0.5, 0.05));
  const tip = part(new ConeGeometry(0.04, 0.12, 5), steel, 0.2, 1.02, 0.05);
  g.add(tip);
  return g;
}

function bowAndQuiver(): Group {
  const g = new Group();
  const bow = part(new TorusGeometry(0.15, 0.02, 5, 10, Math.PI * 1.2), wood, 0.18, 0.32, 0.07);
  bow.rotation.y = Math.PI / 2;
  g.add(bow);
  g.add(box(0.06, 0.18, 0.05, leather, -0.02, 0.32, -0.12));
  g.add(box(0.018, 0.08, 0.018, steel, -0.04, 0.44, -0.12));
  g.add(box(0.018, 0.08, 0.018, steel, -0.02, 0.45, -0.12));
  g.add(box(0.018, 0.08, 0.018, steel, 0.0, 0.44, -0.12));
  return g;
}

function hood(tunic: Mat): Group {
  const g = new Group();
  g.add(box(0.18, 0.16, 0.18, tunic, 0, 0.5, 0.0));
  g.add(box(0.16, 0.08, 0.12, tunic, 0, 0.6, -0.02));
  g.add(box(0.12, 0.04, 0.02, eye, 0, 0.5, 0.1));
  return g;
}

function infantry(tunic: Mat): Group {
  const g = blockBody(tunic, true);
  conicalHelm(g, 0.56);
  g.add(kiteShield(tunic, "cross"));
  g.add(shortSword());
  return g;
}

function spearman(tunic: Mat): Group {
  const g = blockBody(tunic, true);
  conicalHelm(g, 0.56);
  g.add(kiteShield(tunic, "chevron"));
  g.add(spear());
  return g;
}

function archer(tunic: Mat): Group {
  const g = blockBody(tunic, false);
  g.add(hood(tunic));
  g.add(bowAndQuiver());
  return g;
}

function knight(tunic: Mat): Group {
  const g = blockBody(tunic, false);
  greatHelm(g);
  g.add(kiteShield(tunic, "cross", 1.12));
  g.add(longSword());
  return g;
}

function cavalry(tunic: Mat, coat: Mat): Group {
  const g = new Group();
  g.add(box(0.16, 0.18, 0.42, coat, 0, 0.22, 0));
  g.add(box(0.1, 0.12, 0.12, coat, 0, 0.32, 0.2));
  g.add(box(0.12, 0.1, 0.16, coat, 0, 0.34, 0.3));
  g.add(box(0.02, 0.02, 0.02, icon, -0.04, 0.36, 0.38));
  g.add(box(0.02, 0.02, 0.02, icon, 0.04, 0.36, 0.38));
  g.add(box(0.04, 0.18, 0.04, coat, -0.06, 0.09, 0.14));
  g.add(box(0.04, 0.18, 0.04, coat, 0.06, 0.09, 0.14));
  g.add(box(0.04, 0.18, 0.04, coat, -0.06, 0.09, -0.14));
  g.add(box(0.04, 0.18, 0.04, coat, 0.06, 0.09, -0.14));
  g.add(box(0.04, 0.06, 0.12, coat, 0, 0.24, -0.26));
  g.add(box(0.2, 0.04, 0.28, tunic, 0, 0.32, 0.02));
  const rider = new Group();
  rider.add(box(0.16, 0.16, 0.12, tunic, 0, 0.44, 0.02));
  rider.add(box(0.12, 0.12, 0.12, skin, 0, 0.58, 0.04));
  rider.add(box(0.02, 0.02, 0.02, eye, -0.03, 0.6, 0.1));
  rider.add(box(0.02, 0.02, 0.02, eye, 0.03, 0.6, 0.1));
  conicalHelm(rider, 0.66);
  g.add(rider);
  g.add(kiteShield(tunic, "tower", 0.85));
  const lance = spear();
  lance.position.set(0.04, 0.08, 0.04);
  g.add(lance);
  return g;
}

function hash01(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  }
  return ((h >>> 0) % 1000) / 1000;
}

function varyTunic(base: Mat, seed: string): Mat {
  const varied = base.clone();
  varied.color.offsetHSL(0, 0, (hash01(seed) - 0.5) * 0.1);
  return varied;
}

function horseFor(seed: string): Mat {
  const index = Math.floor(hash01(seed) * horseCoats.length);
  return horseCoats[index] ?? horseCoats[0];
}

function figureFor(type: UnitType, tunic: Mat, coat: Mat): Group {
  switch (type) {
    case "FOOT_KNIGHTS":
      return infantry(tunic);
    case "MOUNTED_KNIGHTS":
      return cavalry(tunic, coat);
    case "SPEARMEN":
      return spearman(tunic);
    case "ARCHERS":
      return archer(tunic);
    case "GENERAL":
      return knight(tunic);
    default: {
      const neverType: never = type;
      throw new Error(`Unknown unit type: ${neverType}`);
    }
  }
}

const TRIO: { x: number; z: number }[] = [
  { x: 0.28, z: 0.12 },
  { x: -0.28, z: 0.12 },
  { x: 0, z: -0.24 },
];

function rotateOffset(offset: { x: number; z: number }, yaw: number): { x: number; z: number } {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  return {
    x: offset.x * c + offset.z * s,
    z: -offset.x * s + offset.z * c,
  };
}

export function createUnitView(
  parent: Group,
  map: BattleMap,
  units: readonly Unit[],
  mode: RenderMode,
): () => void {
  const root = new Group();
  const offsets = mode === "DETAILED" ? TRIO : [{ x: 0, z: 0 }];

  for (const unit of units) {
    const { x, z } = hexToWorld(unit.position, HEX_SIZE);
    const cell = mapCell(map, unit.position);
    const y = cell ? surfaceY(cell) : 0;
    const yaw = facingYaw(unit.army);
    const scale = unit.type === "MOUNTED_KNIGHTS" ? 0.82 : 0.92;
    const baseTunic = army.tunic[unit.army];

    for (let i = 0; i < offsets.length; i++) {
      const offset = offsets[i];
      if (!offset || !baseTunic) {
        continue;
      }
      const local = rotateOffset(offset, yaw);
      const seed = `${unit.id}:${i}`;
      const figure = figureFor(unit.type, varyTunic(baseTunic, seed), horseFor(`${unit.id}:h${i}`));
      figure.scale.setScalar(scale);
      figure.rotation.y = yaw;
      figure.position.set(x + local.x, y, z + local.z);
      root.add(figure);
    }
  }

  parent.add(root);
  return () => {
    parent.remove(root);
  };
}
