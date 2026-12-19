import type { Pose } from '../domain/types';
import { poseCompose } from '../math/pose';
import { quatNormalize } from '../math/quat';
import type { SessionStore } from '../state/sessionStore';
import type { CorrectionStage } from './correctionStage';
import { DEFAULT_POSE_FIX_CONFIG } from './poseFixConfig';
import type { PoseFixConfig } from './poseFixConfig';
import { solvePoseFix, type BodySnapshot } from './solvePoseFix';

/** A body pose the user remembered while the spaces were aligned. */
export interface RememberedPose {
  /** Given by the user; unique among the remembered poses. */
  readonly name: string;
  /** Wall-clock time it was remembered. */
  readonly rememberedAt: Date;
  /** Lighthouse trackers that were tracking then. */
  readonly trackerCount: number;
}

/** Why a pose can be neither remembered nor applied now. */
export type PoseFixBlock = 'source-unavailable' | 'replay' | 'not-calibrated' | 'headset-not-tracking' | 'no-tracker';

export interface AppliedPoseFix {
  readonly name: string;
  /** Wall-clock time it was applied. */
  readonly appliedAt: Date;
  /** Trackers the fix was fitted to. */
  readonly trackerCount: number;
  /** The turn of the correction about the vertical axis, degrees. */
  readonly turnDeg: number;
  /** Mean distance the fitted trackers moved, millimeters. */
  readonly movedMm: number;
  /** RMS distance left between the body and the remembered pose, millimeters. */
  readonly mismatchMm: number;
}

export type PoseFixFailure =
  | { readonly reason: 'blocked' | 'unknown-pose' | 'trackers-not-tracking' }
  | { readonly reason: 'mismatch'; readonly mismatchMm: number; readonly limitMm: number };

export type PoseFixOutcome =
  | { readonly ok: true; readonly applied: AppliedPoseFix }
  | { readonly ok: false; readonly failure: PoseFixFailure };

export interface PoseFixSnapshot {
  /** In the order they were first remembered. */
  readonly poses: readonly RememberedPose[];
  readonly blocked: PoseFixBlock | null;
  /** The last fix applied under the current alignment. */
  readonly applied: AppliedPoseFix | null;
}

export interface PoseFixDeps {
  readonly store: SessionStore;
  readonly stage: CorrectionStage;
  readonly config?: PoseFixConfig;
  readonly now?: () => Date;
}

interface Entry {
  readonly pose: RememberedPose;
  readonly body: BodySnapshot;
}

/**
 * Remembered body poses and the fix they give: the user remembers a pose while the spaces are aligned, and later,
 * in that pose again, applies it; the correction is replaced so that the trackers are back where the pose had them
 * relative to the head. It owns no UI. The poses belong to one alignment: a calibration result, its removal or a
 * new source drops them.
 */
export class PoseFixController {
  private readonly store: SessionStore;
  private readonly stage: CorrectionStage;
  private readonly config: PoseFixConfig;
  private readonly now: () => Date;

  private entries: readonly Entry[] = [];
  private applied: AppliedPoseFix | null = null;
  private alignment: number;
  private snapshot: PoseFixSnapshot;
  private readonly listeners = new Set<() => void>();
  private readonly unsubscribe: readonly (() => void)[];

  constructor(deps: PoseFixDeps) {
    this.store = deps.store;
    this.stage = deps.stage;
    this.config = deps.config ?? DEFAULT_POSE_FIX_CONFIG;
    this.now = deps.now ?? (() => new Date());
    this.alignment = this.stage.getSnapshot().alignment;
    this.snapshot = { poses: [], blocked: this.computeBlock(), applied: null };
    this.unsubscribe = [this.stage.subscribe(() => this.onChange()), this.store.subscribe(() => this.onChange())];
  }

  readonly getSnapshot = (): PoseFixSnapshot => this.snapshot;

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  /** Remembers the body as it is now under `name`; a pose of that name is replaced. False when blocked. */
  remember(name: string): boolean {
    const body = this.snapshot.blocked === null ? this.bodyNow() : null;
    if (!body) return false;
    const entry: Entry = { pose: { name, rememberedAt: this.now(), trackerCount: Object.keys(body.trackers).length }, body };
    const index = this.entries.findIndex((existing) => existing.pose.name === name);
    this.entries = index < 0 ? [...this.entries, entry] : this.entries.map((existing, at) => (at === index ? entry : existing));
    this.publish();
    return true;
  }

