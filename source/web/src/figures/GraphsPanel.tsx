import { formatDegrees, formatMillimeters, type UiFloatingPanel, type UiTimeChart } from '@ovr-calibrator/ui';
import { useEffect, useRef, type Ref } from 'react';
import { toMarkers, toTimeSeries, type ValueFormatters } from './chartData';
import type { ChartSeries } from './chartSeries';
import styles from './GraphsPanel.module.css';

export interface GraphsPanelProps {
  /** The lines to draw, read a few times a second; the arrays behind them are mutated as data arrives. */
  readonly getSeries: () => readonly ChartSeries[];
  /** The current session time in seconds; null before the first frame. */
  readonly getTime: () => number | null;
  /** What the chart says when there is nothing to draw. */
  readonly emptyMessage: string;
  /** Opens the pair choice; when set, the empty chart offers it as the next step. */
  readonly onChoosePair: (() => void) | null;
  readonly onClose: () => void;
  readonly panelRef?: Ref<UiFloatingPanel>;
}

/** The chart shows at least this much time, so that its first seconds do not stretch over the whole width. */
const MIN_SPAN_S = 30;
/** The series are read, compared and converted at most this often while data streams in. */
const REBUILD_INTERVAL_MS = 250;

const FORMATTERS: ValueFormatters = { millimeters: formatMillimeters, degrees: formatDegrees };

/** What a rebuild depends on, as numbers: changes when a point is added, removed or thinned. */
function signature(series: readonly ChartSeries[]): number[] {
  const numbers: number[] = [];
  for (const line of series) {
    const last = line.points[line.points.length - 1];
    numbers.push(line.points.length, line.points[0]?.time ?? NaN, last?.time ?? NaN, last?.value ?? NaN);
  }
  return numbers;
}

function sameSignature(a: readonly number[] | null, b: readonly number[]): boolean {
  // NaN marks an empty series or a gap; it equals itself here.
  return a !== null && a.length === b.length && a.every((value, index) => Object.is(value, b[index]));
}

/**
 * Distance, angle and strain on one time axis. The chart gets its data by reference on an animation frame, not
 * through React state.
 */
export function GraphsPanel({
  getSeries,
  getTime,
  emptyMessage,
  onChoosePair,
  onClose,
  panelRef,
}: GraphsPanelProps) {
  const chartRef = useRef<UiTimeChart>(null);
  // Read by the animation loop, which must not restart when the parent renders.
  const inputs = useRef({ getSeries, getTime });
  useEffect(() => {
    inputs.current = { getSeries, getTime };
  });

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    let frameId = 0;
    let lastSignature: number[] | null = null;
    let lastCheck = Number.NEGATIVE_INFINITY;

    const tick = (now: number): void => {
      if (now - lastCheck >= REBUILD_INTERVAL_MS) {
        lastCheck = now;
        const { getSeries: readSeries, getTime: readTime } = inputs.current;
        const series = readSeries();
        const next = signature(series);
        if (!sameSignature(lastSignature, next)) {
          lastSignature = next;
          chart.series = toTimeSeries(series, FORMATTERS);
          chart.markers = toMarkers(series);
          chart.domain = [0, Math.max(MIN_SPAN_S, readTime() ?? 0)];
        }
      }
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, []);

  return (
    <ui-floating-panel ref={panelRef} slot="wide-panel" heading="Graphs" eyebrow="Session so far" closable onui-close={onClose}>
      <ui-time-chart ref={chartRef} label="Session graphs" emptyMessage={emptyMessage}>
        {onChoosePair && (
          <div slot="empty" className={styles.emptyHint}>
            <ui-text variant="small" tone="muted">
              {emptyMessage}
            </ui-text>
            <ui-button size="sm" onClick={onChoosePair}>
              Choose a pair
            </ui-button>
          </div>
        )}
      </ui-time-chart>
    </ui-floating-panel>
  );
}
