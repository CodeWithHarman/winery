export const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

export function worldFrame(progress: number, stops: readonly number[]) {
  const p = clamp01(progress);
  const last = stops.length - 1;
  if (p >= stops[last]) return { from: last, to: last, mix: 0, active: last, copy: 1 };
  let from = 0;
  while (from < last - 1 && p >= stops[from + 1]) from++;
  const to = from + 1;
  const local = (p - stops[from]) / (stops[to] - stops[from]);
  // A larger portion of each interval is dedicated to physical-looking motion.
  const t = clamp01((local - 0.27) / 0.68);
  const mix = t * t * (3 - 2 * t);
  const active = mix >= 0.5 ? to : from;
  // Copy disappears around the centre of the transition and reappears in the
  // next shot, using the same normalized progress rather than separate timers.
  const copy = Math.pow(Math.abs(2 * mix - 1), 1.5);
  return { from, to, mix, active, copy };
}

export function advanceWorld(current: number, target: number, elapsedMs: number) {
  const distance = target - current;
  if (Math.abs(distance) < 0.0001) return target;
  return current + distance * (1 - Math.exp(-Math.min(50, Math.max(0, elapsedMs)) / 115));
}

export function finalePlaying(progress: number, previous: boolean, start: number) {
  // Hysteresis prevents an accidental loop if the viewer hovers at the boundary.
  return previous ? progress >= start - 0.035 : progress >= start;
}
