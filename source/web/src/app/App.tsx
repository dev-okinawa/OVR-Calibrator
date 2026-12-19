import type { UiFloatingPanel } from '@ovr-calibrator/ui';
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { CalibrationLeaveDialog } from '../calibration/CalibrationLeaveDialog';
import { CalibrationPanel, type CalibrationDevice } from '../calibration/CalibrationPanel';
import { CalibrationRemoveDialog } from '../calibration/CalibrationRemoveDialog';
import { PoseFixPanel } from '../calibration/PoseFixPanel';
import { GraphsPanel } from '../figures/GraphsPanel';
import type { PairDevice } from '../figures/FiguresPanel';
import type { SceneLayer } from '../scene/layer';
import { SceneView, type SceneOptions } from '../scene/SceneView';
import { createLiveSource, DEFAULT_CORE_URL } from '../sources/live/liveSource';
import type { PoseSource } from '../sources/source';
import { createSimulatorPairGesture } from '../sources/simulator/simulatorPairGesture';
import { createSimulatorSource, type SimulatorSource } from '../sources/simulator/simulatorSource';
import { DeviceDock } from './DeviceDock';
import { DeviceMark } from './DeviceMark';
import { deviceViews } from '../scene/deviceView';
import { MeasurementsPanel } from './MeasurementsPanel';
import { ProductPlate } from './ProductPlate';
import { ROUTE_TITLES, type StageRoute } from './routes';
import { ScenePlates } from './ScenePlates';
import { attachSource, calibration, figures, poseFix, skeleton, skeletonGesture, skeletonLayer, store } from './services';
import { SettingsPanel, SOURCE_NAMES, type ChosenSource } from './SettingsPanel';
import { StatusChip } from './StatusChip';
import { TopTools, type ViewToggles } from './TopTools';
import { useAnnouncer } from './useAnnouncer';
import { useHashRoute } from './useHashRoute';
import styles from './stage.module.css';

type ActiveSource =
  | { readonly kind: 'live'; readonly source: PoseSource }
  | { readonly kind: 'simulated'; readonly source: SimulatorSource };

const CORE_URL: string = import.meta.env.VITE_CORE_URL ?? DEFAULT_CORE_URL;

const DEFAULT_VIEW: ViewToggles = { trails: true, bounds: true, skeleton: true, heightLines: false };
const DEFAULT_TRAIL_SECONDS = 1;

/** Demo misalignment of the simulated Lighthouse space, so that a calibration has something to correct. */
const DEMO_LIGHTHOUSE_OFFSET = { yawDeg: 8, offsetMm: 300 } as const;

const RUNNING_PHASES: readonly string[] = ['delay', 'collecting', 'paused', 'computing'];
const isCalibrationRunning = (): boolean => RUNNING_PHASES.includes(calibration.getSnapshot().phase);

const SCENE_LAYERS: readonly SceneLayer[] = [skeletonLayer];
const NO_IDS: readonly string[] = [];

const getTime = (): number | null => store.frame?.time ?? null;

