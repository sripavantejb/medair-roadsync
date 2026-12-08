import type { Scenario } from '../../shared/types';

interface MapControlsProps {
  scenario: Scenario;
  blocked: ReadonlySet<string>;
  windKmh: number;
  onToggleEdge: (edgeId: string) => void;
  onWindChange: (windKmh: number) => void;
  onReset: () => void;
}

const WIND_STEP_KMH = 5;
const MAX_WIND_KMH = 150;

/** Keyboard-accessible what-if controls: block/unblock roads and adjust wind, then re-dispatch. */
export function MapControls({
  scenario,
  blocked,
  windKmh,
  onToggleEdge,
  onWindChange,
  onReset,
}: MapControlsProps) {
  const nameOf = (id: string) => scenario.nodes.find((n) => n.id === id)?.name ?? id;
  return (
    <div className="mt-4 grid gap-4 md:grid-cols-[1fr_auto]">
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">
          Road blockages (toggle to re-dispatch)
        </legend>
        <div className="flex flex-wrap gap-2">
          {scenario.edges.map((edge) => {
            const isBlocked = blocked.has(edge.id);
            return (
              <button
                key={edge.id}
                type="button"
                className="btn"
                aria-pressed={isBlocked}
                onClick={() => onToggleEdge(edge.id)}
              >
                {nameOf(edge.from)} – {nameOf(edge.to)}
                {edge.impassable ? ' (flooded out)' : ''}
              </button>
            );
          })}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Wind speed</legend>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn"
            disabled={windKmh <= 0}
            onClick={() => onWindChange(Math.max(0, windKmh - WIND_STEP_KMH))}
          >
            − {WIND_STEP_KMH} km/h
          </button>
          <output aria-label="Current wind speed" className="min-w-20 text-center font-mono">
            {windKmh} km/h
          </output>
          <button
            type="button"
            className="btn"
            disabled={windKmh >= MAX_WIND_KMH}
            onClick={() => onWindChange(Math.min(MAX_WIND_KMH, windKmh + WIND_STEP_KMH))}
          >
            + {WIND_STEP_KMH} km/h
          </button>
        </div>
        <p className="muted mt-1 text-xs">Drone ceiling: {scenario.drone.maxWindKmh} km/h</p>
        <button type="button" className="btn mt-2" onClick={onReset}>
          Reset what-if changes
        </button>
      </fieldset>
    </div>
  );
}
