/** PROVISIONAL values: they come from the simulator and wait for a session on VR hardware (open item Q5 of the design). */
export interface SkeletonGestureConfig {
  /** The second press of both triggers must start at least this long after the first, seconds; shorter is one bouncing press. */
  readonly minPressGapSeconds: number;
  /** The second press of both triggers must start at most this long after the first, seconds. */
  readonly maxPressGapSeconds: number;
  /** T-pose: each hand is at least this far from the head horizontally, meters. */
  readonly minHandReachMeters: number;
  /** T-pose: how far the shoulders, and so the hands, are below the headset, meters. */
  readonly shoulderBelowHeadMeters: number;
  /** T-pose: how far a hand may be above or below shoulder height, meters. */
  readonly handHeightToleranceMeters: number;
  /** T-pose: the least angle between the two arms seen from above, degrees; 180 is a straight line through the head. */
  readonly minArmSpreadDeg: number;
}

export const DEFAULT_SKELETON_GESTURE_CONFIG: SkeletonGestureConfig = {
  minPressGapSeconds: 0.1,
  maxPressGapSeconds: 1,
  minHandReachMeters: 0.5,
  shoulderBelowHeadMeters: 0.25,
  handHeightToleranceMeters: 0.25,
  minArmSpreadDeg: 150,
};
