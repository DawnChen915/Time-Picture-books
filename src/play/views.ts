/** Picks the view that draws each kind of scene (see scenes.ts). */
import { DoorView, EndView, GropeView, RevealView, ShadowView, type Images, type LightParams, type SceneEvents, type SceneView } from "./flashlight";
import type { PlayScene } from "./scenes";
import { TapView } from "./tap";

export function createSceneView(scene: PlayScene, canvas: HTMLCanvasElement, images: Images, params: LightParams, events: SceneEvents): SceneView {
  switch (scene.kind) {
    case "door":
      return new DoorView(canvas, params, events, scene, images);
    case "grope":
      return new GropeView(canvas, params, events, scene, images);
    case "reveal":
      return new RevealView(canvas, params, events, scene, images);
    case "shadows":
      return new ShadowView(canvas, params, events, scene, images);
    case "end":
      return new EndView(canvas, params, events, scene, images);
    case "tap":
      return new TapView(canvas, params, events, scene, images);
  }
}
