import { DEMO_SCENARIOS } from '../../shared/demoScenarios';
import { StatusBadge } from '../components/StatusBadge';
import { useHealthStatus } from '../hooks/useHealthStatus';

export function HomeView() {
  const status = useHealthStatus();

  return (
    <section className="mx-auto max-w-3xl p-6">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">PromptWars PS 02</h1>
        <StatusBadge label={status} />
      </header>
      <p className="text-sm text-slate-600">
        Project skeleton initialized. Loaded {DEMO_SCENARIOS.length} baseline scenario.
      </p>
    </section>
  );
}
