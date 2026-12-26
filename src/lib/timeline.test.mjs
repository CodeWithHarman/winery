import assert from "node:assert/strict";
import test from "node:test";
import { frameAt } from "./timeline.ts";
import { grapeFrame } from "./grape-timeline.ts";

test("the opening and vineyard have stable endpoints", () => {
  const opening = frameAt(0);
  const vineyard = frameAt(1);
  assert.equal(opening.landscapeOpacity, 0);
  assert.equal(opening.openingOpacity, 1);
  assert.equal(vineyard.landscapeOpacity, 1);
  assert.equal(vineyard.grapeOpacity, 0);
  assert.equal(vineyard.vineyardOpacity, 1);
});

test("the grape lifecycle is reversible and the splash is bounded by the finale", () => {
  const stages = [0, 0.06, 0.16, 0.4].map((p) => grapeFrame(p, 0).state);
  assert.deepEqual(stages, ["ATTACHED", "DETACHING", "FREE_FALL", "CURSOR_FOLLOW"]);
  const finale = [0.1, 0.45, 0.7, 0.95].map((p) => grapeFrame(1, p));
  assert.deepEqual(finale.map((frame) => frame.state), [
    "APPROACHING_GLASS", "DROPPING_INTO_WINE", "SPLASH", "SUBMERGED",
  ]);
  assert.equal(grapeFrame(1, 0).splash, 0);
  assert.ok(grapeFrame(1, 0.7).splash > 0);
  assert.equal(grapeFrame(1, 1).splash, 0);
  assert.deepEqual(grapeFrame(1, 0.7), finale[2]);
});

test("frames are deterministic in both scroll directions and clamp outside the journey", () => {
  const forward = [0, 0.2, 0.5, 0.8, 1].map(frameAt);
  const backward = [1, 0.8, 0.5, 0.2, 0].map(frameAt).reverse();
  assert.deepEqual(forward, backward);
  assert.deepEqual(frameAt(-1), frameAt(0));
  assert.deepEqual(frameAt(2), frameAt(1));
  assert.ok(frameAt(0.5).grapeScale < frameAt(0.2).grapeScale);
});
