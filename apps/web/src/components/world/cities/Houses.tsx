"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import {
  Box3,
  type BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  DoubleSide,
  Float32BufferAttribute,
  type Mesh,
  MeshStandardMaterial,
  Color,
  Group,
  type Object3D,
  SRGBColorSpace,
  Vector3,
} from "three";
import { CITIES, type City } from "../constants/layout.constants";
import { preloadModel } from "../core/Model";
import { useParts } from "../utils/useParts";
import { useCityHit, useInCity } from "../utils/cityPointing";
import { dressRoom, type Room } from "../utils/houseRoom";
import { risen } from "../utils/wave";
import { startBell } from "../utils/bell";
import { easeInOutCubic } from "../utils/curves";
import { HouseLamps } from "./HouseLamps";
import {
  CHASE,
  DOORS,
  FLAGS,
  FULL,
  HOUR_HAND_DRAWN_AT,
  LABEL_LIFT,
  LABEL_SCALE,
  LABEL_WEIGHT,
  LABEL_WIDTH,
  LAWN_ROOM,
  LAWN_Y,
  MODELS,
  PAPER,
  SEASON_PREFIX,
} from "../constants/cities/Houses.constants";
import { SPILL } from "../constants/houseRoom.constants";
import { useStill } from "../utils/pointing";

type P3 = [number, number, number];

type Line = {
  font: string;
  x: number;
  y: number;
  size: number;
  text: string;
  color: string;
  ls?: number;
  weight?: number;
  style?: string;
};

type Label = { label: { w: number; h: number; lines: Line[] }; corners: P3[]; fade: number };

type Hand = { part: Object3D; pivot: Vector3; axis: Vector3 };

type Leaf = { pivot: Group; side: number; out: boolean };

type Spinner = { pivot: Group; speed: number };

type Ray = { colors: BufferAttribute; lit: Float32Array; out: Float32Array; shown: number };

type Doors = {
  leaves: Leaf[];
  spinners: Spinner[];
  rays: Ray[];
  room: Room | null;
  anchor: Vector3;
  open: number;
  up: boolean;
};

const srcOf = (city: City) => `${MODELS}${SEASON_PREFIX}${city.house.model}.glb`;

function faded(hex: string, amount: number): string {
  if (!amount) return hex;
  const c = PAPER.clone();
  const own = c.clone().setStyle(hex, SRGBColorSpace);
  return `#${own.lerp(c, amount).getHexString(SRGBColorSpace)}`;
}

