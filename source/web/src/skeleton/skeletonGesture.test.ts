import { describe, expect, it } from 'vitest';
import type { MotionPreset } from '../sources/simulator/model';
import { createSimulatorSource } from '../sources/simulator/simulatorSource';
import { SessionStore } from '../state/sessionStore';
import { SkeletonGesture } from './skeletonGesture';
import { SkeletonStrain } from './skeletonStrain';

const FRAME_MS = 1000 / 60;

function setup(motion: MotionPreset) {
  let nowMs = 0;
  let tick: (() => void) | null = null;
  const source = createSimulatorSource({
    model: { motion },
    rateHz: 60,
    now: () => nowMs,
    timer: {
      schedule(callback) {
        tick = callback;
        return () => {
          tick = null;
        };
      },
    },
  });
  const store = new SessionStore();
  const skeleton = new SkeletonStrain(store);
  const gesture = new SkeletonGesture({ store, skeleton });
  store.attach(source);
  const seconds = (duration: number) => {
    for (let i = 0; i < Math.round((duration * 1000) / FRAME_MS); i++) {
      nowMs += FRAME_MS;
      tick?.();
    }
  };
  return { source, store, skeleton, gesture, seconds };
}

describe('SkeletonGesture', () => {
  it('calibrates the skeleton when both triggers are pressed twice in a T-pose', () => {
    const { source, skeleton, gesture, seconds } = setup('t-pose');
    seconds(0.5);
    expect(gesture.getSnapshot().last).toBeNull();
    source.controls.doublePressTriggers();
    seconds(0.2);
    // One press so far.
    expect(skeleton.getSnapshot().calibrated).toBe(false);
    seconds(0.5);
    expect(gesture.getSnapshot().last?.outcome).toBe('calibrated');
    expect(skeleton.getSnapshot().calibrated).toBe(true);
    expect(skeleton.getSnapshot().heightMeters).toBeCloseTo(1.75, 1);
  });

  it('does nothing to the skeleton when the body is not in a T-pose', () => {
    const { source, skeleton, gesture, seconds } = setup('stand');
    seconds(0.5);
    source.controls.doublePressTriggers();
    seconds(1);
    expect(gesture.getSnapshot().last?.outcome).toBe('not-t-pose');
    expect(skeleton.getSnapshot().calibrated).toBe(false);
  });

  it('keeps an earlier calibration when the triggers are pressed outside a T-pose', () => {
    const { source, skeleton, gesture, seconds } = setup('t-pose');
    seconds(0.5);
    source.controls.doublePressTriggers();
    seconds(1);
    source.controls.setMotion('walk');
    seconds(2);
    source.controls.doublePressTriggers();
    seconds(1);
    expect(gesture.getSnapshot().last?.outcome).toBe('not-t-pose');
    expect(skeleton.getSnapshot().calibrated).toBe(true);
  });

  it('refuses when a controller is not tracking', () => {
    const { source, skeleton, gesture, seconds } = setup('t-pose');
    seconds(0.5);
    source.controls.setDeviceTracking('controller-left', false);
    source.controls.doublePressTriggers();
    seconds(1);
    expect(gesture.getSnapshot().last).toBeNull();
    expect(skeleton.getSnapshot().calibrated).toBe(false);
  });

  it('forgets the result with the source', () => {
    const { source, store, gesture, seconds } = setup('t-pose');
    seconds(0.5);
    source.controls.doublePressTriggers();
    seconds(1);
    expect(gesture.getSnapshot().last).not.toBeNull();
    store.detach();
    expect(gesture.getSnapshot().last).toBeNull();
  });

  it('stops listening after dispose', () => {
    const { source, skeleton, gesture, seconds } = setup('t-pose');
    seconds(0.5);
    gesture.dispose();
    source.controls.doublePressTriggers();
    seconds(1);
    expect(skeleton.getSnapshot().calibrated).toBe(false);
  });
});
