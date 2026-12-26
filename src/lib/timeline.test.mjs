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
