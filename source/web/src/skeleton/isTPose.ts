import type { BodyDevices } from './calibration';
import type { SkeletonGestureConfig } from './skeletonGestureConfig';

const DEG = Math.PI / 180;

/**
 * Whether the head and the hands are where a T-pose puts them: both arms stretched out to the sides at shoulder
 * height. Poses are `worldFromDevice` of the headset's tracking system. False when the head or a hand is not tracking.
 */
export function isTPose(devices: BodyDevices, config: SkeletonGestureConfig): boolean {
  const head = devices.head;
  const left = devices['left-hand'];
  const right = devices['right-hand'];
  if (!head || !left || !right) return false;

  // Horizontal direction and length of each arm, from the head.
  const arms = [left, right].map((hand) => {
    const x = hand.position[0] - head.position[0];
    const z = hand.position[2] - head.position[2];
    return { x, z, reach: Math.hypot(x, z), drop: head.position[1] - hand.position[1] };
  });
  for (const arm of arms) {
    if (arm.reach < config.minHandReachMeters) return false;
    if (Math.abs(arm.drop - config.shoulderBelowHeadMeters) > config.handHeightToleranceMeters) return false;
  }
  const [a, b] = arms;
  if (!a || !b) return false;
  const cosine = (a.x * b.x + a.z * b.z) / (a.reach * b.reach);
  return cosine <= Math.cos(config.minArmSpreadDeg * DEG);
}
