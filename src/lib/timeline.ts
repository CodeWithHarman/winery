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

// Weights describe the contribution of each shot, independent of DOM stacking.
// A target with no decoded frame leaves the last composition intact.
export function cinematicTarget(progress: number, statuses: readonly MediaStatus[], mediaEnabled: boolean): number[] | null {
  const { from, to, mix } = sceneBlend(progress, statuses.length);
  if (mediaEnabled && statuses[from] === "idle") return null;
  const weights = statuses.map(() => 0);
  const overlap = !mediaEnabled || statuses[to] !== "idle" ? mix : 0;
  weights[from] = 1 - overlap;
  weights[to] += overlap;
  return weights;
}

export function easeComposition(current: readonly number[], target: readonly number[], elapsed: number): number[] {
  const amount = 1 - Math.exp(-Math.max(0, elapsed) / 105);
  const next = target.map((weight, index) => current[index] + (weight - current[index]) * amount);
  return next.every((weight, index) => Math.abs(weight - target[index]) < 0.002) ? [...target] : next;
}

// Convert normalized contributions into source-over alpha values. The lowest
// participating layer is fully opaque, so a dissolve cannot expose the stage.
export function compositionAlphas(weights: readonly number[]): number[] {
  let accumulated = 0;
  return weights.map(weight => {
    accumulated += weight;
    return accumulated > 0 ? weight / accumulated : 0;
  });
}
