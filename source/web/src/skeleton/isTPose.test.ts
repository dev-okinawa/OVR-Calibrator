import { describe, expect, it } from 'vitest';
import type { Pose, Vec3 } from '../domain/types';
import type { BodyDevices } from './calibration';
import { isTPose } from './isTPose';
import { DEFAULT_SKELETON_GESTURE_CONFIG as CONFIG } from './skeletonGestureConfig';

const at = (position: Vec3): Pose => ({ position, rotation: [0, 0, 0, 1] });

/** A head at eye height 1.6 m and two hands, given relative to the point on the floor under the head. */
const body = (left: Vec3, right: Vec3, center: Vec3 = [0, 0, 0]): BodyDevices => ({
  head: at([center[0], 1.6, center[2]]),
  'left-hand': at([center[0] + left[0], left[1], center[2] + left[2]]),
  'right-hand': at([center[0] + right[0], right[1], center[2] + right[2]]),
});

describe('isTPose', () => {
  it('accepts arms stretched to the sides at shoulder height, anywhere in the room', () => {
    expect(isTPose(body([-0.75, 1.38, 0], [0.75, 1.38, 0]), CONFIG)).toBe(true);
    expect(isTPose(body([-0.75, 1.38, 0], [0.75, 1.38, 0], [2, 0, -3]), CONFIG)).toBe(true);
  });

  it('accepts a body that faces another way', () => {
    expect(isTPose(body([0, 1.38, 0.75], [0, 1.38, -0.75]), CONFIG)).toBe(true);
  });

  it('refuses arms that hang down', () => {
    expect(isTPose(body([-0.24, 0.82, -0.06], [0.24, 0.82, -0.06]), CONFIG)).toBe(false);
  });

  it('refuses arms stretched forward', () => {
    expect(isTPose(body([-0.2, 1.38, -0.7], [0.2, 1.38, -0.7]), CONFIG)).toBe(false);
  });

  it('refuses arms raised above the head', () => {
    expect(isTPose(body([-0.6, 2.0, 0], [0.6, 2.0, 0]), CONFIG)).toBe(false);
  });

  it('refuses one arm out and one down', () => {
    expect(isTPose(body([-0.75, 1.38, 0], [0.24, 0.82, 0]), CONFIG)).toBe(false);
  });

  it('refuses a body with the head or a hand not tracking', () => {
    const full = body([-0.75, 1.38, 0], [0.75, 1.38, 0]);
    expect(isTPose({ 'left-hand': full['left-hand'], 'right-hand': full['right-hand'] }, CONFIG)).toBe(false);
    expect(isTPose({ head: full.head, 'left-hand': full['left-hand'] }, CONFIG)).toBe(false);
  });
});
