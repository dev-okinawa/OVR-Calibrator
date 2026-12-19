import type { Pose, Vec3 } from '../domain/types';
import { poseCompose, poseTransformPoint } from '../math/pose';
import { quatFromYaw, quatRotateVec3 } from '../math/quat';
import { vec3Add, vec3Distance, vec3Scale, vec3Sub } from '../math/vec3';

/**
 * The devices that connect the two tracking systems through the body, at one moment. Every pose is
 * `headsetFromDevice`: the Lighthouse poses are the corrected ones.
 */
export interface BodySnapshot {
  readonly head: Pose;
  /** Lighthouse trackers that were tracking, by device id. */
  readonly trackers: Readonly<Record<string, Pose>>;
}

export interface PoseFixSolution {
  /** Maps a point of the Lighthouse space as it is corrected now into the headset's space. Yaw and translation. */
  readonly headsetFromCorrected: Pose;
  /** Trackers present in both snapshots; only they are fitted. */
  readonly trackerCount: number;
  /** RMS distance left between the body now and the remembered pose after the fix, millimeters. */
  readonly mismatchMm: number;
  /** The turn of the fix about the vertical axis, degrees; counter-clockwise seen from above is positive. */
  readonly turnDeg: number;
  /** Mean distance the fix moves the fitted trackers, millimeters. */
  readonly movedMm: number;
}

const LOCAL_AXES: readonly Vec3[] = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

/** The arms of a device: its three local axes scaled to `lever`, in the space of the pose. */
function arms(pose: Pose, lever: number): readonly Vec3[] {
  return LOCAL_AXES.map((axis) => quatRotateVec3(pose.rotation, vec3Scale(axis, lever)));
}

function centroid(poses: readonly Pose[]): Vec3 {
  let sum: Vec3 = [0, 0, 0];
  for (const pose of poses) sum = vec3Add(sum, pose.position);
  return vec3Scale(sum, 1 / poses.length);
}

interface YawFit {
  readonly toFromFrom: Pose;
  readonly yaw: number;
  readonly rmsMeters: number;
}

/**
 * The rotation about the vertical axis and the translation that bring the poses `from` closest to the poses `to`,
 * pair by pair. The turn is fitted to the positions about their centroid and to the arms of every device, so one
 * device is enough; the translation joins the centroids of the positions. `from` and `to` have the same length ≥ 1.
 */
function fitYawTranslation(from: readonly Pose[], to: readonly Pose[], lever: number): YawFit {
  const fromCenter = centroid(from);
  const toCenter = centroid(to);
  let sin = 0;
  let cos = 0;
  const accumulate = (a: Vec3, b: Vec3): void => {
    sin += a[2] * b[0] - a[0] * b[2];
    cos += a[0] * b[0] + a[2] * b[2];
  };
  from.forEach((fromPose, index) => {
    const toPose = to[index];
    if (!toPose) return;
    accumulate(vec3Sub(fromPose.position, fromCenter), vec3Sub(toPose.position, toCenter));
    const toArms = arms(toPose, lever);
    arms(fromPose, lever).forEach((arm, axis) => accumulate(arm, toArms[axis] ?? arm));
  });
  const yaw = Math.atan2(sin, cos);
  const rotation = quatFromYaw(yaw);
  const toFromFrom: Pose = { position: vec3Sub(toCenter, quatRotateVec3(rotation, fromCenter)), rotation };

  let squares = 0;
  let points = 0;
  from.forEach((fromPose, index) => {
    const toPose = to[index];
    if (!toPose) return;
    const moved = poseCompose(toFromFrom, fromPose);
    squares += vec3Distance(moved.position, toPose.position) ** 2;
    const toArms = arms(toPose, lever);
    arms(moved, lever).forEach((arm, axis) => {
      squares += vec3Distance(arm, toArms[axis] ?? arm) ** 2;
    });
    points += 1 + LOCAL_AXES.length;
  });
  return { toFromFrom, yaw, rmsMeters: Math.sqrt(squares / points) };
}

/**
 * The correction of the correction that puts the trackers back where the remembered pose had them relative to the
 * head. The body is taken to be in the remembered pose again, anywhere in the room and facing anywhere: the head
 * says how the body moved as a whole, and the trackers are fitted to where that puts them.
 * Null when no tracker is in both snapshots. `leverMeters` is `PoseFixConfig.orientationLeverMeters`.
 */
export function solvePoseFix(remembered: BodySnapshot, now: BodySnapshot, leverMeters: number): PoseFixSolution | null {
  const ids = Object.keys(remembered.trackers).filter((id) => now.trackers[id] !== undefined);
  if (ids.length === 0) return null;

  // How the body moved as a whole since it was remembered, in the headset's space.
  const nowFromRemembered = fitYawTranslation([remembered.head], [now.head], leverMeters).toFromFrom;

  const current: Pose[] = [];
  const expected: Pose[] = [];
  for (const id of ids) {
    const nowPose = now.trackers[id];
    const rememberedPose = remembered.trackers[id];
    if (!nowPose || !rememberedPose) continue;
    current.push(nowPose);
    expected.push(poseCompose(nowFromRemembered, rememberedPose));
  }

  const fit = fitYawTranslation(current, expected, leverMeters);
  let moved = 0;
  for (const pose of current) moved += vec3Distance(poseTransformPoint(fit.toFromFrom, pose.position), pose.position);
  return {
    headsetFromCorrected: fit.toFromFrom,
    trackerCount: current.length,
    mismatchMm: fit.rmsMeters * 1000,
    turnDeg: (fit.yaw * 180) / Math.PI,
    movedMm: (moved / current.length) * 1000,
  };
}