  /** Replaces the correction from the body as it is now, taken to be in the pose `name` again. */
  apply(name: string): PoseFixOutcome {
    const entry = this.entries.find((existing) => existing.pose.name === name);
    if (!entry) return { ok: false, failure: { reason: 'unknown-pose' } };
    const correction = this.stage.getSnapshot().headsetFromLighthouse;
    const body = this.snapshot.blocked === null ? this.bodyNow() : null;
    if (!body || !correction) return { ok: false, failure: { reason: 'blocked' } };

    const solution = solvePoseFix(entry.body, body, this.config.orientationLeverMeters);
    if (!solution) return { ok: false, failure: { reason: 'trackers-not-tracking' } };
    if (solution.mismatchMm > this.config.maxMismatchMm) {
      return { ok: false, failure: { reason: 'mismatch', mismatchMm: solution.mismatchMm, limitMm: this.config.maxMismatchMm } };
    }

    const composed = poseCompose(solution.headsetFromCorrected, correction);
    const headsetFromLighthouse: Pose = { position: composed.position, rotation: quatNormalize(composed.rotation) };
    if (!this.stage.adjust(headsetFromLighthouse)) return { ok: false, failure: { reason: 'blocked' } };

    const applied: AppliedPoseFix = {
      name,
      appliedAt: this.now(),
      trackerCount: solution.trackerCount,
      turnDeg: solution.turnDeg,
      movedMm: solution.movedMm,
      mismatchMm: solution.mismatchMm,
    };
    this.applied = applied;
    this.publish();
    return { ok: true, applied };
  }

  remove(name: string): void {
    if (!this.entries.some((entry) => entry.pose.name === name)) return;
    this.entries = this.entries.filter((entry) => entry.pose.name !== name);
    this.publish();
  }

  dispose(): void {
    for (const stop of this.unsubscribe) stop();
    this.listeners.clear();
  }

  private onChange(): void {
    const alignment = this.stage.getSnapshot().alignment;
    const sourceGone = this.store.getSnapshot().session === null;
    if (alignment !== this.alignment || sourceGone) {
      // The poses were remembered under another alignment, or with the devices of another source.
      this.alignment = alignment;
      if (this.entries.length > 0 || this.applied) {
        this.entries = [];
        this.applied = null;
        this.publish();
        return;
      }
    }
    if (this.computeBlock() !== this.snapshot.blocked) this.publish();
  }

  /** The head and the Lighthouse trackers that are tracking in the latest frame; null without the head or any tracker. */
  private bodyNow(): BodySnapshot | null {
    const frame = this.store.frame;
    const session = this.store.getSnapshot().session;
    if (!frame || !session) return null;
    let head: Pose | null = null;
    const trackers: Record<string, Pose> = {};
    for (const sample of frame.devices) {
      if (sample.state !== 'tracking' || !sample.pose) continue;
      const info = session.devices.find((device) => device.id === sample.id);
      if (info?.role === 'headset') head = sample.pose;
      else if (info?.role === 'tracker' && info.trackingSystem === 'lighthouse') trackers[sample.id] = sample.pose;
    }
    return head && Object.keys(trackers).length > 0 ? { head, trackers } : null;
  }

  private computeBlock(): PoseFixBlock | null {
    const store = this.store.getSnapshot();
    if (store.session === null || store.status?.state === 'unavailable') return 'source-unavailable';
    if (store.sourceKind === 'replay') return 'replay';
    if (this.stage.getSnapshot().headsetFromLighthouse === null) return 'not-calibrated';
    const tracking = store.session.devices.filter((device) => store.deviceStates[device.id] === 'tracking');
    if (!tracking.some((device) => device.role === 'headset')) return 'headset-not-tracking';
    if (!tracking.some((device) => device.role === 'tracker' && device.trackingSystem === 'lighthouse')) return 'no-tracker';
    return null;
  }

  private publish(): void {
    const poses = this.entries.map((entry) => entry.pose);
    const same = poses.length === this.snapshot.poses.length && poses.every((pose, index) => pose === this.snapshot.poses[index]);
    this.snapshot = { poses: same ? this.snapshot.poses : poses, blocked: this.computeBlock(), applied: this.applied };
    for (const listener of [...this.listeners]) listener();
  }
}
