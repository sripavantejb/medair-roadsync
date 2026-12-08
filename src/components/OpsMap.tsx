import { useMemo } from 'react';
import { isEdgePassable } from '../../shared/core/routing';
import type { MissionManifest, RoadNode, Scenario } from '../../shared/types';
import { createProjector } from '../lib/projection';

const VIEW = { width: 640, height: 420, padding: 48 };

interface OpsMapProps {
  scenario: Scenario;
  manifest: MissionManifest | null;
  blocked: ReadonlySet<string>;
  windKmh: number;
}

const NODE_SHAPES: Record<RoadNode['kind'], string> = {
  depot: 'M-8,-8 H8 V8 H-8 Z',
  clinic: 'M-3,-9 H3 V-3 H9 V3 H3 V9 H-3 V3 H-9 V-3 H-3 Z',
  village: 'M0,-8 L8,7 H-8 Z',
  junction: 'M-4,-4 H4 V4 H-4 Z',
  perimeter: 'M0,-9 L9,0 L0,9 L-9,0 Z',
};

function edgeKey(a: string, b: string): string {
  return [a, b].sort().join('|');
}

/** Pure-SVG regional operations map: floods, roads, fleet routes, handoff node and wind. */
export function OpsMap({ scenario, manifest, blocked, windKmh }: OpsMapProps) {
  const project = useMemo(
    () =>
      createProjector(
        [
          ...scenario.nodes.map((n) => n.position),
          ...scenario.floodZones.flatMap((z) => z.polygon),
        ],
        VIEW,
      ),
    [scenario],
  );
  const byId = new Map(scenario.nodes.map((n) => [n.id, n]));
  const pt = (id: string) => project((byId.get(id) as RoadNode).position);
  const truckPath = manifest?.truck?.path ?? [];
  const truckEdges = new Set(
    truckPath.slice(1).map((id, i) => edgeKey(truckPath[i] as string, id)),
  );
  const drone = manifest?.drone;
  const droneIds =
    drone?.status === 'ok' && drone.launchNodeId
      ? [drone.launchNodeId, ...drone.stops, drone.launchNodeId]
      : [];
  const windToward = (scenario.wind.fromDeg + 180) % 360;
  const closedCount = scenario.edges.filter(
    (e) => !isEdgePassable(e, scenario.truck, blocked),
  ).length;
  const description = `${scenario.title}. ${closedCount} of ${scenario.edges.length} roads closed to trucks. Wind ${windKmh} km/h from ${scenario.wind.fromDeg} degrees. ${
    manifest ? manifest.briefing : 'No mission dispatched yet.'
  }`;

  return (
    <figure className="m-0">
      <svg
        viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
        role="img"
        aria-labelledby="map-title map-desc"
        className="h-auto w-full rounded-lg"
        style={{ background: 'var(--surface-2)' }}
      >
        <title id="map-title">Regional operations map</title>
        <desc id="map-desc">{description}</desc>
        {scenario.floodZones.map((zone) => (
          <polygon
            key={zone.id}
            points={zone.polygon.map((c) => `${project(c).x},${project(c).y}`).join(' ')}
            fill="var(--water)"
            fillOpacity={0.28}
            stroke="var(--water)"
          />
        ))}
        {scenario.edges.map((edge) => {
          const a = pt(edge.from);
          const b = pt(edge.to);
          const closed = !isEdgePassable(edge, scenario.truck, blocked);
          const onRoute = truckEdges.has(edgeKey(edge.from, edge.to));
          return (
            <line
              key={edge.id}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={
                onRoute
                  ? 'var(--truck)'
                  : closed
                    ? 'var(--danger)'
                    : edge.floodDepthM > 0
                      ? 'var(--water)'
                      : 'var(--road)'
              }
              strokeWidth={onRoute ? 6 : 3}
              strokeDasharray={closed ? '6 5' : undefined}
              strokeLinecap="round"
            />
          );
        })}
        {droneIds.length > 1 && (
          <polyline
            className="drone-corridor"
            points={droneIds.map((id) => `${pt(id).x},${pt(id).y}`).join(' ')}
            fill="none"
            stroke="var(--drone)"
            strokeWidth={3}
            strokeDasharray="8 4"
          />
        )}
        {scenario.nodes.map((node) => {
          const { x, y } = project(node.position);
          const isRendezvous = manifest?.rendezvousNodeId === node.id;
          return (
            <g key={node.id} transform={`translate(${x},${y})`}>
              {isRendezvous && <circle r={16} fill="none" stroke="var(--drone)" strokeWidth={3} />}
              <path
                d={NODE_SHAPES[node.kind]}
                fill={node.kind === 'clinic' ? 'var(--danger)' : 'var(--text)'}
                stroke="var(--surface)"
                strokeWidth={1.5}
              />
              <text
                x={12}
                y={4}
                fontSize={12}
                fill="var(--text)"
                paintOrder="stroke"
                stroke="var(--surface-2)"
                strokeWidth={3}
              >
                {node.name}
              </text>
            </g>
          );
        })}
        <g transform={`translate(${VIEW.width - 56},56)`}>
          <circle r={34} fill="var(--surface)" stroke="var(--border)" />
          <g transform={`rotate(${windToward})`}>
            <path
              d="M0,22 L0,-18 M-7,-10 L0,-20 L7,-10"
              stroke="var(--accent)"
              strokeWidth={3}
              fill="none"
            />
          </g>
          <text y={50} textAnchor="middle" fontSize={12} fill="var(--text)">
            {`Wind ${windKmh} km/h`}
          </text>
        </g>
      </svg>
      <figcaption className="muted mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <span>
          <span style={{ color: 'var(--truck)' }}>━</span> Truck route
        </span>
        <span>
          <span style={{ color: 'var(--drone)' }}>┅</span> Drone corridor / ◯ handoff
        </span>
        <span>
          <span style={{ color: 'var(--danger)' }}>╌</span> Closed road
        </span>
        <span>
          <span style={{ color: 'var(--water)' }}>━</span> Flooded, passable
        </span>
        <span>■ depot · ◆ dry perimeter · ▲ village · ✚ clinic</span>
      </figcaption>
    </figure>
  );
}
