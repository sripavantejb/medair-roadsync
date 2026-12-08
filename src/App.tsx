import { useCallback, useEffect, useMemo, useState } from 'react';
import { getScenario } from '../shared/scenarios';
import type { Overrides, ScenarioId } from '../shared/types';
import { AppHeader } from './components/AppHeader';
import { ManifestPanel } from './components/ManifestPanel';
import { MapControls } from './components/MapControls';
import { OpsMap } from './components/OpsMap';
import { ScenarioControls, type DispatchMode } from './components/ScenarioControls';
import { SwarmTrace } from './components/SwarmTrace';
import { useDispatch } from './hooks/useDispatch';
import { useHealth } from './hooks/useHealth';
import { useTheme } from './hooks/useTheme';

interface Plan {
  scenarioId: ScenarioId;
  overrides: Overrides;
}

const freshPlan = (scenarioId: ScenarioId): Plan => ({
  scenarioId,
  overrides: { blockedEdgeIds: [] },
});

/** MedAir & RoadSync command center. */
export function App() {
  const { theme, toggle } = useTheme();
  const health = useHealth();
  const { status, manifest, error, dispatch } = useDispatch();
  const [plan, setPlan] = useState<Plan>(() => freshPlan('monsoon-surge'));
  const [note, setNote] = useState('');
  const [mode, setMode] = useState<DispatchMode>('demo');

  const scenario = getScenario(plan.scenarioId);
  const blocked = useMemo(
    () => new Set(plan.overrides.blockedEdgeIds),
    [plan.overrides.blockedEdgeIds],
  );
  const windKmh = plan.overrides.windKmh ?? scenario.wind.speedKmh;

  const run = useCallback(
    (next: Plan) => {
      setPlan(next);
      void dispatch({ scenarioId: next.scenarioId, note, mode, overrides: next.overrides });
    },
    [dispatch, note, mode],
  );

  useEffect(() => {
    void dispatch({ scenarioId: 'monsoon-surge', mode: 'demo' });
  }, [dispatch]);

  const toggleEdge = (edgeId: string) => {
    const ids = plan.overrides.blockedEdgeIds;
    const blockedEdgeIds = ids.includes(edgeId)
      ? ids.filter((id) => id !== edgeId)
      : [...ids, edgeId];
    run({ ...plan, overrides: { ...plan.overrides, blockedEdgeIds } });
  };

  const statusText =
    status === 'loading'
      ? 'Swarm dispatching…'
      : status === 'success' && manifest
        ? `Mission ${manifest.missionId} ready: ${manifest.deliveryMode}, ETA ${manifest.totalEtaMin ?? 'n/a'} minutes (${manifest.mode} mode).`
        : '';

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to main content
      </a>
      <AppHeader theme={theme} onToggleTheme={toggle} health={health} />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto grid max-w-7xl gap-4 px-4 py-4 lg:grid-cols-[22rem_1fr]"
      >
        <section aria-labelledby="controls-heading" className="panel">
          <h2 id="controls-heading" className="mb-3 text-lg font-bold">
            Mission control
          </h2>
          <ScenarioControls
            scenarioId={plan.scenarioId}
            note={note}
            mode={mode}
            liveAvailable={health?.mode === 'live'}
            busy={status === 'loading'}
            onScenarioChange={(id) => run(freshPlan(id))}
            onNoteChange={setNote}
            onModeChange={setMode}
            onDispatch={() => run(plan)}
          />
        </section>

        <div className="grid min-w-0 gap-4">
          <p role="status" aria-live="polite" className="muted min-h-5 text-sm">
            {statusText}
          </p>
          {error && (
            <div role="alert" className="panel tone-error font-semibold">
              Dispatch failed: {error}
            </div>
          )}
          <section aria-labelledby="map-heading" className="panel">
            <h2 id="map-heading" className="mb-3 text-lg font-bold">
              Regional operations map
            </h2>
            <OpsMap scenario={scenario} manifest={manifest} blocked={blocked} windKmh={windKmh} />
            <MapControls
              scenario={scenario}
              blocked={blocked}
              windKmh={windKmh}
              onToggleEdge={toggleEdge}
              onWindChange={(w) => run({ ...plan, overrides: { ...plan.overrides, windKmh: w } })}
              onReset={() => run(freshPlan(plan.scenarioId))}
            />
          </section>
          <div className="grid gap-4 xl:grid-cols-2">
            <section aria-labelledby="trace-heading" className="panel">
              <h2 id="trace-heading" className="mb-3 text-lg font-bold">
                Multi-agent swarm trace
              </h2>
              <SwarmTrace trace={manifest?.trace ?? []} />
            </section>
            <section id="mission-manifest" aria-labelledby="manifest-heading" className="panel">
              <h2 id="manifest-heading" className="mb-3 text-lg font-bold">
                Mission manifest &amp; kit allocation
              </h2>
              {manifest ? (
                <ManifestPanel manifest={manifest} scenario={getScenario(manifest.scenarioId)} />
              ) : (
                <p className="muted text-sm">
                  {status === 'loading' ? 'Computing mission…' : 'No mission yet.'}
                </p>
              )}
            </section>
          </div>
        </div>
      </main>
      <footer className="muted mx-auto max-w-7xl px-4 pb-6 text-xs">
        All routes, ETAs, battery and payload figures are computed by deterministic engines; Gemini
        only narrates. Fictional region for demonstration.
      </footer>
    </>
  );
}
