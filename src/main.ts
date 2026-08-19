import "./styles.css";
import {
  Color,
  Fog,
  Group,
  PCFSoftShadowMap,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from "three";
import { HEX_SIZE } from "./config";
import { hexEquals, hexKey } from "./game/hex/coords";
import { hexToWorld } from "./game/hex/layout";
import { generateBattleMap, mapCenter } from "./game/map/generate";
import { mapCell } from "./game/map/battleMap";
import { surfaceY } from "./game/map/surface";
import type { RenderMode } from "./game/state";
import { placeDemoUnits } from "./game/units/placeDemo";
import { pickGround, pickHex } from "./input/pickHex";
import { createTacticalCamera } from "./renderer/camera/tacticalCamera";
import { createHexOverlay } from "./renderer/effects/hexOverlay";
import { addLighting } from "./renderer/lighting/addLighting";
import { createTerrainView } from "./renderer/terrain/createTerrainView";
import { applyCssTheme, visualTheme } from "./renderer/theme";
import { createUnitView } from "./renderer/units/createUnitView";
import { mountHud } from "./ui/hud/mountHud";

applyCssTheme();

const canvas = document.querySelector("#battlefield");
const hudHost = document.querySelector("#hud");
if (!(canvas instanceof HTMLCanvasElement) || !(hudHost instanceof HTMLElement)) {
  throw new Error("Missing #battlefield or #hud");
}

const map = generateBattleMap();
const units = placeDemoUnits(map);
const center = hexToWorld(mapCenter(map), HEX_SIZE);

const renderer = new WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = false;
renderer.shadowMap.type = PCFSoftShadowMap;
renderer.setClearColor(new Color(visualTheme.world.sky));

const scene = new Scene();
scene.background = new Color(visualTheme.world.sky);
scene.fog = new Fog(visualTheme.world.sky, 95, 170);

const camera = new PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 400);
const tactical = createTacticalCamera(center);
tactical.apply(camera);

const lighting = addLighting(scene);

function applyRenderMode(mode: RenderMode): void {
  const detailed = mode === "DETAILED";
  renderer.shadowMap.enabled = detailed;
  lighting.setShadows(detailed);
}

const world = new Group();
scene.add(world);

let renderMode: RenderMode = "SIMPLE";
applyRenderMode(renderMode);
let terrainView = createTerrainView(world, map, renderMode);
let disposeUnits = createUnitView(world, map, units, renderMode);
const overlay = createHexOverlay(world);

const keys = new Set<string>();
let hovered = mapCell(map, mapCenter(map)) ?? null;
let selected = hovered;
const hud = mountHud(
  hudHost,
  (mode) => {
    renderMode = mode;
    applyRenderMode(renderMode);
    terrainView.dispose();
    disposeUnits();
    terrainView = createTerrainView(world, map, renderMode);
    disposeUnits = createUnitView(world, map, units, renderMode);
  },
  renderMode,
);

function unitOnHex(coord: { q: number; r: number }) {
  const key = hexKey(coord);
  return units.find((unit) => hexKey(unit.position) === key);
}

function refreshHud(): void {
  const focus = selected ?? hovered;
  hud.setSelection(focus, focus ? unitOnHex(focus.coord) : undefined);
  overlay.setHover(
    hovered && selected && hexEquals(hovered.coord, selected.coord) ? null : hovered?.coord ?? null,
    hovered ? surfaceY(hovered) : 0,
  );
  overlay.setSelected(selected?.coord ?? null, selected ? surfaceY(selected) : 0);
}

refreshHud();

window.addEventListener("keydown", (event) => {
  keys.add(event.code);
});
window.addEventListener("keyup", (event) => {
  keys.delete(event.code);
});

let draggingRotate = false;
let draggingPan = false;
let leftHeld = false;
let leftDragged = false;
let lastX = 0;
let downX = 0;
let downY = 0;
let grabPoint: { x: number; z: number } | null = null;
const DRAG_THRESHOLD_PX = 5;

function groundUnderCursor(event: PointerEvent): { x: number; z: number } | null {
  tactical.apply(camera);
  return pickGround(event, renderer, camera, terrainView.pickMeshes);
}

function panGrabToCursor(event: PointerEvent): void {
  if (!grabPoint) {
    return;
  }
  const current = groundUnderCursor(event);
  if (!current) {
    return;
  }
  tactical.translateTarget(grabPoint.x - current.x, grabPoint.z - current.z);
  tactical.apply(camera);
}

canvas.addEventListener("contextmenu", (event) => event.preventDefault());

canvas.addEventListener("pointerdown", (event) => {
  lastX = event.clientX;
  downX = event.clientX;
  downY = event.clientY;
  if (event.button === 2) {
    draggingRotate = true;
    grabPoint = null;
    canvas.setPointerCapture(event.pointerId);
    return;
  }
  if (event.button === 1) {
    draggingPan = true;
    grabPoint = groundUnderCursor(event);
    canvas.setPointerCapture(event.pointerId);
    return;
  }
  if (event.button === 0) {
    leftHeld = true;
    leftDragged = false;
    grabPoint = groundUnderCursor(event);
    canvas.setPointerCapture(event.pointerId);
  }
});

canvas.addEventListener("pointerup", (event) => {
  if (event.button === 0 && leftHeld && !leftDragged) {
    tactical.apply(camera);
    const coord = pickHex(event, renderer, camera, map, terrainView.pickMeshes);
    selected = coord ? mapCell(map, coord) ?? null : null;
    refreshHud();
  }
  if (event.button === 0) {
    leftHeld = false;
    leftDragged = false;
  }
  draggingRotate = false;
  draggingPan = false;
  grabPoint = null;
  if (canvas.hasPointerCapture(event.pointerId)) {
    canvas.releasePointerCapture(event.pointerId);
  }
});

canvas.addEventListener("pointermove", (event) => {
  const dx = event.clientX - lastX;
  lastX = event.clientX;

  if (leftHeld && !leftDragged) {
    if (Math.hypot(event.clientX - downX, event.clientY - downY) >= DRAG_THRESHOLD_PX) {
      leftDragged = true;
    }
  }

  if (draggingRotate) {
    tactical.rotate(-dx * 0.005);
    tactical.apply(camera);
  } else if (draggingPan || leftDragged) {
    panGrabToCursor(event);
  } else {
    tactical.apply(camera);
    const coord = pickHex(event, renderer, camera, map, terrainView.pickMeshes);
    hovered = coord ? mapCell(map, coord) ?? null : null;
    refreshHud();
  }
});

canvas.addEventListener(
  "wheel",
  (event) => {
    event.preventDefault();
    tactical.zoomBy(event.deltaY * 0.0012);
  },
  { passive: false },
);

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function tick(): void {
  const panSpeed = 0.55 + tactical.zoom * 0.9;
  if (keys.has("KeyW") || keys.has("ArrowUp")) {
    tactical.pan(0, -panSpeed);
  }
  if (keys.has("KeyS") || keys.has("ArrowDown")) {
    tactical.pan(0, panSpeed);
  }
  if (keys.has("KeyA") || keys.has("ArrowLeft")) {
    tactical.pan(-panSpeed, 0);
  }
  if (keys.has("KeyD") || keys.has("ArrowRight")) {
    tactical.pan(panSpeed, 0);
  }
  if (keys.has("KeyQ")) {
    tactical.rotate(0.02);
  }
  if (keys.has("KeyE")) {
    tactical.rotate(-0.02);
  }

  tactical.apply(camera);
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}

tick();