function lettering({ label, fade }: Label): CanvasTexture {
  const width = LABEL_WIDTH;
  const height = (LABEL_WIDTH * label.h) / label.w;
  const paper = document.createElement("canvas");
  paper.width = Math.round(width * LABEL_SCALE);
  paper.height = Math.round(height * LABEL_SCALE);
  const context = paper.getContext("2d");
  if (context) {
    for (const line of label.lines) {
      context.save();
      context.font = `${line.style ?? "normal"} ${line.weight ?? LABEL_WEIGHT} ${line.size * height * LABEL_SCALE}px ${line.font}`;
      context.letterSpacing = `${(line.ls ?? 0) * LABEL_SCALE}px`;
      context.textAlign = "center";
      context.textBaseline = "alphabetic";
      context.fillStyle = faded(line.color, fade);
      context.fillText(line.text, line.x * width * LABEL_SCALE, line.y * height * LABEL_SCALE);
      context.restore();
    }
  }
  const map = new CanvasTexture(paper);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

function card(part: Object3D, label: Label): Mesh {
  const mesh = part as Mesh;
  const [o, a, b] = label.corners.map((p) => new Vector3(...p));
  const across = a.clone().sub(o);
  const down = b.clone().sub(o);
  const lift = down.clone().cross(across).normalize().multiplyScalar(LABEL_LIFT);
  const at = (s: number, t: number) =>
    o.clone().addScaledVector(across, s).addScaledVector(down, t).add(lift).toArray();
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    "position",
    new Float32BufferAttribute([...at(0, 0), ...at(1, 0), ...at(1, 1), ...at(0, 1)], 3),
  );
  geometry.setAttribute("uv", new Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  geometry.computeVertexNormals();
  mesh.geometry = geometry;
  mesh.material = new MeshStandardMaterial({
    map: lettering(label),
    transparent: true,
    roughness: 1,
    metalness: 0,
    side: DoubleSide,
    depthWrite: false,
  });
  return mesh;
}

function fly(mesh: Mesh, rounds: number) {
  const weights = mesh.morphTargetInfluences;
  if (!weights) return;
  const k = (((rounds % 1) + 1) % 1) * FLAGS.phases;
  const from = Math.floor(k) % FLAGS.phases;
  const to = (from + 1) % FLAGS.phases;
  weights.fill(0);
  weights[from] = 1 - (k - Math.floor(k));
  weights[to] += k - Math.floor(k);
}

function turn({ part, pivot, axis }: Hand, angle: number) {
  part.quaternion.setFromAxisAngle(axis, angle);
  part.position.copy(pivot).sub(pivot.clone().applyQuaternion(part.quaternion));
}

function hang(part: Object3D, [x, , z]: P3): Group {
  const pivot = new Group();
  pivot.position.set(x, 0, z);
  part.parent?.add(pivot);
  part.position.set(-x, 0, -z);
  pivot.add(part);
  return pivot;
}

function rayOf(part: Object3D): Ray {
  const colors = (part as Mesh).geometry.getAttribute("color") as BufferAttribute;
  const out = Float32Array.from(colors.array);
  const lit = Float32Array.from(out);
  const cream = new Color(CHASE.lit);
  for (let v = 0; v < colors.count; v++) {
    lit[v * 4] = cream.r * FULL;
    lit[v * 4 + 1] = cream.g * FULL;
    lit[v * 4 + 2] = cream.b * FULL;
  }
  return { colors, lit, out, shown: -1 };
}

function light(ray: Ray, on: number) {
  if (Math.abs(on - ray.shown) < CHASE.change) return;
  ray.shown = on;
  const array = ray.colors.array;
  for (let i = 0; i < array.length; i++)
    array[i] = Math.round(ray.out[i] + (ray.lit[i] - ray.out[i]) * on);
  ray.colors.needsUpdate = true;
}

function moveDoors(
  doors: Doors,
  eye: Vector3,
  t: number,
  dt: number,
  inCity: boolean,
  still: boolean,
) {
  if (!doors.up && risen(doors.anchor, eye) >= 1) doors.up = true;
  const want = inCity ? 1 : 0;
  doors.open = still
    ? want
    : want > doors.open
      ? Math.min(want, doors.open + dt / DOORS.time)
      : Math.max(want, doors.open - dt / DOORS.time);
  const a = easeInOutCubic(doors.open);
  for (const leaf of doors.leaves)
    leaf.pivot.rotation.y = leaf.out ? leaf.side * DOORS.out * a : -leaf.side * DOORS.turn * a;
  for (const spinner of doors.spinners) {
    const to = inCity && !still ? DOORS.speed : 0;
    const step = (DOORS.speed / DOORS.ease) * dt;
    spinner.speed =
      to > spinner.speed ? Math.min(to, spinner.speed + step) : Math.max(to, spinner.speed - step);
    spinner.pivot.rotation.y += spinner.speed * dt;
  }
  if (doors.room) {
    doors.room.group.visible = doors.open > DOORS.open || (doors.spinners.length > 0 && doors.up);
    if (doors.room.spill) doors.room.spill.opacity = SPILL.most * a;
  }
  if (!doors.up) return;
  const n = doors.rays.length;
  const head = (t / CHASE.step) % n;
  doors.rays.forEach((ray, k) => {
    const behind = (head - k + n) % n;
    light(ray, still ? 1 : Math.max(0, 1 - Math.max(0, behind - CHASE.hold) / CHASE.tail));
  });
}

const dressed = new WeakMap<Object3D, Doors>();

function doorsOf(
  model: Object3D,
  part: (name: string) => Object3D | undefined,
  partsNamed: (prefix: string) => Object3D[],
  city: City,
): Doors {
  const known = dressed.get(model);
  if (known) return known;
  const doors: Doors = {
    leaves: partsNamed("leaf-").map((leaf) => ({
      pivot: hang(leaf, leaf.userData.hinge as P3),
      side: leaf.userData.leaf as number,
      out: !!leaf.userData.out,
    })),
    spinners: partsNamed("spin-").map((spin) => ({
      pivot: hang(spin, spin.userData.axis as P3),
      speed: 0,
    })),
    rays: partsNamed("chase-").map(rayOf),
    room: dressRoom(model, part, partsNamed),
    anchor: new Vector3(city.house.at[0], 0, city.house.at[1]),
    open: 0,
    up: false,
  };
  dressed.set(model, doors);
  return doors;
}

function House({ city, first }: { city: City; first: number }) {
  const { model, part, partsNamed } = useParts(srcOf(city));
  const hit = useCityHit(city.id);
  const inCity = useInCity(city.id);
  const still = useStill();

  const box = useMemo(() => {
    const bounds = new Box3().setFromObject(model);
    return {
      center: bounds.getCenter(new Vector3()).toArray(),
      size: bounds.getSize(new Vector3()).toArray(),
    };
  }, [model]);

  const flags = useMemo(
    () =>
      partsNamed("flag-").map((flag, i) => {
        const mesh = flag as Mesh;
        const period = FLAGS.period + (first + i) * FLAGS.step;
        const lead = (first + i) * FLAGS.lead;
        return { mesh, period, lead };
      }),
    [partsNamed, first],
  );

  const hands = useMemo(
    () =>
      ["minute", "hour"].flatMap((kind): Hand[] => {
        const hand = part(`hand-${kind}`);
        if (!hand) return [];
        const { pivot, axis } = hand.userData as { pivot: P3; axis: P3 };
        return [
          { part: hand, pivot: new Vector3(...pivot), axis: new Vector3(...axis).normalize() },
        ];
      }),
    [part],
  );

  const cards = useMemo(
    () => partsNamed("label-").map((label) => card(label, label.userData as Label)),
    [partsNamed],
  );

  const doors = useMemo(
    () => doorsOf(model, part, partsNamed, city),
    [model, part, partsNamed, city],
  );
  useEffect(() => () => doors.room?.dispose(), [doors]);

  const glasses = useMemo(() => partsNamed("lamp-") as Mesh[], [partsNamed]);

  useEffect(() => (hands.length ? startBell() : undefined), [hands]);
  useEffect(
    () => () => {
      for (const mesh of cards) {
        const material = mesh.material as MeshStandardMaterial;
        material.map?.dispose();
        material.dispose();
      }
    },
    [cards],
  );

  useFrame(({ clock, camera }, delta) => {
    const t = clock.elapsedTime;
    moveDoors(doors, camera.position, t, Math.min(0.1, delta), inCity, still);
    for (const flag of flags) fly(flag.mesh, still ? 0 : (t + flag.lead) / flag.period);
    if (hands.length) {
      const now = new Date();
      const minutes = now.getMinutes() + now.getSeconds() / 60;
      const hours = (now.getHours() % 12) + minutes / 60;
      for (const hand of hands)
        turn(
          hand,
          hand.part.name === "hand-minute"
            ? -(minutes / 60) * 2 * Math.PI
            : -((hours / 12) * 2 * Math.PI - HOUR_HAND_DRAWN_AT),
        );
    }
  });

  return (
    <>
      <mesh position={[city.center[0], LAWN_Y, city.center[1]]} rotation-x={-Math.PI / 2} {...hit}>
        <circleGeometry args={[city.lawn + LAWN_ROOM, 48]} />
        <meshBasicMaterial visible={false} />
      </mesh>
      <group position={[city.house.at[0], 0, city.house.at[1]]}>
        <primitive object={model} />
        {glasses.length > 0 && <HouseLamps glasses={glasses} at={city.house.at} />}
        <mesh position={box.center} {...hit}>
          <boxGeometry args={box.size} />
          <meshBasicMaterial visible={false} />
        </mesh>
      </group>
    </>
  );
}

export function Houses() {
  return CITIES.map((city, i) => <House key={city.id} city={city} first={i * FLAGS.each} />);
}

for (const city of CITIES) preloadModel(srcOf(city));
