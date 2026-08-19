import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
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

const steel = mat(visualTheme.materials.steel, 0.55, 0.2);
const steelDark = mat(visualTheme.materials.steelDark, 0.5, 0.18);
const leather = mat(visualTheme.materials.leather, 0.9, 0.02);
const wood = mat(visualTheme.materials.wood, 0.9, 0.02);
const trousers = mat(visualTheme.materials.woodDark, 0.9, 0.02);
const skin = mat(visualTheme.materials.clothLight, 0.85, 0.0);
const eye = mat(visualTheme.ui.text, 0.9, 0.0);
const horseCoat = mat(visualTheme.materials.horseBrown, 0.88, 0.02);
const icon = mat("#F7F4EE", 0.9, 0.0);

const army = {
  tunic: [mat(visualTheme.players.blue.primary, 0.8, 0.02), mat(visualTheme.players.red.primary, 0.8, 0.02)],
  light: [mat(visualTheme.players.blue.light, 0.8, 0.02), mat(visualTheme.players.red.light, 0.8, 0.02)],
  dark: [mat(visualTheme.players.blue.dark, 0.8, 0.02), mat(visualTheme.players.red.dark, 0.8, 0.02)],
} as const;

function part(geometry: Mesh["geometry"], material: Mat, x: number, y: number, z: number): Mesh {
  const m = new Mesh(geometry, material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function cyl(
  rTop: number,
  rBot: number,
  h: number,
  material: Mat,
  x: number,
  y: number,
  z: number,
  segs = 10,
): Mesh {
  return part(new CylinderGeometry(rTop, rBot, h, segs), material, x, y, z);
}

function ball(r: number, material: Mat, x: number, y: number, z: number): Mesh {
  return part(new SphereGeometry(r, 12, 10), material, x, y, z);
}

function addEyes(group: Group, y: number, z: number, spread = 0.055): void {
  group.add(ball(0.018, eye, -spread, y, z));
  group.add(ball(0.018, eye, spread, y, z));
}

function kettleHat(group: Group, y: number): void {
  group.add(cyl(0.18, 0.18, 0.03, steel, 0, y, 0.01, 14));
  group.add(cyl(0.125, 0.13, 0.08, steel, 0, y + 0.05, 0, 12));
  group.add(ball(0.12, steel, 0, y + 0.08, 0));
}

function greatHelm(group: Group, id: ArmyId, y: number): void {
  group.add(cyl(0.13, 0.14, 0.22, steel, 0, y + 0.04, 0, 12));
  group.add(part(new BoxGeometry(0.14, 0.035, 0.025), steelDark, 0, y + 0.04, 0.13));
  group.add(part(new BoxGeometry(0.04, 0.08, 0.02), steelDark, 0, y + 0.0, 0.135));
  const plume = part(new ConeGeometry(0.04, 0.22, 8), army.light[id], 0.02, y + 0.24, 0);
  plume.rotation.z = 0.2;
  group.add(plume);
}

function heaterShield(id: ArmyId, iconKind: "tower" | "chevron" | "cross"): Group {
  const g = new Group();
  g.add(part(new BoxGeometry(0.18, 0.24, 0.04), army.tunic[id], 0, 0, 0));
  g.add(cyl(0.09, 0.09, 0.04, army.tunic[id], 0, -0.1, 0, 10));
  if (iconKind === "tower") {
    g.add(part(new BoxGeometry(0.07, 0.1, 0.03), icon, 0, -0.02, 0.025));
    g.add(part(new BoxGeometry(0.1, 0.035, 0.03), icon, 0, 0.05, 0.025));
  } else if (iconKind === "chevron") {
    const a = part(new BoxGeometry(0.09, 0.03, 0.03), icon, -0.02, 0.02, 0.025);
    const b = part(new BoxGeometry(0.09, 0.03, 0.03), icon, 0.02, 0.02, 0.025);
    a.rotation.z = 0.7;
    b.rotation.z = -0.7;
    g.add(a, b);
  } else {
    g.add(part(new BoxGeometry(0.1, 0.03, 0.03), icon, 0, 0.01, 0.025));
    g.add(part(new BoxGeometry(0.03, 0.1, 0.03), icon, 0, 0.01, 0.025));
  }
  g.position.set(-0.2, 0.28, 0.06);
  g.rotation.y = 0.15;
  return g;
}

function chibiBody(id: ArmyId): Group {
  const g = new Group();
  g.add(cyl(0.048, 0.052, 0.15, trousers, -0.055, 0.085, 0.01));
  g.add(cyl(0.048, 0.052, 0.15, trousers, 0.055, 0.085, 0.01));
  g.add(cyl(0.058, 0.062, 0.055, leather, -0.055, 0.02, 0.035, 8));
  g.add(cyl(0.058, 0.062, 0.055, leather, 0.055, 0.02, 0.035, 8));
  g.add(cyl(0.135, 0.155, 0.24, army.tunic[id], 0, 0.27, 0, 12));
  g.add(cyl(0.14, 0.14, 0.035, leather, 0, 0.18, 0.01, 12));
  const leftArm = cyl(0.038, 0.034, 0.18, army.tunic[id], -0.16, 0.28, 0.04, 8);
  leftArm.rotation.z = 0.45;
  const rightArm = cyl(0.038, 0.034, 0.18, army.tunic[id], 0.16, 0.28, 0.04, 8);
  rightArm.rotation.z = -0.35;
  g.add(leftArm, rightArm);
  g.add(cyl(0.032, 0.03, 0.08, skin, -0.22, 0.2, 0.08, 8));
  g.add(cyl(0.032, 0.03, 0.08, skin, 0.22, 0.2, 0.08, 8));
  g.add(ball(0.135, skin, 0, 0.5, 0.02));
  addEyes(g, 0.52, 0.14);
  g.add(ball(0.02, skin, 0, 0.48, 0.14));
  return g;
}

function shortSword(): Group {
  const g = new Group();
  g.add(part(new BoxGeometry(0.05, 0.3, 0.022), steel, 0.24, 0.34, 0.05));
  g.add(part(new BoxGeometry(0.12, 0.025, 0.03), steelDark, 0.24, 0.2, 0.05));
  g.add(cyl(0.02, 0.02, 0.08, leather, 0.24, 0.15, 0.05, 6));
  g.add(ball(0.025, steelDark, 0.24, 0.1, 0.05));
  return g;
}

function broadSword(): Group {
  const g = new Group();
  g.add(part(new BoxGeometry(0.06, 0.38, 0.028), steel, 0.26, 0.38, 0.05));
  g.add(part(new BoxGeometry(0.14, 0.03, 0.035), steelDark, 0.26, 0.2, 0.05));
  g.add(cyl(0.022, 0.022, 0.09, leather, 0.26, 0.14, 0.05, 6));
  return g;
}

function spear(id: ArmyId, long = true): Group {
  const g = new Group();
  const h = long ? 0.95 : 0.75;
  const shaft = part(new CylinderGeometry(0.018, 0.018, h, 6), wood, 0.18, 0.48, 0.04);
  const wrap = part(new CylinderGeometry(0.025, 0.025, 0.1, 6), army.tunic[id], 0.18, 0.48 + h * 0.28, 0.04);
  const tip = part(new ConeGeometry(0.035, 0.12, 6), steel, 0.18, 0.48 + h * 0.5 + 0.04, 0.04);
  g.add(shaft, wrap, tip);
  return g;
}

function bowAndQuiver(): Group {
  const g = new Group();
  const bow = part(new TorusGeometry(0.16, 0.018, 6, 14, Math.PI * 1.25), wood, 0.18, 0.32, 0.06);
  bow.rotation.y = Math.PI / 2;
  g.add(bow);
  const quiver = part(new CylinderGeometry(0.035, 0.04, 0.18, 8), leather, -0.02, 0.34, -0.14);
  quiver.rotation.z = 0.35;
  g.add(quiver);
  g.add(part(new CylinderGeometry(0.008, 0.008, 0.16, 4), wood, -0.04, 0.44, -0.16));
  g.add(part(new CylinderGeometry(0.008, 0.008, 0.15, 4), wood, 0.0, 0.43, -0.15));
  g.add(part(new CylinderGeometry(0.008, 0.008, 0.14, 4), wood, 0.03, 0.42, -0.14));
  return g;
}

function hood(id: ArmyId): Group {
  const g = new Group();
  g.add(cyl(0.14, 0.13, 0.12, army.tunic[id], 0, 0.52, -0.01, 12));
  g.add(part(new SphereGeometry(0.14, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), army.tunic[id], 0, 0.56, -0.01));
  return g;
}

function infantry(id: ArmyId): Group {
  const g = chibiBody(id);
  kettleHat(g, 0.58);
  g.add(heaterShield(id, "tower"));
  g.add(shortSword());
  return g;
}

function spearman(id: ArmyId): Group {
  const g = chibiBody(id);
  kettleHat(g, 0.58);
  g.add(heaterShield(id, "chevron"));
  g.add(spear(id, true));
  return g;
}

function archer(id: ArmyId): Group {
  const g = chibiBody(id);
  g.add(hood(id));
  g.add(bowAndQuiver());
  return g;
}

function knight(id: ArmyId): Group {
  const g = chibiBody(id);
  greatHelm(g, id, 0.56);
  g.add(cyl(0.08, 0.08, 0.06, steel, -0.14, 0.36, 0.02, 8));
  g.add(cyl(0.08, 0.08, 0.06, steel, 0.14, 0.36, 0.02, 8));
  const shield = heaterShield(id, "cross");
  shield.scale.set(1.12, 1.15, 1);
  g.add(shield);
  g.add(broadSword());
  return g;
}

function cavalry(id: ArmyId): Group {
  const g = new Group();
  const torso = cyl(0.12, 0.14, 0.42, horseCoat, 0, 0.22, 0, 10);
  torso.rotation.z = Math.PI / 2;
  g.add(torso);
  g.add(ball(0.1, horseCoat, 0.26, 0.34, 0));
  g.add(cyl(0.06, 0.08, 0.14, horseCoat, 0.2, 0.3, 0, 8));
  g.add(cyl(0.03, 0.035, 0.18, horseCoat, 0.12, 0.1, 0.07, 6));
  g.add(cyl(0.03, 0.035, 0.18, horseCoat, 0.12, 0.1, -0.07, 6));
  g.add(cyl(0.03, 0.035, 0.18, horseCoat, -0.14, 0.1, 0.07, 6));
  g.add(cyl(0.03, 0.035, 0.18, horseCoat, -0.14, 0.1, -0.07, 6));
  const tail = cyl(0.018, 0.03, 0.16, horseCoat, -0.24, 0.2, 0, 6);
  tail.rotation.z = 0.55;
  g.add(tail);
  const caparison = part(new BoxGeometry(0.32, 0.06, 0.2), army.tunic[id], 0, 0.3, 0);
  g.add(caparison);
  g.add(part(new BoxGeometry(0.05, 0.05, 0.02), icon, 0.04, 0.335, 0.1));
  const rider = new Group();
  rider.add(cyl(0.1, 0.12, 0.16, army.tunic[id], -0.02, 0.4, 0, 10));
  rider.add(ball(0.1, skin, -0.02, 0.54, 0.02));
  addEyes(rider, 0.55, 0.1, 0.045);
  kettleHat(rider, 0.62);
  rider.position.y = 0.02;
  g.add(rider);
  const lance = spear(id, true);
  lance.position.set(0.02, 0.12, 0);
  g.add(lance);
  return g;
}

function figureFor(type: UnitType, id: ArmyId): Group {
  switch (type) {
    case "FOOT_KNIGHTS":
      return infantry(id);
    case "MOUNTED_KNIGHTS":
      return cavalry(id);
    case "SPEARMEN":
      return spearman(id);
    case "ARCHERS":
      return archer(id);
    case "GENERAL":
      return knight(id);
    default: {
      const neverType: never = type;
      throw new Error(`Unknown unit type: ${neverType}`);
    }
  }
}

const TRIO: { x: number; z: number }[] = [
  { x: 0.28, z: 0.16 },
  { x: -0.28, z: 0.16 },
  { x: 0, z: -0.26 },
];

export function createUnitView(
  parent: Group,
  map: BattleMap,
  units: readonly Unit[],
  _mode: RenderMode,
): () => void {
  const root = new Group();

  for (const unit of units) {
    const { x, z } = hexToWorld(unit.position, HEX_SIZE);
    const cell = mapCell(map, unit.position);
    const y = cell ? surfaceY(cell) : 0;
    const facing = unit.army === 0 ? Math.PI / 2 : -Math.PI / 2;
    const offsets = TRIO;
    const scale = unit.type === "MOUNTED_KNIGHTS" ? 0.85 : 0.9;

    for (const offset of offsets) {
      const figure = figureFor(unit.type, unit.army);
      figure.scale.setScalar(scale);
      figure.rotation.y = facing;
      figure.position.set(x + offset.x, y, z + offset.z);
      root.add(figure);
    }
  }

  parent.add(root);
  return () => {
    parent.remove(root);
  };
}
