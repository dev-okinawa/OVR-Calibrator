export interface PoseFixConfig {
  /**
   * How far from a device's origin its orientation counts as a point, meters. It weighs the orientations of the
   * devices against their positions when the turn is fitted.
   */
  readonly orientationLeverMeters: number;
  /** A body farther than this from the remembered pose is another pose: the fix is refused, millimeters. */
  readonly maxMismatchMm: number;
}

/** Provisional values; see the Open Items of the specification. */
export const DEFAULT_POSE_FIX_CONFIG: PoseFixConfig = {
  orientationLeverMeters: 0.2,
  maxMismatchMm: 100,
};
