import type { AgentTraceStep } from '../../shared/types';

interface SwarmTraceProps {
  trace: readonly AgentTraceStep[];
}

const MODE_LABEL: Record<AgentTraceStep['mode'], string> = {
  gemini: 'Gemini',
  fallback: 'Fallback',
  demo: 'Demo',
  cached: 'Cached',
};

/** Ordered execution trace of the four swarm agents. */
export function SwarmTrace({ trace }: SwarmTraceProps) {
  if (trace.length === 0) {
    return <p className="muted text-sm">Dispatch a mission to see the agent trace.</p>;
  }
  return (
    <ol className="grid gap-3">
      {trace.map((step, i) => (
        <li
          key={step.agent}
          className="rounded-lg border p-3"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold">
              {i + 1}. {step.agent}
            </span>
            <span className={`badge tone-${step.status}`}>{step.status}</span>
            <span className="badge tone-accent">{MODE_LABEL[step.mode]}</span>
          </div>
          <p className="muted mt-1 font-mono text-xs">
            tool <code>{step.tool}</code> · {step.durationMs} ms · tokens {step.tokens.input}/
            {step.tokens.output}
          </p>
          <p className="mt-1 text-sm">{step.summary}</p>
          {step.note && <p className="muted mt-1 text-sm italic">“{step.note}”</p>}
        </li>
      ))}
    </ol>
  );
}