export function App() {
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const figuresSnapshot = useSyncExternalStore(figures.subscribe, figures.getSnapshot);
  const skeletonSnapshot = useSyncExternalStore(skeleton.subscribe, skeleton.getSnapshot);
  const calibrationSnapshot = useSyncExternalStore(calibration.subscribe, calibration.getSnapshot);
  // What the user wanted while a calibration collects motion, until they confirm stopping it.
  const [pendingLeave, setPendingLeave] = useState<(() => void) | null>(null);
  const [removeOpen, setRemoveOpen] = useState(false);
  // The first opening of the calibration panel offers "Only observe".
  const [launched, setLaunched] = useState(true);
  const [announcement, announce] = useAnnouncer();

  const askBeforeLeaving = (proceed: () => void): void => {
    if (isCalibrationRunning()) setPendingLeave(() => proceed);
    else proceed();
  };
  const [route, navigate] = useHashRoute((from, _to, proceed) => {
    if (from !== 'calibration' || !isCalibrationRunning()) return false;
    setPendingLeave(() => proceed);
    return true;
  });

  // Opening the application starts the live connection to SteamVR.
  const [chosenSource, setChosenSource] = useState<ChosenSource>('live');
  const [active, setActive] = useState<ActiveSource | null>(null);
  // Counts source changes: panels with state of their own start afresh with each source.
  const [sourceEpoch, setSourceEpoch] = useState(0);
  const [view, setView] = useState(DEFAULT_VIEW);
  const [trailSeconds, setTrailSeconds] = useState(DEFAULT_TRAIL_SECONDS);
  const [resetViewSignal, setResetViewSignal] = useState(0);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);

  const panelRef = useRef<UiFloatingPanel>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const previousRoute = useRef(route);

  useEffect(() => {
    figures.clearPair();
    let next: ActiveSource;
    if (chosenSource === 'live') {
      next = { kind: 'live', source: createLiveSource({ url: CORE_URL }) };
      calibration.setPairGesture(null);
    } else {
      const source = createSimulatorSource({ model: { lighthouseOffset: DEMO_LIGHTHOUSE_OFFSET } });
      next = { kind: 'simulated', source };
      calibration.setPairGesture(createSimulatorPairGesture(source.controls));
    }
    attachSource(next.source);
    setActive(next);
    setSourceEpoch((epoch) => epoch + 1);
    setSelectedDeviceId(null);
    return () => {
      store.detach();
      setActive(null);
    };
  }, [chosenSource]);

  useEffect(() => skeletonLayer.setVisible(view.skeleton), [view.skeleton]);

  useEffect(() => {
    document.title = `${ROUTE_TITLES[route]} · OVR Calibrator`;
  }, [route]);

  // Opening a panel moves focus to its title; closing returns it to the control that opened the panel.
  useEffect(() => {
    const previous = previousRoute.current;
    previousRoute.current = route;
    if (previous === route) return;
    if (previous === 'calibration') setLaunched(false);
    if (route !== 'scene') {
      const panel = panelRef.current;
      void panel?.updateComplete.then(() => requestAnimationFrame(() => panel.focus()));
      return;
    }
    const opener =
      previous === 'calibration'
        ? document.querySelector<HTMLElement>('ui-dock-action')
        : openerRef.current?.isConnected
          ? openerRef.current
          : document.querySelector<HTMLElement>(`ui-button[data-open="${previous}"]`);
    requestAnimationFrame(() => opener?.focus());
  }, [route]);

  // Escape closes a panel also when focus is outside its controls; the panel's own Escape arrives as `ui-close`.
  useEffect(() => {
    if (route === 'scene') return;
    const onKeydown = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (event.composedPath().some((node) => node instanceof HTMLDialogElement)) return;
      event.preventDefault();
      navigate('scene');
    };
    window.addEventListener('keydown', onKeydown);
    return () => window.removeEventListener('keydown', onKeydown);
  }, [route, navigate]);

  const session = snapshot.session;
  const devices = useMemo(() => deviceViews(session?.devices ?? [], snapshot.deviceStates), [session, snapshot.deviceStates]);

  const highlightDeviceIds = useMemo(() => {
    const ids = figuresSnapshot.pair ? [figuresSnapshot.pair.deviceIdA, figuresSnapshot.pair.deviceIdB] : [];
    if (selectedDeviceId) ids.push(selectedDeviceId);
    // While the calibration panel is open the chosen pair is highlighted.
    if (route === 'calibration' && calibrationSnapshot.pair) {
      ids.push(calibrationSnapshot.pair.controllerId, calibrationSnapshot.pair.trackerId);
    }
    return ids.length > 0 ? ids : NO_IDS;
  }, [figuresSnapshot.pair, selectedDeviceId, route, calibrationSnapshot.pair]);
  const highlightedIds = useMemo(() => new Set(highlightDeviceIds), [highlightDeviceIds]);

  const sceneOptions = useMemo<SceneOptions>(
    () => ({ showTrails: view.trails, trailSeconds, showPlayAreas: view.bounds, showHeightLines: view.heightLines }),
    [view.trails, view.bounds, view.heightLines, trailSeconds],
  );

  const pairDevices = useMemo<readonly PairDevice[]>(
    () =>
      devices
        .filter((device) => device.info.role !== 'base-station')
        .map((device) => ({
          id: device.info.id,
          name: device.shortName,
          label: device.label,
          system: device.info.trackingSystem,
          state: device.state,
          mark: <DeviceMark size="lg" device={device} />,
        })),
    [devices],
  );

  const calibrationDevices = useMemo<readonly CalibrationDevice[]>(
    () =>
      devices.map((device) => ({
        id: device.info.id,
        name: device.shortName,
        label: device.label,
        role: device.info.role,
        state: device.state,
      })),
    [devices],
  );
  const renderCalibrationMark = useCallback(
    (deviceId: string, size: 'md' | 'lg') => {
      const device = devices.find((candidate) => candidate.info.id === deviceId);
      return device ? <DeviceMark device={device} size={size} /> : null;
    },
    [devices],
  );

  const getGraphSeries = useCallback(
    () => [
      ...(figuresSnapshot.hasReference ? figures.getSeries() : []),
      ...(skeletonSnapshot.calibrated ? skeleton.getSeries() : []),
    ],
    [figuresSnapshot.hasReference, skeletonSnapshot.calibrated],
  );

  const openPanel = (target: StageRoute, opener: HTMLElement): void => {
    openerRef.current = opener;
    navigate(target);
  };

  const togglePanel = (target: StageRoute, opener: HTMLElement): void => {
    if (route === target) navigate('scene');
    else openPanel(target, opener);
  };

  const toggleDevice = (deviceId: string, selected: boolean): void =>
    setSelectedDeviceId((current) => (selected ? deviceId : current === deviceId ? null : current));

  const chooseGraphPair = (): void => {
    openerRef.current = document.querySelector<HTMLElement>('ui-button[data-open="measurements"]');
    navigate('measurements');
  };

  let graphsEmptyMessage = 'Set a reference or calibrate the skeleton to start the graphs.';
  let canChoosePair = true;
  const tracking = devices.some((device) => device.info.role !== 'base-station' && device.state === 'tracking');
  if (!tracking) {
    graphsEmptyMessage = 'Graphs start when devices are tracked.';
    canChoosePair = false;
  } else if (pairDevices.every((d) => d.system !== 'headset') || pairDevices.every((d) => d.system !== 'lighthouse')) {
    graphsEmptyMessage = 'A pair needs a device of each tracking system.';
    canChoosePair = false;
  }

  const status = snapshot.status;

  return (
    <>
      <ui-stage label="3D scene of the session" panelLabel={ROUTE_TITLES[route]} widePanelLabel="Graphs">
        <div className={styles.scene}>
          <SceneView
            store={store}
            options={sceneOptions}
            layers={SCENE_LAYERS}
            highlightDeviceIds={highlightDeviceIds}
            resetViewSignal={resetViewSignal}
            onDeviceClick={(deviceId) => toggleDevice(deviceId, deviceId !== selectedDeviceId)}
          />
          <ScenePlates
            sourceKind={snapshot.sourceKind}
            status={status}
            noDevices={session !== null && session.devices.length === 0}
            onOpenSettings={(opener) => openPanel('settings', opener)}
          />
        </div>

        <ProductPlate />
        <StatusChip
          calibration={calibrationSnapshot.result}
          drift={figuresSnapshot}
          sourceKind={snapshot.sourceKind}
          sourceStatus={status}
          onOpen={openPanel}
        />
        <TopTools
          view={view}
          onViewChange={(key, value) => setView((current) => ({ ...current, [key]: value }))}
          route={route}
          onTogglePanel={togglePanel}
        />

        {route === 'calibration' && (
          <CalibrationPanel
            calibration={calibration}
            devices={calibrationDevices}
            renderMark={renderCalibrationMark}
            launch={launched && calibrationSnapshot.result === null}
            onClose={() => navigate('scene')}
            onObserve={() => navigate('scene')}
            onDone={(outcome) => {
              announce(
                outcome.referenceApplied || outcome.skeletonApplied ? 'Calibration done. Options applied' : 'Calibration done',
              );
              navigate('scene');
            }}
            onRequestLeave={askBeforeLeaving}
            onAnnounce={announce}
            panelRef={panelRef}
          />
        )}
        {route === 'poses' && (
          <PoseFixPanel key={sourceEpoch} panelRef={panelRef} poseFix={poseFix} onAnnounce={announce} onClose={() => navigate('scene')} />
        )}
        {route === 'measurements' && (
          <MeasurementsPanel
            key={sourceEpoch}
            panelRef={panelRef}
            figures={figures}
            skeleton={skeleton}
            skeletonGesture={skeletonGesture}
            devices={pairDevices}
            getTime={getTime}
            onAnnounce={announce}
            onClose={() => navigate('scene')}
          />
        )}
        {route === 'settings' && (
          <SettingsPanel
            panelRef={panelRef}
            simulatorControls={active?.kind === 'simulated' ? active.source.controls : null}
            source={chosenSource}
            onSourceChange={(next) =>
              askBeforeLeaving(() => {
                setChosenSource(next);
                announce(`Source: ${SOURCE_NAMES[next]}`);
              })
            }
            trailsOn={view.trails}
            trailSeconds={trailSeconds}
            onTrailSeconds={setTrailSeconds}
            calibrated={calibrationSnapshot.result !== null}
            onRemoveCalibration={() => setRemoveOpen(true)}
            onResetView={() => setResetViewSignal((signal) => signal + 1)}
            onClose={() => navigate('scene')}
          />
        )}
        {route === 'graphs' && (
          <GraphsPanel
            panelRef={panelRef}
            getSeries={getGraphSeries}
            getTime={getTime}
            emptyMessage={graphsEmptyMessage}
            onChoosePair={canChoosePair ? chooseGraphPair : null}
            onClose={() => navigate('scene')}
          />
        )}


        <DeviceDock
          devices={devices}
          highlightedIds={highlightedIds}
          onSelect={toggleDevice}
          calibrated={calibrationSnapshot.result !== null}
          onCalibrate={(opener) => openPanel('calibration', opener)}
        />
      </ui-stage>

      <CalibrationLeaveDialog
        open={pendingLeave !== null}
        onKeep={() => {
          setPendingLeave(null);
          requestAnimationFrame(() => document.querySelector<HTMLElement>('[data-cancel]')?.focus());
        }}
        onStop={() => {
          const proceed = pendingLeave;
          setPendingLeave(null);
          calibration.cancel();
          proceed?.();
        }}
      />
      <CalibrationRemoveDialog
        open={removeOpen}
        onKeep={() => setRemoveOpen(false)}
        onRemove={() => {
          setRemoveOpen(false);
          calibration.remove();
          announce('Calibration removed');
          requestAnimationFrame(() => panelRef.current?.focus());
        }}
      />
      <div className={styles.visuallyHidden} role="status" aria-live="polite">
        {announcement}
      </div>
    </>
  );
}
