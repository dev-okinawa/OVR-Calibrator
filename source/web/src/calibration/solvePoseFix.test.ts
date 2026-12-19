import { describe, expect, it } from 'vitest';
import type { Pose, Quat } from '../domain/types';
import { poseCompose, poseInverse } from '../math/pose';
import { quatAngleBetween, quatFromAxisAngle, quatFromYaw, quatMultiply } from '../math/quat';
import { vec3Distance } from '../math/vec3';
import { solvePoseFix, type BodySnapshot } from './solvePoseFix';

const DEG = Math.PI / 180;
const LEVER = 0.2;

const yawPose = (yawDeg: number, x: number, y: number, z: number): Pose => ({
  position: [x, y, z],
  rotation: quatFromYaw(yawDeg * DEG),
});

const tilted = (axis: readonly [number, number, number], deg: number, yawDeg: number): Quat =>
  quatMultiply(quatFromYaw(yawDeg * DEG), quatFromAxisAngle(axis, deg * DEG));

/** A standing body: the head, a waist tracker in front of the pelvis and a tracker on each foot. */
const STANDING: BodySnapshot = {
  head: { position: [0.4, 1.65, -0.2], rotation: tilted([1, 0, 0], -10, 30) },
  trackers: {
    waist: { position: [0.43, 0.98, -0.28], rotation: tilted([1, 0, 0], 80, 25) },
    left: { position: [0.28, 0.09, -0.15], rotation: tilted([0, 0, 1], 20, 40) },
    right: { position: [0.52, 0.09, -0.27], rotation: tilted([0, 0, 1], -15, 10) },
  },
};

/** The same body moved as a whole by `bodyMove`, with the Lighthouse devices displaced by `drift` on top. */
function driftedBody(body: BodySnapshot, bodyMove: Pose, drift: Pose): BodySnapshot {
  const trackers: Record<string, Pose> = {};
  for (const [id, pose] of Object.entries(body.trackers)) trackers[id] = poseCompose(drift, poseCompose(bodyMove, pose));
  return { head: poseCompose(bodyMove, body.head), trackers };
}

function expectSamePose(actual: Pose, expected: Pose): void {
  expect(vec3Distance(actual.position, expected.position)).toBeLessThan(1e-9);
  // `acos` near 1 resolves angles no finer than about 1e-7 rad.
  expect(quatAngleBetween(actual.rotation, expected.rotation)).toBeLessThan(1e-6);
}

describe('solvePoseFix', () => {
  it('finds no fix when the body is where it was remembered', () => {
    const solution = solvePoseFix(STANDING, STANDING, LEVER);
    expect(solution?.trackerCount).toBe(3);
    expect(solution?.mismatchMm).toBeCloseTo(0, 6);
    expect(solution?.turnDeg).toBeCloseTo(0, 6);
    expect(solution?.movedMm).toBeCloseTo(0, 6);
  });

  it('undoes a drift of the Lighthouse space wherever the body stands and faces', () => {
    const bodyMove = yawPose(115, 1.2, 0, -0.7);
    const drift = yawPose(-7, 0.25, 0.03, -0.12);
    const solution = solvePoseFix(STANDING, driftedBody(STANDING, bodyMove, drift), LEVER);
    if (!solution) throw new Error('no solution');
    expectSamePose(solution.headsetFromCorrected, poseInverse(drift));
    expect(solution.mismatchMm).toBeCloseTo(0, 6);
    expect(solution.turnDeg).toBeCloseTo(7, 6);
  });

  it('is not misled by a nod of the head', () => {
    const drift = yawPose(4, -0.1, 0, 0.2);
    const now = driftedBody(STANDING, yawPose(-40, 0.3, 0, 0.5), drift);
    const nodded: BodySnapshot = { ...now, head: { ...now.head, rotation: quatMultiply(now.head.rotation, quatFromAxisAngle([1, 0, 0], 20 * DEG)) } };
    const solution = solvePoseFix(STANDING, nodded, LEVER);
    if (!solution) throw new Error('no solution');
    expectSamePose(solution.headsetFromCorrected, poseInverse(drift));
  });

  it('fits one tracker by its position and orientation', () => {
    const waistOnly: BodySnapshot = { head: STANDING.head, trackers: { waist: STANDING.trackers.waist ?? yawPose(0, 0, 0, 0) } };
    const drift = yawPose(12, 0.4, 0, 0.1);
    const solution = solvePoseFix(waistOnly, driftedBody(waistOnly, yawPose(60, -0.5, 0, 0.2), drift), LEVER);
    if (!solution) throw new Error('no solution');
    expect(solution.trackerCount).toBe(1);
    expectSamePose(solution.headsetFromCorrected, poseInverse(drift));
  });

  it('uses only the trackers both snapshots have', () => {
    const drift = yawPose(-5, 0.1, 0, 0.3);
    const now = driftedBody(STANDING, yawPose(10, 0, 0, 0), drift);
    const { left: _lost, ...rest } = now.trackers;
    const solution = solvePoseFix(STANDING, { head: now.head, trackers: { ...rest, extra: yawPose(0, 5, 1, 5) } }, LEVER);
    if (!solution) throw new Error('no solution');
    expect(solution.trackerCount).toBe(2);
    expectSamePose(solution.headsetFromCorrected, poseInverse(drift));
  });

  it('reports how far the body is from the remembered pose', () => {
    // Sitting: the pelvis and the feet are somewhere else relative to the head.
    const sitting: BodySnapshot = {
      head: STANDING.head,
      trackers: {
        waist: { position: [0.45, 0.55, -0.1], rotation: tilted([1, 0, 0], 50, 25) },
        left: { position: [0.2, 0.09, -0.6], rotation: tilted([0, 0, 1], 20, 40) },
        right: { position: [0.5, 0.09, -0.7], rotation: tilted([0, 0, 1], -15, 10) },
      },
    };
    const solution = solvePoseFix(STANDING, sitting, LEVER);
    expect(solution?.mismatchMm).toBeGreaterThan(100);
  });

  it('has no solution without a common tracker', () => {
    expect(solvePoseFix(STANDING, { head: STANDING.head, trackers: {} }, LEVER)).toBeNull();
  });
});
