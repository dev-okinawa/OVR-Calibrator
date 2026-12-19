import type { SkeletonGestureConfig } from './skeletonGestureConfig';

/**
 * Finds two presses in a row. Call the returned function for every frame with the frame time in seconds and whether
 * the button is down; it returns true on the frame where the second press starts within the gap limits of `config`.
 * A third press starts a new pair.
 */
export function createDoublePressDetector(
  config: Pick<SkeletonGestureConfig, 'minPressGapSeconds' | 'maxPressGapSeconds'>,
): (time: number, pressed: boolean) => boolean {
  let wasPressed = false;
  let firstPressTime: number | null = null;

  return (time, pressed) => {
    const started = pressed && !wasPressed;
    wasPressed = pressed;
    if (!started) return false;

    const gap = firstPressTime === null ? null : time - firstPressTime;
    if (gap !== null && gap >= config.minPressGapSeconds && gap <= config.maxPressGapSeconds) {
      firstPressTime = null;
      return true;
    }
    // A bounce of the same press keeps the first press; anything else starts a new pair.
    if (gap === null || gap < 0 || gap > config.maxPressGapSeconds) firstPressTime = time;
    return false;
  };
}
