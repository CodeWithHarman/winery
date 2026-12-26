export function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

export function sceneBlend(progress: number, count: number) {
  const position = clamp(progress) * Math.max(0, count - 1);
  const from = Math.floor(position);
  const to = Math.min(from + 1, count - 1);
  const t = clamp((position - from - 0.52) / 0.38);
  return { from, to, mix: t * t * (3 - 2 * t) };
}

export function sceneAt(progress: number, count = 5): number {
  const { from, to, mix } = sceneBlend(progress, count);
  return mix >= 0.5 ? to : from;
}

export type MediaStatus = "idle" | "ready" | "failed";

export function scenePresentation(progress: number, statuses: readonly MediaStatus[], held: number, mediaEnabled: boolean) {
  const { from, to, mix } = sceneBlend(progress, statuses.length);
  const current = mediaEnabled ? held : from;
  const incomingReady = !mediaEnabled || statuses[to] !== "idle";
  const overlap = current === from && incomingReady ? mix : 0;
  const copyIndex = overlap >= 0.5 ? to : current;
  return {
    from, to, current, overlap, copyIndex,
    promote: mediaEnabled && statuses[from] !== "idle" && held !== from,
    failed: mediaEnabled && statuses[copyIndex] === "failed",
  };
}

export function finaleInView(wasActive: boolean, ratio: number): boolean {
  return wasActive ? ratio > 0.05 : ratio >= 0.5;
}
