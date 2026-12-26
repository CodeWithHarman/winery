import assert from "node:assert/strict";
import test from "node:test";
import { clamp, finaleInView, sceneAt, sceneBlend, scenePresentation } from "./timeline.ts";
import { chapters } from "../content/journey.ts";

test("scene selection and overlap are deterministic in both scroll directions", () => {
  const progress = [-1, 0, 0.1, 0.18, 0.25, 0.5, 0.75, 1, 2];
  assert.deepEqual(progress.map((p) => sceneBlend(p, chapters.length)), [...progress].reverse().map((p) => sceneBlend(p, chapters.length)).reverse());
  assert.equal(sceneBlend(0, 5).mix, 0);
  assert.equal(sceneBlend(0.18, 5).from, 0);
  assert.ok(sceneBlend(0.18, 5).mix > 0 && sceneBlend(0.18, 5).mix < 1);
  assert.deepEqual(sceneBlend(1, 5), { from: 4, to: 4, mix: 0 });
  assert.equal(clamp(-1), 0);
  assert.equal(clamp(2), 1);
});

test("all chapter anchors select the intended scene, including scroll rounding", () => {
  chapters.forEach((chapter, index) => {
    assert.equal(sceneAt(chapter.progress), index);
    if (index > 0) assert.equal(sceneAt(chapter.progress - 0.005), index);
  });
});

test("delayed, interrupted and failed destinations preserve a usable presentation", () => {
  const idle = ["ready", "idle", "idle", "idle", "idle"];
  const waiting = scenePresentation(0.75, idle, 0, true);
  assert.equal(waiting.current, 0);
  assert.equal(waiting.promote, false);
  assert.equal(waiting.overlap, 0);

  const ready = ["ready", "idle", "idle", "ready", "idle"];
  assert.equal(scenePresentation(0.75, ready, 0, true).promote, true);
  assert.equal(scenePresentation(0, ready, 0, true).promote, false);
  assert.equal(scenePresentation(0, ready, 3, true).promote, true);

  const failed = ["ready", "idle", "idle", "failed", "idle"];
  assert.equal(scenePresentation(0.75, failed, 0, true).promote, true);
  assert.equal(scenePresentation(0.75, failed, 3, true).failed, true);
});

test("the incoming shot overlaps only when it is ready or intentionally static", () => {
  const idle = ["ready", "idle", "idle", "idle", "idle"];
  assert.equal(scenePresentation(0.18, idle, 0, true).overlap, 0);
  const ready = ["ready", "ready", "idle", "idle", "idle"];
  assert.ok(scenePresentation(0.18, ready, 0, true).overlap > 0);
  assert.ok(scenePresentation(0.18, idle, 0, false).overlap > 0);
});

test("finale entry and exit use different thresholds", () => {
  assert.equal(finaleInView(false, 0.49), false);
  assert.equal(finaleInView(false, 0.5), true);
  assert.equal(finaleInView(true, 0.2), true);
  assert.equal(finaleInView(true, 0.05), false);
  assert.equal(finaleInView(false, 0.2), false);
});

test("composition retains full coverage during interrupted forward and reverse fades", async () => {
  const { cinematicTarget, compositionAlphas, easeComposition } = await import("./timeline.ts");
  let weights = [1, 0, 0, 0, 0];
  assert.equal(cinematicTarget(0.75, ["ready", "idle", "idle", "idle", "idle"], true), null);
  const ready = Array(5).fill("ready");
  for (const progress of [0.18, 0.75, 0.25, 0.48, 1, 0]) {
    const target = cinematicTarget(progress, ready, true);
    assert.ok(target);
    weights = easeComposition(weights, target, 16);
    const alphas = compositionAlphas(weights);
    assert.ok(Math.abs(weights.reduce((sum, weight) => sum + weight, 0) - 1) < 1e-9);
    assert.ok(alphas.every(alpha => alpha >= 0 && alpha <= 1));
    assert.ok(Math.abs(alphas.reduce((remaining, alpha) => remaining * (1 - alpha), 1)) < 1e-9);
    alphas.forEach((alpha, i) => {
      const contribution = alphas.slice(i + 1).reduce((value, overlay) => value * (1 - overlay), alpha);
      assert.ok(Math.abs(contribution - weights[i]) < 1e-9);
    });
  }
  for (let i = 0; i < 80; i++) weights = easeComposition(weights, [1,0,0,0,0], 16);
  assert.deepEqual(weights, [1,0,0,0,0]);
});

test("an unready adjacent shot cannot contribute until decoded or explicitly failed", async () => {
  const { cinematicTarget } = await import("./timeline.ts");
  const idle = ["ready", "idle", "idle", "idle", "idle"];
  assert.deepEqual(cinematicTarget(0.18, idle, true), [1,0,0,0,0]);
  assert.ok(cinematicTarget(0.18, ["ready","failed","idle","idle","idle"], true)[1] > 0);
  assert.ok(cinematicTarget(0.18, idle, false)[1] > 0);
});
