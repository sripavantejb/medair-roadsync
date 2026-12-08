import type { MedicalKit, MissionManifest, Scenario } from '../../shared/types';
import { downloadText, manifestToMarkdown } from '../lib/exportManifest';

interface ManifestPanelProps {
  manifest: MissionManifest;
  scenario: Scenario;
}

function KitTable({
  caption,
  kits,
  nameOf,
}: {
  caption: string;
  kits: readonly MedicalKit[];
  nameOf: (id: string) => string;
}) {
  return (
    <table className="data-table mt-3">
      <caption className="mb-1 text-left text-sm font-semibold">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">SKU</th>
          <th scope="col">Item</th>
          <th scope="col">kg</th>
          <th scope="col">Urgency</th>
          <th scope="col">Destination</th>
        </tr>
      </thead>
      <tbody>
        {kits.length === 0 ? (
          <tr>
            <td colSpan={5} className="muted">
              None
            </td>
          </tr>
        ) : (
          kits.map((k) => (
            <tr key={k.sku + k.destinationId}>
              <td className="font-mono">{k.sku}</td>
              <td>{k.name}</td>
              <td>{k.weightKg}</td>
              <td>{k.clinicalUrgency}</td>
              <td>{nameOf(k.destinationId)}</td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}

/** Mission manifest: telemetry, knapsack allocation, and JSON/Markdown export. */
export function ManifestPanel({ manifest, scenario }: ManifestPanelProps) {
  const nameOf = (id: string) => scenario.nodes.find((n) => n.id === id)?.name ?? id;
  const { truck, drone, allocation } = manifest;
  const stats: [string, string][] = [
    ['Delivery mode', manifest.deliveryMode],
    ['Total ETA', manifest.totalEtaMin === null ? 'n/a' : `${manifest.totalEtaMin} min`],
    ['Handoff node', manifest.rendezvousNodeId ? nameOf(manifest.rendezvousNodeId) : '—'],
    [
      'Truck',
      truck
        ? `${truck.km} km · ${truck.etaMin} min · flood risk ${Math.round(truck.floodRisk * 100)}%`
        : 'not dispatched',
    ],
    [
      'Drone',
      `${drone.status}${drone.reason ? ` (${drone.reason})` : ''}${drone.status === 'ok' ? ` · ${drone.km} km · ${drone.flightMin} min` : ''}`,
    ],
    [
      'Battery on return',
      drone.status === 'ok'
        ? `${drone.batteryRemainingPct}% (reserve floor ${scenario.drone.reservePct}%)`
        : '—',
    ],
    [
      'Payload',
      `${allocation.totalWeightKg} / ${allocation.capacityKg} kg · urgency ${allocation.totalUrgency}`,
    ],
  ];
  const base = `${manifest.missionId}-${manifest.scenarioId}`;

  return (
    <div>
      <p className="text-sm">{manifest.briefing}</p>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        {stats.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="muted">{label}</dt>
            <dd className="font-mono">{value}</dd>
          </div>
        ))}
      </dl>
      <KitTable
        caption="Loaded kits (0/1 knapsack, max clinical urgency)"
        kits={allocation.selected}
        nameOf={nameOf}
      />
      <KitTable caption="Deferred kits" kits={allocation.deferred} nameOf={nameOf} />
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          className="btn"
          onClick={() =>
            downloadText(`${base}.json`, JSON.stringify(manifest, null, 2), 'application/json')
          }
        >
          Export JSON
        </button>
        <button
          type="button"
          className="btn"
          onClick={() =>
            downloadText(`${base}.md`, manifestToMarkdown(manifest, scenario), 'text/markdown')
          }
        >
          Export Markdown
        </button>
      </div>
    </div>
  );
}
