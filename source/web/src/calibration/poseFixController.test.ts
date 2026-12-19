import { describe, expect, it } from 'vitest';
import type { Pose } from '../domain/types';
import { quatAngleBetween } from '../math/quat';
import { vec3Distance } from '../math/vec3';
import { DEVICE_IDS } from '../sources/simulator/model';
import { createSimulatorSource } from '../sources/simulator/simulatorSource';
import type { PoseSource } from '../sources/source';
import { SessionStore } from '../state/sessionStore';
import { CorrectionStage } from './correctionStage';
import { PoseFixController } from './poseFixController';

const FRAME_MS = 1000 / 60;
const TRACKERS = [DEVICE_IDS.trackerWaist, DEVICE_IDS.trackerLeftFoot, DEVICE_IDS.trackerRightFoot];

function setup() {
  let nowMs = 0;
  let tick: (() => void) | null = null;
  const source = createSimulatorSource({
    model: { lighthouseOffset: { yawDeg: 8, offsetMm: 300 } },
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
  const stage = new CorrectionStage();
  const at = new Date('2026-01-01T00:00:00Z');
  const controller = new PoseFixController({ store, stage, now: () => at });
  store.attach(stage.wrap(source));

  const seconds = (duration: number) => {
    for (let i = 0; i < Math.round((duration * 1000) / FRAME_MS); i++) {
      nowMs += FRAME_MS;
      tick?.();
    }
  };
  /** Stands in for the initial calibration: applies the true correction. */
  const calibrate = () => stage.apply(source.controls.getTrueMisalignment());
  return { source, store, stage, controller, seconds, calibrate, at };
}

function differenceFrom(truth: Pose, applied: Pose | null): { degrees: number; millimeters: number } {
  if (!applied) throw new Error('no correction');
  return {
    degrees: (quatAngleBetween(applied.rotation, truth.rotation) * 180) / Math.PI,
    millimeters: vec3Distance(applied.position, truth.position) * 1000,
  };
}

describe('PoseFixController', () => {
  it('is blocked until the spaces are calibrated', () => {
    const { controller, seconds, calibrate } = setup();
    seconds(0.1);
    expect(controller.getSnapshot().blocked).toBe('not-calibrated');
    expect(controller.remember('Standing')).toBe(false);
    calibrate();
    expect(controller.getSnapshot().blocked).toBeNull();
  });

  it('remembers a pose with the trackers that are tracking', () => {
    const { controller, seconds, calibrate, at } = setup();
    seconds(0.1);
    calibrate();
    seconds(0.1);
    expect(controller.remember('Standing')).toBe(true);
    expect(controller.getSnapshot().poses).toEqual([{ name: 'Standing', rememberedAt: at, trackerCount: 3 }]);
  });

  it('brings the correction back to the truth after a jump of the headset space', () => {
    const { controller, source, stage, seconds, calibrate } = setup();
    seconds(0.1);
    calibrate();
    seconds(0.5);
    controller.remember('Standing');
    const alignment = stage.getSnapshot().alignment;

    source.controls.jump({ yawDeg: 12, offsetMm: 250 });
    seconds(2);
    const before = differenceFrom(source.controls.getTrueMisalignment(), stage.getSnapshot().headsetFromLighthouse);
    expect(before.degrees).toBeGreaterThan(11);

    const outcome = controller.apply('Standing');
    if (!outcome.ok) throw new Error(outcome.failure.reason);
    const after = differenceFrom(source.controls.getTrueMisalignment(), stage.getSnapshot().headsetFromLighthouse);
    expect(after.degrees).toBeLessThan(0.5);
    expect(after.millimeters).toBeLessThan(10);
    expect(outcome.applied.turnDeg).toBeCloseTo(12, 0);
    expect(controller.getSnapshot().applied).toBe(outcome.applied);
    // The same alignment: what was measured under it, and the poses, stay.
    expect(stage.getSnapshot().alignment).toBe(alignment);
    expect(controller.getSnapshot().poses).toHaveLength(1);
  });

  it('fits the trackers that still track', () => {
    const { controller, source, stage, seconds, calibrate } = setup();
    seconds(0.1);
    calibrate();
    seconds(0.5);
    controller.remember('Standing');
    source.controls.jump({ yawDeg: -6, offsetMm: 150 });
    source.controls.setDeviceTracking(DEVICE_IDS.trackerWaist, false);
    seconds(1);

    const outcome = controller.apply('Standing');
    if (!outcome.ok) throw new Error(outcome.failure.reason);
    expect(outcome.applied.trackerCount).toBe(2);
    const after = differenceFrom(source.controls.getTrueMisalignment(), stage.getSnapshot().headsetFromLighthouse);
    expect(after.degrees).toBeLessThan(0.5);
    expect(after.millimeters).toBeLessThan(10);
  });

  it('refuses a body that is in another pose and keeps the correction', () => {
    const { controller, source, stage, seconds, calibrate } = setup();
    seconds(0.1);
    calibrate();
    seconds(0.5);
    controller.remember('Standing');
    const correction = stage.getSnapshot().headsetFromLighthouse;

    // The bottom of a squat: the pelvis is down between the feet.
    source.controls.setMotion('squat');
    seconds(1.5);
    const outcome = controller.apply('Standing');
    expect(outcome.ok).toBe(false);
    if (outcome.ok) return;
    expect(outcome.failure.reason).toBe('mismatch');
    expect(stage.getSnapshot().headsetFromLighthouse).toBe(correction);
    expect(controller.getSnapshot().applied).toBeNull();
  });

  it('is blocked while no tracker or the headset is tracking', () => {
    const { controller, source, seconds, calibrate } = setup();
    seconds(0.1);
    calibrate();
    controller.remember('Standing');
    for (const id of TRACKERS) source.controls.setDeviceTracking(id, false);
    seconds(0.1);
    expect(controller.getSnapshot().blocked).toBe('no-tracker');
    expect(controller.apply('Standing')).toEqual({ ok: false, failure: { reason: 'blocked' } });

    for (const id of TRACKERS) source.controls.setDeviceTracking(id, true);
    source.controls.setDeviceTracking(DEVICE_IDS.headset, false);
    seconds(0.1);
    expect(controller.getSnapshot().blocked).toBe('headset-not-tracking');
  });

  it('replaces a pose remembered again under the same name, and removes one', () => {
    const { controller, source, seconds, calibrate } = setup();
    seconds(0.1);
    calibrate();
    seconds(0.1);
    controller.remember('Standing');
    controller.remember('Sitting');
    source.controls.setDeviceTracking(DEVICE_IDS.trackerWaist, false);
    seconds(0.1);
    controller.remember('Standing');
    expect(controller.getSnapshot().poses.map((pose) => [pose.name, pose.trackerCount])).toEqual([
      ['Standing', 2],
      ['Sitting', 3],
    ]);
    controller.remove('Standing');
    expect(controller.getSnapshot().poses.map((pose) => pose.name)).toEqual(['Sitting']);
    expect(controller.apply('Standing')).toEqual({ ok: false, failure: { reason: 'unknown-pose' } });
  });

  it('drops the poses when a calibration result is applied or removed, and with the source', () => {
    const { controller, source, store, stage, seconds, calibrate } = setup();
    seconds(0.1);
    calibrate();
    seconds(0.1);
    controller.remember('Standing');
    stage.apply({ ...source.controls.getTrueMisalignment() });
    expect(controller.getSnapshot().poses).toEqual([]);

    controller.remember('Standing');
    stage.clear();
    expect(controller.getSnapshot().poses).toEqual([]);
    expect(controller.getSnapshot().blocked).toBe('not-calibrated');

    calibrate();
    seconds(0.1);
    controller.remember('Standing');
    store.detach();
    expect(controller.getSnapshot().poses).toEqual([]);
    expect(controller.getSnapshot().blocked).toBe('source-unavailable');
  });

  it('is blocked on a replay', () => {
    const store = new SessionStore();
    const stage = new CorrectionStage();
    const controller = new PoseFixController({ store, stage });
    const replay: PoseSource = {
      kind: 'replay',
      start: (listener) => listener.onSession({ devices: [], playAreas: [], floorHeight: 0 }),
      stop: () => undefined,
    };
    store.attach(stage.wrap(replay));
    expect(controller.getSnapshot().blocked).toBe('replay');
  });
});
