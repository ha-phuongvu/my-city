"use client";

import { useMemo } from "react";
import { Barricade } from "./future/Barricade";
import { ComicSign } from "./comic/ComicSign";
import { LedSign } from "./game/LedSign";
import { MusicStand } from "./music/MusicStand";
import { MarqueeSign } from "./movie/MarqueeSign";
import { Scroll } from "./story/Scroll";
import { signsAt } from "../utils/signLayout";
import { SignKind } from "../constants/signLayout.constants";

export function Signs() {
  const signs = useMemo(() => signsAt(), []);
  return signs.map((sign) => {
    switch (sign.kind) {
      case SignKind.Scroll:
        return (
          <Scroll
            key={sign.name}
            place={sign.place}
            inkPlace={sign.inkPlace}
            name={sign.name}
            sub={sign.sub}
          />
        );
      case SignKind.Stand:
        return <MusicStand key={sign.name} place={sign.place} name={sign.name} sub={sign.sub} />;
      case SignKind.Led:
        return <LedSign key={sign.name} place={sign.place} name={sign.name} sub={sign.sub} />;
      case SignKind.Marquee:
        return <MarqueeSign key={sign.name} name={sign.name} sub={sign.sub} />;
      case SignKind.Comic:
        return <ComicSign key={sign.name} place={sign.place} name={sign.name} sub={sign.sub} />;
      case SignKind.Barricade:
        return <Barricade key={sign.name} place={sign.place} name={sign.name} sub={sign.sub} />;
    }
  });
}
