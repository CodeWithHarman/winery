export function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

export function between(value: number, start: number, end: number): number {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
}

export function frameAt(progress: number) {
  const p = clamp(progress);
  const pullback = between(p, 0, 0.66);
  const landscape = between(p, 0.62, 0.92);

  return {
    grapeScale: 3.2 - pullback * 2.12,
    grapeOpacity: 1 - between(p, 0.67, 0.95),
    landscapeScale: 1.18 - landscape * 0.18,
    landscapeOpacity: landscape,
    darkness: 0.62 - between(p, 0.05, 0.72) * 0.31,
    openingOpacity: 1 - between(p, 0.12, 0.3),
    vineOpacity: between(p, 0.24, 0.4) * (1 - between(p, 0.56, 0.7)),
    vineyardOpacity: between(p, 0.76, 0.92),
    progress: p,
  };
}
