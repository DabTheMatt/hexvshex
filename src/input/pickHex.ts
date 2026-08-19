import type { Object3D, PerspectiveCamera, WebGLRenderer } from "three";
import { Raycaster, Vector2, Vector3 } from "three";
import { HEX_SIZE } from "../config";
import type { HexCoord } from "../game/hex/coords";
import { worldToHex } from "../game/hex/layout";
import { mapHas, type BattleMap } from "../game/map/battleMap";

const raycaster = new Raycaster();
const pointer = new Vector2();
const hit = new Vector3();
const planeNormal = new Vector3(0, 1, 0);

function setPointer(event: PointerEvent, renderer: WebGLRenderer): void {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

function intersectGroundPlane(): { x: number; y: number; z: number } | null {
  const denom = planeNormal.dot(raycaster.ray.direction);
  if (Math.abs(denom) < 1e-6) {
    return null;
  }
  const t = -planeNormal.dot(raycaster.ray.origin) / denom;
  if (t < 0) {
    return null;
  }
  raycaster.ray.at(t, hit);
  return { x: hit.x, y: 0, z: hit.z };
}

export function pickGround(
  event: PointerEvent,
  renderer: WebGLRenderer,
  camera: PerspectiveCamera,
  pickMeshes: readonly Object3D[] = [],
): { x: number; y: number; z: number } | null {
  setPointer(event, renderer);
  raycaster.setFromCamera(pointer, camera);
  if (pickMeshes.length > 0) {
    const hits = raycaster.intersectObjects(pickMeshes as Object3D[], false);
    const first = hits[0];
    if (first) {
      return { x: first.point.x, y: first.point.y, z: first.point.z };
    }
  }
  return intersectGroundPlane();
}

export function pickHex(
  event: PointerEvent,
  renderer: WebGLRenderer,
  camera: PerspectiveCamera,
  map: BattleMap,
  pickMeshes: readonly Object3D[] = [],
): HexCoord | null {
  const ground = pickGround(event, renderer, camera, pickMeshes);
  if (!ground) {
    return null;
  }
  const coord = worldToHex(ground.x, ground.z, HEX_SIZE);
  return mapHas(map, coord) ? coord : null;
}
