"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import type { Matrix4 } from "three";
import { CityId } from "../../constants/layout.constants";
import { FONTS, TextAlign } from "../../constants/face.constants";
import { useCityHit, useInCity } from "../../utils/cityPointing";
import type { MotionProps } from "../../utils/cycle";
import { bezier } from "../../utils/curves";
import { type Canvas, faceCanvas, faceMaterial, flatSheet } from "../../utils/face";
import { usePlayWhilePointed, useStill } from "../../utils/pointing";
import { useParts } from "../../utils/useParts";
import { useRoomLight } from "../../utils/roomLight";
import {
  BANG,
  BUBBLE_WORDS,
  BURST_CURVE,
  EASE_CURVE,
  FACE,
  FADE,
  GAP,
  GOLD,
  HEIGHT,
  INK,
  LIFT,
  OUT,
  PANELS,
  PAPER,
  PLAY,
  POP,
  POP_CURVE,
  RED,
  SOON,
  SOON_IN,
  SOON_WORDS,
  STAR,
  TAG,
  TIME,
  U,
  WHITE,
  WIDTH,
} from "../../constants/cities/comic/ComicSign.constants";

const pop = bezier(...POP_CURVE);
const burst = bezier(...BURST_CURVE);
const ease = bezier(...EASE_CURVE);

type Say = { spacing?: number; stroke?: number; shadow?: number };

function setFont({ context, k }: Canvas, size: number, spacing: number) {
  context.font = `400 ${size * k}px ${FONTS.comic}`;
  context.letterSpacing = `${spacing * size * k}px`;
}

function say(
  face: Canvas,
  text: string,
  x: number,
  y: number,
  size: number,
  color: string,
  o: Say = {},
) {
  const { context, k } = face;
  context.save();
  setFont(face, size, o.spacing ?? 0);
  context.textAlign = TextAlign.Center;
  context.textBaseline = "middle";
  context.lineJoin = "round";
  const draw = (dx: number, dy: number, fill: string) => {
    if (o.stroke) {
      context.strokeStyle = INK;
      context.lineWidth = o.stroke * k;
      context.strokeText(text, (x + dx) * k, (y + dy) * k);
    }
    context.fillStyle = fill;
    context.fillText(text, (x + dx) * k, (y + dy) * k);
  };
  if (o.shadow) draw(o.shadow, o.shadow, INK);
  draw(0, 0, color);
  context.restore();
}

function wide(face: Canvas, text: string, size: number, spacing: number) {
  face.context.save();
  setFont(face, size, spacing);
  const w = face.context.measureText(text).width / face.k;
  face.context.restore();
  return w;
}

function box(
  face: Canvas,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string | null,
  line: number,
) {
  const { context, k } = face;
  if (fill) {
    context.fillStyle = fill;
    context.fillRect(x * k, y * k, w * k, h * k);
  }
  if (line) {
    context.strokeStyle = INK;
    context.lineWidth = line * k;
    context.strokeRect((x + line / 2) * k, (y + line / 2) * k, (w - line) * k, (h - line) * k);
  }
}

function oval(face: Canvas, cx: number, cy: number, rx: number, ry: number, line: number) {
  const { context, k } = face;
  context.beginPath();
  context.ellipse(cx * k, cy * k, (rx - line / 2) * k, (ry - line / 2) * k, 0, 0, Math.PI * 2);
  context.fillStyle = WHITE;
  context.fill();
  context.strokeStyle = INK;
  context.lineWidth = line * k;
  context.stroke();
}

function halftone(face: Canvas, color: string, alpha: number) {
  const s = Math.max(3, Math.round(0.055 * U * face.k));
  const tile = document.createElement("canvas");
  tile.width = tile.height = s;
  const q = tile.getContext("2d");
  if (!q) return null;
  q.fillStyle = color;
  q.fillRect(0, 0, s, s);
  q.fillStyle = `rgba(59, 42, 38, ${alpha})`;
  q.beginPath();
  q.arc(s / 2, s / 2, 0.32 * s * Math.SQRT1_2, 0, Math.PI * 2);
  q.fill();
  return face.context.createPattern(tile, "repeat");
}

