import {
  CAMERA_CLOSE_PITCH,
  CAMERA_FAR_PITCH,
  CAMERA_MAX_DISTANCE,
  CAMERA_MIN_DISTANCE,
} from "../../config";
import type { PerspectiveCamera } from "three";

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export interface TacticalCamera {
  target: { x: number; y: number; z: number };
  yaw: number;
  /** 0 = close, 1 = far tactical overview */
  zoom: number;
  apply: (camera: PerspectiveCamera) => void;
  pan: (dx: number, dz: number) => void;
  /** Move the look-at target in world XZ (for grab-to-cursor panning). */
  translateTarget: (dx: number, dz: number) => void;
  rotate: (deltaYaw: number) => void;
  zoomBy: (delta: number) => void;
}

export function createTacticalCamera(center: { x: number; z: number }): TacticalCamera {
  const state = {
    target: { x: center.x, y: 0, z: center.z },
    yaw: -Math.PI / 5,
    zoom: 0.55,
  };

  const camera: TacticalCamera = {
    get target() {
      return state.target;
    },
    get yaw() {
      return state.yaw;
    },
    get zoom() {
      return state.zoom;
    },
    apply(cam) {
      const pitch = lerp(CAMERA_CLOSE_PITCH, CAMERA_FAR_PITCH, state.zoom);
      const distance = lerp(CAMERA_MIN_DISTANCE, CAMERA_MAX_DISTANCE, state.zoom);
      const cosPitch = Math.cos(pitch);
      cam.position.set(
        state.target.x + Math.sin(state.yaw) * distance * cosPitch,
        state.target.y + Math.sin(pitch) * distance,
        state.target.z + Math.cos(state.yaw) * distance * cosPitch,
      );
      cam.lookAt(state.target.x, state.target.y, state.target.z);
    },
    pan(dx, dz) {
      const cos = Math.cos(state.yaw);
      const sin = Math.sin(state.yaw);
      state.target.x += dx * cos + dz * sin;
      state.target.z += -dx * sin + dz * cos;
    },
    translateTarget(dx, dz) {
      state.target.x += dx;
      state.target.z += dz;
    },
    rotate(deltaYaw) {
      state.yaw += deltaYaw;
    },
    zoomBy(delta) {
      state.zoom = clamp(state.zoom + delta, 0, 1);
    },
  };

  return camera;
}
