import {
  AdditiveBlending,
  CanvasTexture,
  DoubleSide,
  Group,
  type Mesh,
  MeshBasicMaterial,
  type Object3D,
  Sprite,
  SpriteMaterial,
  type Texture,
} from "three";
import { softDot } from "./softDot";
import {
  GLOW,
  type LightPool,
  POOL,
  ROUND,
  SPILL,
  SPILL_PICTURE,
} from "../constants/houseRoom.constants";

type P3 = [number, number, number];

type Glow = { at: P3; size: number; opacity: number };

export type Room = { group: Group; spill: MeshBasicMaterial | null; dispose: () => void };

function spillPicture(): CanvasTexture {
  const { wide, tall, fade, sides } = SPILL_PICTURE;
  const canvas = document.createElement("canvas");
  canvas.width = wide;
  canvas.height = tall;
  const context = canvas.getContext("2d");
  if (context) {
    const along = context.createLinearGradient(0, tall, 0, 0);
    along.addColorStop(0, "rgba(255,255,255,1)");
    along.addColorStop(fade[0], `rgba(255,255,255,${fade[1]})`);
    along.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = along;
    context.fillRect(0, 0, wide, tall);
    context.globalCompositeOperation = "destination-in";
    const across = context.createLinearGradient(0, 0, wide, 0);
    across.addColorStop(0, "rgba(0,0,0,0)");
    across.addColorStop(sides[0], "rgba(0,0,0,1)");
    across.addColorStop(sides[1], "rgba(0,0,0,1)");
    across.addColorStop(1, "rgba(0,0,0,0)");
    context.fillStyle = across;
    context.fillRect(0, 0, wide, tall);
  }
  return new CanvasTexture(canvas);
}

const unlit = () => new MeshBasicMaterial({ vertexColors: true, side: DoubleSide });

const light = (map: Texture, color: string, opacity: number) =>
  new MeshBasicMaterial({
    map,
    color,
    opacity,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

export function dressRoom(
  model: Object3D,
  part: (name: string) => Object3D | undefined,
  partsNamed: (prefix: string) => Object3D[],
): Room | null {
  const walls = part("room") as Mesh | undefined;
  const shine = part("shine") as Mesh | undefined;
  if (!walls && !shine) return null;
  const group = new Group();
  const round = softDot(ROUND.size, ROUND.stops);
  const made: { dispose: () => void }[] = [round];
  for (const mesh of [walls, shine]) {
    if (!mesh) continue;
    const look = unlit();
    mesh.material = look;
    made.push(look);
    group.add(mesh);
  }
  for (const { at, size, opacity } of (shine?.userData.glows ?? []) as Glow[]) {
    const look = new SpriteMaterial({
      map: round,
      color: GLOW.color,
      opacity,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    const sprite = new Sprite(look);
    sprite.position.set(...at);
    sprite.scale.set(size, size, 1);
    sprite.renderOrder = GLOW.order;
    sprite.userData.noSnow = true;
    made.push(look);
    group.add(sprite);
  }
  for (const pool of partsNamed("pool-") as Mesh[]) {
    const look = light(round, POOL.color, POOL.strength[pool.userData.pool as LightPool] ?? 0);
    pool.material = look;
    pool.renderOrder = POOL.order;
    made.push(look);
    group.add(pool);
  }
  let spill: MeshBasicMaterial | null = null;
  const porch = part("spill") as Mesh | undefined;
  if (porch) {
    const picture = spillPicture();
    spill = light(picture, SPILL.color, 0);
    porch.material = spill;
    porch.renderOrder = SPILL.order;
    made.push(picture, spill);
    group.add(porch);
  }
  for (const label of partsNamed("label-")) if (label.userData.inside) group.add(label);
  group.visible = false;
  model.add(group);
  return { group, spill, dispose: () => made.forEach((thing) => thing.dispose()) };
}
