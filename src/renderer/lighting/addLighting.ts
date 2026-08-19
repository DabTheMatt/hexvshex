import {
  AmbientLight,
  DirectionalLight,
  HemisphereLight,
  type Scene,
} from "three";
import { visualTheme } from "../theme";

export function addLighting(scene: Scene): void {
  scene.add(new AmbientLight(0xffffff, 0.38));

  const hemi = new HemisphereLight(visualTheme.ui.background, visualTheme.terrain.earth, 0.55);
  scene.add(hemi);

  const sun = new DirectionalLight(0xfff4e6, 0.78);
  sun.position.set(42, 48, 20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 10;
  sun.shadow.camera.far = 160;
  sun.shadow.camera.left = -55;
  sun.shadow.camera.right = 55;
  sun.shadow.camera.top = 55;
  sun.shadow.camera.bottom = -55;
  sun.shadow.bias = -0.0007;
  sun.shadow.radius = 2;
  scene.add(sun);
}
