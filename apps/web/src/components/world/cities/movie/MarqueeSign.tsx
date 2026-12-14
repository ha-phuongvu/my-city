"use client";

import { useEffect, useMemo } from "react";
import { drawWords, faceCanvas, faceMaterial, flatSheet } from "../../utils/face";
import { useParts } from "../../utils/useParts";
import { useRoomLight } from "../../utils/roomLight";
import {
  AT,
  FACE,
  HEIGHT,
  LETTERS,
  LIFT,
  OUT,
  PIXELS,
  SRC,
  WIDTH,
} from "../../constants/cities/movie/MarqueeSign.constants";

function paintFace(name: string, sub: string) {
  const face = faceCanvas(WIDTH, HEIGHT, PIXELS);
  const { context, k } = face;
  const { font, weight, spacing, pad, gap, rail } = LETTERS;
  const lines = [
    { text: name.toUpperCase(), ...LETTERS.name },
    { text: sub.toUpperCase(), ...LETTERS.status },
  ];
  const total = lines.reduce((sum, line) => sum + line.size, 0) + 2 * (pad + rail.height) + gap;
  let y = (HEIGHT - total) / 2;
  for (const line of lines) {
    drawWords(
      face,
      { text: line.text, size: line.size, font, weight, spacing, color: line.color },
      WIDTH / 2 + (spacing * line.size) / 2,
      y + line.size / 2,
    );
    y += line.size + pad;
    context.fillStyle = rail.color;
    context.fillRect(WIDTH * rail.from * k, y * k, WIDTH * rail.across * k, rail.height * k);
    y += rail.height + gap;
  }
  face.texture.needsUpdate = true;
  return face;
}

type Props = { name: string; sub: string };

export function MarqueeSign({ name, sub }: Props) {
  const { model } = useParts(SRC);
  const light = useRoomLight();
  const face = useMemo(() => paintFace(name, sub), [name, sub]);
  const sheet = useMemo(() => flatSheet(FACE, OUT, LIFT), []);
  const look = useMemo(() => faceMaterial(face.texture, light), [face, light]);
  useEffect(
    () => () => {
      sheet.dispose();
      look.dispose();
      face.texture.dispose();
    },
    [sheet, look, face],
  );

  return (
    <group position={[AT[0], 0, AT[1]]}>
      <primitive object={model} />
      <mesh geometry={sheet} material={look} />
    </group>
  );
}
