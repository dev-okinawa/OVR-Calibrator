import { formatDegrees, formatMillimeters, type UiFloatingPanel, type UiTextField } from '@ai-designer/ui';
import { useRef, useState, useSyncExternalStore, type Ref } from 'react';
import { formatTimeOfDay } from './formatAgo';
import type { PoseFixBlock, PoseFixController, PoseFixFailure } from './poseFixController';
import styles from './PoseFixPanel.module.css';

export interface PoseFixPanelProps {
  readonly poseFix: PoseFixController;
  readonly onAnnounce: (text: string) => void;
  readonly onClose: () => void;
  readonly panelRef?: Ref<UiFloatingPanel>;
}

const BLOCK_TEXT: Readonly<Record<PoseFixBlock, string>> = {
  'source-unavailable': 'Poses need a running data source.',
  replay: 'A replay is not corrected. Close the replay to use poses.',
  'not-calibrated': 'Calibrate first: a pose is remembered while the spaces are aligned.',
  'headset-not-tracking': 'The headset is not tracking.',
  'no-tracker': 'No Lighthouse tracker is tracking.',
};

const trackers = (count: number): string => `${count} ${count === 1 ? 'tracker' : 'trackers'}`;

function failureText(name: string, failure: PoseFixFailure): string {
  switch (failure.reason) {
    case 'mismatch':
      return `The body is ${formatMillimeters(failure.mismatchMm)} mm from "${name}"; the limit is ${formatMillimeters(failure.limitMm)} mm. Take the pose again, or remember it anew.`;
    case 'trackers-not-tracking':
      return `None of the trackers of "${name}" is tracking.`;
    default:
      return `"${name}" cannot be applied now.`;
  }
}

/**
 * The Poses panel: remember the body pose under a name, and apply a remembered pose to bring the trackers back to
 * where it had them relative to the head.
 */
export function PoseFixPanel({ poseFix, onAnnounce, onClose, panelRef }: PoseFixPanelProps) {
  const snapshot = useSyncExternalStore(poseFix.subscribe, poseFix.getSnapshot);
  const nameRef = useRef<UiTextField>(null);
  const [nameError, setNameError] = useState('');
  const [failure, setFailure] = useState<{ readonly name: string; readonly failure: PoseFixFailure } | null>(null);
  const blocked = snapshot.blocked !== null;

  const remember = (): void => {
    const name = nameRef.current?.value.trim() ?? '';
    if (name === '') {
      setNameError('Enter a name for the pose.');
      return;
    }
    setNameError('');
    if (!poseFix.remember(name)) return;
    setFailure(null);
    if (nameRef.current) nameRef.current.value = '';
    onAnnounce(`Pose ${name} remembered`);
  };

  const apply = (name: string): void => {
    const outcome = poseFix.apply(name);
    setFailure(outcome.ok ? null : { name, failure: outcome.failure });
    if (outcome.ok) onAnnounce(`Pose ${name} applied`);
  };

  const remove = (name: string): void => {
    poseFix.remove(name);
    if (failure?.name === name) setFailure(null);
    onAnnounce(`Pose ${name} removed`);
  };

  const { applied } = snapshot;
  return (
    <ui-floating-panel ref={panelRef} slot="panel" className={styles.panel} heading="Poses" closable onui-close={onClose}>
      <div className={styles.stack}>
        <ui-text variant="small" tone="muted">
          Remember a pose right after the calibration, while the spaces are aligned. Later, in the same pose and
          looking the same way, apply it: the trackers return to where the pose had them.
        </ui-text>

        {snapshot.blocked && <ui-alert tone="neutral">{BLOCK_TEXT[snapshot.blocked]}</ui-alert>}

        <div className={styles.group}>
          <ui-text-field
            ref={nameRef}
            label="Pose name"
            placeholder="Standing"
            hint="A pose of the same name is replaced."
            error={nameError}
            disabled={blocked}
          />
          <div className={styles.row}>
            <ui-button variant="primary" disabled={blocked} onClick={remember}>
              Remember pose
            </ui-button>
          </div>
        </div>

        {failure && <ui-alert tone="critical">{failureText(failure.name, failure.failure)}</ui-alert>}
        {applied && !failure && (
          <ui-alert tone="positive" heading={`"${applied.name}" applied at ${formatTimeOfDay(applied.appliedAt)}`}>
            Turned {formatDegrees(applied.turnDeg)}°, moved {trackers(applied.trackerCount)} {formatMillimeters(applied.movedMm)} mm.
            The body was {formatMillimeters(applied.mismatchMm)} mm from the remembered pose.
          </ui-alert>
        )}

        {snapshot.poses.length > 0 ? (
          <ul className={styles.poses} aria-label="Remembered poses">
            {snapshot.poses.map((pose) => (
              <li key={pose.name} className={styles.pose}>
                <div className={styles.poseText}>
                  <ui-text truncate>{pose.name}</ui-text>
                  <ui-text variant="small" tone="muted">
                    {formatTimeOfDay(pose.rememberedAt)} · {trackers(pose.trackerCount)}
                  </ui-text>
                </div>
                <ui-button disabled={blocked} onClick={() => apply(pose.name)}>
                  Apply
                </ui-button>
                <ui-button variant="ghost" iconOnly icon="trash" label={`Remove ${pose.name}`} onClick={() => remove(pose.name)} />
              </li>
            ))}
          </ul>
        ) : (
          <ui-empty-state size="sm" icon="skeleton" heading="No pose remembered">
            Stand, sit or lie as you will later, and remember the pose.
          </ui-empty-state>
        )}
      </div>
    </ui-floating-panel>
  );
}
