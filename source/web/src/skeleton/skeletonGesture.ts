import type { Frame, SessionInfo } from '../domain/types';
import type { SessionStore } from '../state/sessionStore';
import { createDoublePressDetector } from './doublePressDetector';
import { isTPose } from './isTPose';
import { DEFAULT_SKELETON_GESTURE_CONFIG, type SkeletonGestureConfig } from './skeletonGestureConfig';
import type { SkeletonStrain } from './skeletonStrain';

/** What the last double press of the triggers did. */
export interface SkeletonGestureResult {
  readonly outcome: 'calibrated' | 'not-t-pose';
  /** Frame time of the second press, seconds. */
  readonly time: number;
}

export interface SkeletonGestureSnapshot {
  /** Null until the triggers are pressed twice in this session. */
  readonly last: SkeletonGestureResult | null;
}

export interface SkeletonGestureDeps {
  readonly store: SessionStore;
  /** Created before the gesture on the same store, so that its `latest` is of the frame being handled. */
  readonly skeleton: SkeletonStrain;
  readonly config?: SkeletonGestureConfig;
}

const NO_GESTURE: SkeletonGestureSnapshot = { last: null };

/**
 * Calibrates the skeleton from inside the headset: the user stands in a T-pose and presses the triggers of both
 * controllers twice. The T-pose keeps a double press made in a game from calibrating.
 */
export class SkeletonGesture {
  private readonly skeleton: SkeletonStrain;
  private readonly config: SkeletonGestureConfig;
  private readonly doublePressed: (time: number, pressed: boolean) => boolean;
  private snapshot: SkeletonGestureSnapshot = NO_GESTURE;
  private readonly listeners = new Set<() => void>();
  private readonly unsubscribeFrames: () => void;
  private readonly unsubscribeStore: () => void;

  constructor({ store, skeleton, config = DEFAULT_SKELETON_GESTURE_CONFIG }: SkeletonGestureDeps) {
    this.skeleton = skeleton;
    this.config = config;
    this.doublePressed = createDoublePressDetector(config);
    this.unsubscribeFrames = store.subscribeFrames((frame, session) => this.onFrame(frame, session));
    this.unsubscribeStore = store.subscribe(() => {
      // A new or stopped source: the result belonged to the old one.
      if (this.snapshot.last && store.getSnapshot().session === null) this.publish(NO_GESTURE);
    });
  }

  readonly getSnapshot = (): SkeletonGestureSnapshot => this.snapshot;

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  dispose(): void {
    this.unsubscribeFrames();
    this.unsubscribeStore();
    this.listeners.clear();
  }

  private onFrame(frame: Frame, session: SessionInfo): void {
    if (!this.doublePressed(frame.time, bothTriggersPressed(frame, session))) return;
    const devices = this.skeleton.latest?.devices;
    const calibrated = devices !== undefined && isTPose(devices, this.config) && this.skeleton.calibrate();
    this.publish({ last: { outcome: calibrated ? 'calibrated' : 'not-t-pose', time: frame.time } });
  }

  private publish(snapshot: SkeletonGestureSnapshot): void {
    this.snapshot = snapshot;
    for (const listener of this.listeners) listener();
  }
}

/** Whether the controllers of the left and of the right hand both have the trigger down. */
function bothTriggersPressed(frame: Frame, session: SessionInfo): boolean {
  let left = false;
  let right = false;
  for (const sample of frame.devices) {
    if (!sample.triggerPressed) continue;
    const part = session.devices.find((device) => device.id === sample.id)?.bodyPart;
    if (part === 'left-hand') left = true;
    else if (part === 'right-hand') right = true;
  }
  return left && right;
}
