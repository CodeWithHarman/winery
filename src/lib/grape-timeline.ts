import { between, clamp } from "./timeline.ts";

export type GrapeState =
  | "ATTACHED"
  | "DETACHING"
  | "FREE_FALL"
  | "CURSOR_FOLLOW"
  | "APPROACHING_GLASS"
  | "DROPPING_INTO_WINE"
  | "SPLASH"
  | "SUBMERGED";

export function grapeFrame(journeyProgress: number, finaleProgress: number) {
  const journey = clamp(journeyProgress);
  const finale = clamp(finaleProgress);
  let state: GrapeState;

  if (finale >= 0.88) state = "SUBMERGED";
  else if (finale >= 0.62) state = "SPLASH";
  else if (finale >= 0.38) state = "DROPPING_INTO_WINE";
  else if (finale > 0) state = "APPROACHING_GLASS";
  else if (journey >= 0.23) state = "CURSOR_FOLLOW";
  else if (journey >= 0.11) state = "FREE_FALL";
  else if (journey >= 0.025) state = "DETACHING";
  else state = "ATTACHED";

  return {
    state,
    detach: between(journey, 0.025, 0.23),
    appear: between(journey, 0.025, 0.05),
    approach: between(finale, 0, 0.32),
    drop: between(finale, 0.38, 0.64),
    submerge: between(finale, 0.62, 0.88),
    splash: between(finale, 0.60, 0.66) * (1 - between(finale, 0.77, 0.94)),
    ripple: between(finale, 0.60, 0.94),
    finale,
  };
}