function paintPage(
  face: Canvas,
  tones: (CanvasPattern | null)[],
  name: string,
  sub: string,
  t?: number,
) {
  const { context, k } = face;
  const border = 0.035 * U;
  const pad = 0.05 * U;
  const x0 = border + pad;
  const y0 = border + pad;
  const w = WIDTH - 2 * x0;
  const h = HEIGHT - 2 * y0;
  const capH = 0.314 * U;
  context.clearRect(0, 0, WIDTH * k, HEIGHT * k);
  box(face, 0, 0, WIDTH, HEIGHT, PAPER, border);

  context.save();
  context.translate((x0 + w / 2) * k, (y0 + capH / 2) * k);
  context.rotate((-1.5 * Math.PI) / 180);
  context.scale(0.97, 0.97);
  context.translate(-(x0 + w / 2) * k, -(y0 + capH / 2) * k);
  box(face, x0, y0, w, capH, RED, 0.022 * U);
  say(face, name.toUpperCase(), x0 + w / 2, y0 + capH / 2, 0.21 * U, GOLD, {
    spacing: 0.05,
    stroke: 0.014 * U,
    shadow: 0.02 * U,
  });
  context.restore();

  const g = 0.04 * U;
  const top = y0 + capH + 0.05 * U;
  const cw = (w - g) / 2;
  const rh = (y0 + h - top - g) / 2;
  const line = 0.02 * U;
  const panels = [
    [x0, top, cw, rh],
    [x0 + cw + g, top, cw, rh],
    [x0, top + rh + g, w, rh],
  ];
  panels.forEach(([px, py, pw, ph], i) => {
    const e = t === undefined ? 1 : pop((t - i * GAP) / POP);
    if (e <= 0) return;
    const s = 0.5 + 0.5 * e;
    const ix = px + line;
    const iy = py + line;
    const iw = pw - 2 * line;
    const ih = ph - 2 * line;
    const cx = ix + iw / 2;
    const cy = iy + ih / 2;
    const grow = () => {
      context.translate((px + pw / 2) * k, (py + ph / 2) * k);
      context.scale(s, s);
      context.translate(-(px + pw / 2) * k, -(py + ph / 2) * k);
    };
    context.save();
    context.globalAlpha = Math.min(1, e);
    grow();
    context.beginPath();
    context.rect(px * k, py * k, pw * k, ph * k);
    context.clip();
    const tone = tones[i];
    if (tone) {
      context.save();
      context.translate(ix * k, iy * k);
      context.fillStyle = tone;
      context.fillRect(0, 0, iw * k, ih * k);
      context.restore();
    }
    if (i === 0) {
      const bw = 0.62 * iw;
      const bh = Math.min(bw / 1.5, 0.8 * ih);
      oval(face, cx, cy, bw / 2, bh / 2, 0.018 * U);
      say(face, BUBBLE_WORDS, cx, cy, 0.2 * U, INK);
    } else if (i === 1) {
      const side = 0.82 * ih;
      context.beginPath();
      STAR.forEach(([a, b], j) => {
        const x = (cx - side / 2 + (a / 100) * side) * k;
        const y = (cy - side / 2 + (b / 100) * side) * k;
        if (j) context.lineTo(x, y);
        else context.moveTo(x, y);
      });
      context.closePath();
      context.fillStyle = RED;
      context.fill();
      say(face, BANG, cx, cy, 0.26 * U, PAPER, { stroke: 0.01 * U });
    } else {
      const keep =
        t === undefined || t < TAG
          ? 1
          : t < TIME
            ? 1 - ease((t - TAG) / FADE)
            : ease((t - TIME) / FADE);
      if (keep > 0) {
        const tw = wide(face, sub, 0.12 * U, 0.06) + 0.124 * U;
        const th = 0.144 * U;
        const tx = ix + iw - 0.05 * U - tw;
        const ty = iy + ih - 0.05 * U - th;
        context.save();
        context.globalAlpha *= keep;
        box(face, tx, ty, tw, th, PAPER, 0.012 * U);
        say(face, sub, tx + tw / 2, ty + th / 2, 0.12 * U, INK, { spacing: 0.06 });
        context.restore();
      }
      const b = t === undefined || t >= TIME ? 0 : burst((t - SOON) / SOON_IN);
      if (b > 0) {
        context.save();
        context.globalAlpha *= Math.min(1, b);
        context.translate(cx * k, cy * k);
        context.scale(b, b);
        context.rotate(((-12 + 8 * b) * Math.PI) / 180);
        context.translate(-cx * k, -cy * k);
        oval(face, cx, cy, (0.86 * iw) / 2, (0.236 * U) / 2, 0.018 * U);
        say(face, SOON_WORDS, cx, cy, 0.12 * U, INK, { spacing: 0.04 });
        context.restore();
      }
    }
    context.restore();
    context.save();
    context.globalAlpha = Math.min(1, e);
    grow();
    box(face, px, py, pw, ph, null, line);
    context.restore();
  });
  face.texture.needsUpdate = true;
}

type Props = MotionProps & {
  place: Matrix4;
  name: string;
  sub: string;
};

export function ComicSign({ place, name, sub, ...motion }: Props) {
  const { model, toModel } = useParts("/models/world-map/comic-board.glb");
  const light = useRoomLight();
  const still = useStill();
  const hit = useCityHit(CityId.Comic);
  const inCity = useInCity(CityId.Comic);
  const play = usePlayWhilePointed(PLAY, { ...motion, pointing: motion.pointing || inCity });
  const fromModel = useMemo(() => toModel.clone().invert(), [toModel]);
  const face = useMemo(() => faceCanvas(WIDTH, HEIGHT, 360), []);
  const tones = useMemo(() => PANELS.map(([color, alpha]) => halftone(face, color, alpha)), [face]);
  const sheet = useMemo(() => flatSheet(FACE, OUT, LIFT), []);
  const look = useMemo(() => faceMaterial(face.texture, light), [face, light]);
  const shown = useRef<number | undefined | null>(null);
  useEffect(
    () => () => {
      sheet.dispose();
      look.dispose();
      face.texture.dispose();
    },
    [sheet, look, face],
  );

  useFrame(() => {
    const t = still ? undefined : play();
    if (t === shown.current) return;
    shown.current = t;
    paintPage(face, tones, name, sub, t);
  });

  return (
    <group matrixAutoUpdate={false} matrix={place} {...hit}>
      <group matrixAutoUpdate={false} matrix={fromModel}>
        <primitive object={model} />
      </group>
      <mesh geometry={sheet} material={look} />
    </group>
  );
}
