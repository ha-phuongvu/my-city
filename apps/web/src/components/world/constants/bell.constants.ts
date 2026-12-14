// The fixed values bell.ts works with: the church bell that tolls the hours on the Grand Library's
// clock (the prototype's CLOCKS3D, artifact version 1796532636-65e8).

// On the hour it tolls once for each hour (twelve at noon and midnight). The bell is the site's own
// recording (SOUND): its strikes (STRIKES: where each begins in the recording, s) play one after
// another in their own time, each from LEAD s before it, fading out over FADE s as the next one rings,
// coming round again past the last but one; the hour's last stroke is the recording's last strike,
// left to ring out to its end; all at GAIN. Only the recording from just before its first strike on is
// kept (CUT s before it). It is fetched once someone has touched the page (browsers keep pages quiet
// until then). Until it's ready, or if it can't be had, the bell is drawn from its partials instead, a
// stroke every STRIKE s, each ringing on for RING s: [how many times its NOTE (Hz) each is, how loud,
// how long it rings, as a share of RING], the low hum ringing longest; two of them (BEATING) doubled a
// little apart (BEAT Hz) so it shimmers, all at VOLUME, each stroke rising over ATTACK s
export const BELL = {
  sound: "/sound/church-bell.wav",
  strikes: [40.45, 43.23, 46.05, 48.85, 50.75, 53.25, 55.75, 58.25],
  lead: 0.04,
  fade: 0.12,
  gain: 1.8,
  cut: 0.2,
  note: 174,
  strike: 3.2,
  ring: 9,
  beat: 0.9,
  beating: [1, 4],
  volume: 0.22,
  attack: 0.006,
  partials: [
    [0.5, 0.55, 1],
    [1, 0.9, 0.75],
    [1.19, 0.45, 0.55],
    [1.5, 0.3, 0.45],
    [2, 0.5, 0.4],
    [2.51, 0.22, 0.28],
    [2.66, 0.18, 0.25],
    [3.01, 0.15, 0.2],
    [4.16, 0.08, 0.14],
  ],
  start: 0.05,
  quiet: 0.0001,
  check: 1000,
};
