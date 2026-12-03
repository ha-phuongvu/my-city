"use client";

import type { ThreeElements } from "@react-three/fiber";
import type { MotionProps } from "../../utils/cycle";
import { useParts } from "../../utils/useParts";
import { ChimneySmoke } from "./ChimneySmoke";
import { CHIMNEY } from "../../constants/cities/story/Library.constants";

type Props = Pick<MotionProps, "speed" | "at"> & ThreeElements["group"];

export function Library({ speed, at, ...props }: Props) {
  const { model, toModel } = useParts("/models/story-city/library.glb");
  return (
    <group {...props}>
      <primitive object={model} />
      <group matrixAutoUpdate={false} matrix={toModel}>
        <ChimneySmoke from={CHIMNEY.from} size={CHIMNEY.size} speed={speed} at={at} />
      </group>
    </group>
  );
}
