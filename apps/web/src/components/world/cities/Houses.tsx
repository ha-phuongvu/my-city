"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import {
  Box3,
  BufferGeometry,
  CanvasTexture,
  DoubleSide,
  Float32BufferAttribute,
  type Mesh,
  MeshStandardMaterial,
  type Object3D,
  SRGBColorSpace,
  Vector3,
} from "three";
import { CITIES, type City } from "../constants/layout.constants";
import { preloadModel } from "../core/Model";
import { useParts } from "../utils/useParts";
import { useCityHit } from "../utils/cityPointing";
import {
  FLAGS,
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

function House({ city, first }: { city: City; first: number }) {
  const { model, part, partsNamed } = useParts(srcOf(city));
  const hit = useCityHit(city.id);
  const still = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);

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

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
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
