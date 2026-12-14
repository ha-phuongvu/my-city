"use client";

import { type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import {
  AdditiveBlending,
  type BufferAttribute,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Sprite,
  SpriteMaterial,
  type Texture,
  Vector3,
} from "three";
import { softDot } from "../utils/softDot";
import { risen } from "../utils/wave";
import { useStill } from "../utils/pointing";
import { ROUND } from "../constants/houseRoom.constants";
import { HIT, LAMPS, ORDER, POOL_LIFT } from "../constants/cities/HouseLamps.constants";
import { FULL } from "../constants/cities/Houses.constants";

type P3 = [number, number, number];

type LampData = { off: number[]; center: P3; foot: P3; high: number; wide: number; tall: number };

type Lamp = {
  colors: BufferAttribute;
  lit: Float32Array;
  out: Float32Array;
  core: Sprite;
  halo: Sprite;
  pool: Mesh;
  center: Vector3;
  on: boolean;
  up: boolean;
  bright: number;
  shown: number;
  since: number;
  phase: number;
};

const made = new WeakMap<Mesh, Lamp>();

function lampOf(glass: Mesh, round: Texture, parent: Vector3): Lamp {
  const known = made.get(glass);
  if (known) return known;
  const lamp = makeLamp(glass, round, parent);
  made.set(glass, lamp);
  return lamp;
}

function makeLamp(glass: Mesh, round: Texture, parent: Vector3): Lamp {
  const data = glass.userData as LampData;
  glass.material = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide });
  const colors = glass.geometry.getAttribute("color") as BufferAttribute;
  const lit = Float32Array.from(colors.array);
  const out = Float32Array.from(lit);
  for (let v = 0; v < colors.count; v++)
    for (let c = 0; c < 3; c++) out[v * 4 + c] = data.off[v * 3 + c] * FULL;
  const sprite = (size: number, order: number) => {
    const look = new SpriteMaterial({
      map: round,
      color: LAMPS.color,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      opacity: 0,
    });
    const glow = new Sprite(look);
    glow.position.set(...data.center);
    glow.scale.set(size, size, 1);
    glow.renderOrder = order;
    glow.userData.noSnow = true;
    glow.visible = false;
    glass.parent?.add(glow);
    return glow;
  };
  const reach = 2 * data.tall * LAMPS.pool;
  const ground = new PlaneGeometry(reach, reach).rotateX(-Math.PI / 2);
  const pool = new MeshBasicMaterial({
    map: round,
    color: LAMPS.poolColor,
    transparent: true,
    depthWrite: false,
    opacity: 0,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const floor = new Mesh(ground, pool);
  floor.position.set(data.center[0], data.foot[1] + POOL_LIFT, data.center[2]);
  floor.renderOrder = ORDER.pool;
  floor.userData.noSnow = true;
  floor.visible = false;
  glass.parent?.add(floor);
  return {
    colors,
    lit,
    out,
    core: sprite(data.high * LAMPS.core, ORDER.core),
    halo: sprite(data.high * LAMPS.halo, ORDER.halo),
    pool: floor,
    center: new Vector3(...data.center).add(parent),
    on: true,
    up: false,
    bright: -1,
    shown: 0,
    since: -1,
    phase: Math.random() * Math.PI * 2,
  };
}

function burn(lamp: Lamp, t: number, dt: number, still: boolean) {
  if (lamp.on && lamp.since < 0) lamp.since = t;
  let bright: number;
  if (still) bright = lamp.on ? 1 : 0;
  else if (lamp.on) {
    const q = Math.min(1, (t - lamp.since) / LAMPS.light);
    bright =
      q >= 1
        ? 1
        : Math.max(
            0,
            Math.min(1, q + LAMPS.catchDepth * (1 - q) * Math.sin(q * Math.PI * LAMPS.catches)),
          );
    lamp.shown = bright;
  } else {
    lamp.shown = Math.max(0, lamp.shown - dt / LAMPS.fade);
    bright = lamp.shown;
  }
  const [a, b] = LAMPS.rates;
  const flicker =
    still || !lamp.on
      ? 1
      : 1 -
        LAMPS.flicker *
          (0.5 + 0.5 * Math.sin(t * a + lamp.phase) * Math.sin(t * b + lamp.phase * 2));
  const showing = bright > 0.001;
  lamp.core.visible = lamp.halo.visible = lamp.pool.visible = showing;
  (lamp.core.material as SpriteMaterial).opacity = LAMPS.glow * bright * flicker;
  (lamp.halo.material as SpriteMaterial).opacity = 0.5 * LAMPS.glow * bright * flicker;
  (lamp.pool.material as MeshBasicMaterial).opacity = LAMPS.poolMost * bright * flicker;
  if (Math.abs(bright - lamp.bright) > LAMPS.change) {
    lamp.bright = bright;
    const array = lamp.colors.array;
    for (let i = 0; i < array.length; i++)
      array[i] = Math.round(lamp.out[i] + (lamp.lit[i] - lamp.out[i]) * bright);
    lamp.colors.needsUpdate = true;
  }
}

function tick(lamp: Lamp, eye: Vector3, t: number, dt: number, still: boolean) {
  if (!lamp.up) {
    if (risen(lamp.center, eye) < 1) {
      lamp.core.visible = lamp.halo.visible = lamp.pool.visible = false;
      return;
    }
    lamp.up = true;
  }
  burn(lamp, t, dt, still);
}

function toggle(lamp: Lamp, t: number) {
  lamp.on = !lamp.on;
  if (lamp.on) lamp.since = t - lamp.shown * LAMPS.light;
}

type Props = { glasses: Mesh[]; at: [number, number] };

export function HouseLamps({ glasses, at }: Props) {
  const still = useStill();
  const canvas = useThree((state) => state.gl.domElement);
  const clock = useThree((state) => state.clock);
  const round = useMemo(() => softDot(ROUND.size, ROUND.stops), []);
  const lamps = useMemo(() => {
    const parent = new Vector3(at[0], 0, at[1]);
    return glasses.map((glass) => lampOf(glass, round, parent));
  }, [glasses, round, at]);
  useEffect(
    () => () => {
      round.dispose();
      for (const lamp of lamps) {
        for (const thing of [lamp.core, lamp.halo]) (thing.material as SpriteMaterial).dispose();
        lamp.pool.geometry.dispose();
        (lamp.pool.material as MeshBasicMaterial).dispose();
      }
    },
    [lamps, round],
  );

  useFrame(({ camera }, delta) => {
    for (const lamp of lamps)
      tick(lamp, camera.position, clock.elapsedTime, Math.min(0.1, delta), still);
  });

  return glasses.map((glass, i) => {
    const data = glass.userData as LampData;
    const radius = Math.max(HIT.widest, data.wide * HIT.reach) / 2;
    const top = data.center[1] + data.high / 2;
    return (
      <mesh
        key={glass.uuid}
        position={[data.center[0], (data.foot[1] + top) / 2, data.center[2]]}
        onClick={(event: ThreeEvent<MouseEvent>) => {
          if (event.delta > HIT.drag || !lamps[i].up) return;
          event.stopPropagation();
          toggle(lamps[i], clock.elapsedTime);
        }}
        onPointerOver={(event: ThreeEvent<PointerEvent>) => {
          if (event.buttons) return;
          canvas.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          canvas.style.cursor = "grab";
        }}
      >
        <cylinderGeometry args={[radius, radius, top - data.foot[1], 12]} />
        <meshBasicMaterial visible={false} />
      </mesh>
    );
  });
}
