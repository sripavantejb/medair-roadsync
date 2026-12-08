import type { HealthResponse } from '../../shared/types';
import type { Theme } from '../hooks/useTheme';

interface AppHeaderProps {
  theme: Theme;
  onToggleTheme: () => void;
  health: HealthResponse | null;
}

/** Banner with product name, server mode and theme toggle. */
export function AppHeader({ theme, onToggleTheme, health }: AppHeaderProps) {
  const serverLabel = health
    ? `Server ${health.mode === 'live' ? 'Live AI' : 'Demo'} · v${health.version}`
    : 'Server status unknown';
  return (
    <header
      className="border-b"
      style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div>
          <h1 className="text-xl font-bold">MedAir &amp; RoadSync</h1>
          <p className="muted text-sm">Autonomous flood-response logistics swarm · PS 02</p>
        </div>
        <nav aria-label="Utilities" className="flex items-center gap-3">
          <span className={`badge ${health ? 'tone-ok' : 'tone-warning'}`}>{serverLabel}</span>
          <a className="btn" href="#mission-manifest">
            Manifest
          </a>
          <button
            type="button"
            className="btn"
            onClick={onToggleTheme}
            aria-pressed={theme === 'light'}
          >
            Light theme
          </button>
        </nav>
      </div>
    </header>
  );
}
