import { describe, expect, it } from 'vitest';
import { createDoublePressDetector } from './doublePressDetector';

const CONFIG = { minPressGapSeconds: 0.1, maxPressGapSeconds: 1 };

/** Feeds `[time, pressed]` steps and returns the times at which the detector fired. */
function fired(steps: readonly (readonly [number, boolean])[]): number[] {
  const detect = createDoublePressDetector(CONFIG);
  return steps.filter(([time, pressed]) => detect(time, pressed)).map(([time]) => time);
}

describe('createDoublePressDetector', () => {
  it('fires when the second press starts', () => {
    expect(fired([[0, true], [0.1, false], [0.4, true], [0.5, false]])).toEqual([0.4]);
  });

  it('does not fire on one press, however long it is held', () => {
    expect(fired([[0, true], [0.5, true], [2, true], [2.1, false]])).toEqual([]);
  });

  it('does not fire when the second press comes too late, and takes it as a first press', () => {
    expect(fired([[0, true], [0.1, false], [1.5, true], [1.6, false], [2, true]])).toEqual([2]);
  });

  it('takes a bounce of one press as the same press', () => {
    expect(fired([[0, true], [0.02, false], [0.04, true], [0.2, false]])).toEqual([]);
    expect(fired([[0, true], [0.02, false], [0.04, true], [0.2, false], [0.5, true]])).toEqual([0.5]);
  });

  it('needs two more presses after it fired', () => {
    expect(fired([[0, true], [0.1, false], [0.4, true], [0.5, false], [0.8, true], [0.9, false], [1.2, true]])).toEqual([0.4, 1.2]);
  });

  it('starts a new pair when time starts again', () => {
    expect(fired([[50, true], [50.1, false], [0.2, true], [0.3, false], [0.6, true]])).toEqual([0.6]);
  });
});
