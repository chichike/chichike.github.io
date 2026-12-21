import test from "node:test";
import assert from "node:assert/strict";
import { contentOpacity, followScroll, knotPose } from "../app/motion.ts";

const anchors = [
  { x: 1030, y: 450, side: 620 },
  { x: 460, y: 477, side: 1440 },
  { x: 1020, y: 469, side: 560 },
  { x: 385, y: 444, side: 496 },
];
const pose = t => knotPose(anchors, t, 900, false);

test("三叶结横穿时延后显示下一屏，停止拖动后文字恢复", () => {
  assert.equal(contentOpacity(3, 2.3, 2.85), 0);
  assert.equal(contentOpacity(2, 2.7, 2.25), 0);
  assert.equal(contentOpacity(3, 2.9, 3), 1);
  assert.equal(contentOpacity(2, 2.5, 2.5), 1);
});

test("四屏的三叶结落在各自的锚点，只有文章停在半透明状态", () => {
  for (let i = 0; i < anchors.length; i++) {
    const item = pose(i);
    for (const key of ["x","y","side"]) assert.equal(item[key], anchors[i][key]);
    assert.equal(item.opacity, i === 1 ? 0.085 : 1);
    for (let step = 1; i < 3 && step <= 100; step++) {
      const t = i + step / 100, here = pose(t), prev = pose(t - .01);
      assert.ok(Math.abs(here.x - prev.x) < 10 && Math.abs(here.side - prev.side) < 30);
      assert.ok(here.rotation > prev.rotation && here.opacity >= .085 && here.opacity <= 1);
    }
  }
  assert.ok(pose(.33).x < anchors[0].x && pose(.33).side < anchors[0].side);
  assert.ok(pose(.5).tilt > .99 && pose(1.5).tilt < -.99);
});

test("运动随时间减速，在不同刷新率下保持一致，反向滚动后能回到原位", () => {
  const start = { position: 0, velocity: 0 };
  const run = hz => {
    let step = start;
    for (let i = 0; i < hz / 4; i++) step = followScroll(step, 1, 1 / hz);
    return step;
  };
  let step = run(60);
  assert.ok(step.position > .5 && step.position < 1 && step.velocity > 0);
  assert.ok(Math.abs(step.position - run(120).position) < 1e-10);
  const reverse = followScroll(step, 0, 1 / 120);
  assert.ok(reverse.position >= step.position && reverse.velocity < step.velocity);
  for (let i = 0; i < 90; i++) step = followScroll(step, 0, 1 / 60);
  assert.deepEqual(step, start);
});
