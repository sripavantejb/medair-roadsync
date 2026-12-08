import type { FormEvent } from 'react';
import { MAX_NOTE_LENGTH } from '../../shared/constants';
import { SCENARIOS } from '../../shared/scenarios';
import type { ScenarioId } from '../../shared/types';

export type DispatchMode = 'demo' | 'live';

interface ScenarioControlsProps {
  scenarioId: ScenarioId;
  note: string;
  mode: DispatchMode;
  liveAvailable: boolean;
  busy: boolean;
  onScenarioChange: (id: ScenarioId) => void;
  onNoteChange: (note: string) => void;
  onModeChange: (mode: DispatchMode) => void;
  onDispatch: () => void;
}

/** Scenario presets, operator crisis note and Demo / Live AI toggle. */
export function ScenarioControls(props: ScenarioControlsProps) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onDispatch();
  };
  return (
    <form onSubmit={submit} className="grid gap-4" aria-label="Mission dispatch">
      <fieldset>
        <legend className="mb-2 font-semibold">Crisis scenario</legend>
        <div className="grid gap-2">
          {SCENARIOS.map((s) => (
            <label key={s.id} className="panel flex cursor-pointer gap-3 !p-3">
              <input
                type="radio"
                name="scenario"
                value={s.id}
                checked={props.scenarioId === s.id}
                onChange={() => props.onScenarioChange(s.id)}
              />
              <span>
                <span className="block font-semibold">{s.title}</span>
                <span className="muted block text-sm">{s.summary}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="operator-note" className="mb-1 block font-semibold">
          Operator crisis note
        </label>
        <textarea
          id="operator-note"
          className="field"
          rows={3}
          maxLength={MAX_NOTE_LENGTH}
          value={props.note}
          aria-describedby="note-help"
          onChange={(e) => props.onNoteChange(e.target.value)}
        />
        <p id="note-help" className="muted text-xs">
          Treated as untrusted context; it never changes computed routes or payloads.{' '}
          {props.note.length}/{MAX_NOTE_LENGTH} characters.
        </p>
      </div>

      <fieldset>
        <legend className="mb-2 font-semibold">Execution mode</legend>
        <div className="flex flex-wrap gap-4">
          {(['demo', 'live'] as const).map((m) => (
            <label key={m} className="flex items-center gap-2">
              <input
                type="radio"
                name="mode"
                value={m}
                checked={props.mode === m}
                onChange={() => props.onModeChange(m)}
              />
              {m === 'demo' ? 'Demo (deterministic)' : 'Live AI (Gemini)'}
            </label>
          ))}
        </div>
        {!props.liveAvailable && (
          <p className="muted mt-1 text-xs">
            No server API key configured: Live AI runs in Demo Mode.
          </p>
        )}
      </fieldset>

      <button type="submit" className="btn btn-primary justify-center" disabled={props.busy}>
        {props.busy ? 'Dispatching swarm…' : 'Dispatch swarm'}
      </button>
    </form>
  );
}
