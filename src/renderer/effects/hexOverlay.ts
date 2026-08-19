import {
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  Shape,
  ShapeGeometry,
  type Group,
} from "three";
import { HEX_SIZE } from "../../config";
import type { HexCoord } from "../../game/hex/coords";
import { hexToWorld } from "../../game/hex/layout";
import { visualTheme } from "../theme";

function hexRingGeometry(inner: number, outer: number): ShapeGeometry {
  const outerShape = new Shape();
  const innerShape = new Shape();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i - 30);
    const ox = outer * Math.cos(angle);
    const oz = outer * Math.sin(angle);
    if (i === 0) {
      outerShape.moveTo(ox, -oz);
      innerShape.moveTo(inner * Math.cos(angle), -inner * Math.sin(angle));
    } else {
      outerShape.lineTo(ox, -oz);
      innerShape.lineTo(inner * Math.cos(angle), -inner * Math.sin(angle));
    }
  }
  outerShape.closePath();
  innerShape.closePath();
  outerShape.holes.push(innerShape);
  return new ShapeGeometry(outerShape);
}

export interface HexOverlay {
  setHover: (coord: HexCoord | null, worldY: number) => void;
  setSelected: (coord: HexCoord | null, worldY: number) => void;
}

export function createHexOverlay(parent: Group): HexOverlay {
  const hover = new Mesh(
    hexRingGeometry(HEX_SIZE * 0.78, HEX_SIZE * 0.96),
    new MeshBasicMaterial({ color: visualTheme.interaction.hover, side: DoubleSide, transparent: true, opacity: 0.95 }),
  );
  const selected = new Mesh(
    hexRingGeometry(HEX_SIZE * 0.7, HEX_SIZE * 0.98),
    new MeshBasicMaterial({ color: visualTheme.interaction.selected, side: DoubleSide, transparent: true, opacity: 1 }),
  );
  hover.rotation.x = -Math.PI / 2;
  selected.rotation.x = -Math.PI / 2;
  hover.visible = false;
  selected.visible = false;
  parent.add(hover, selected);

  function place(mesh: Mesh, coord: HexCoord | null, worldY: number): void {
    if (!coord) {
      mesh.visible = false;
      return;
    }
    const { x, z } = hexToWorld(coord, HEX_SIZE);
    mesh.position.set(x, worldY + 0.04, z);
    mesh.visible = true;
  }

  return {
    setHover(coord, worldY) {
      place(hover, coord, worldY);
    },
    setSelected(coord, worldY) {
      place(selected, coord, worldY);
    },
  };
}
