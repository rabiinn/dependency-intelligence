import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getGraph } from "../api/client";
import { useImpact } from "../api/hooks";
import { layoutGraph, NODE_HEIGHT, NODE_WIDTH } from "../graph/layout";

type Props = {
  selected: string;
  onSelect: (serviceId: string) => void;
};

export function DependencyGraph({ selected, onSelect }: Props) {
  const { data: graph, isPending, error } = useQuery({ queryKey: ["graph"], queryFn: getGraph });
  const { data: impact } = useImpact(selected);

  const layout = useMemo(() => (graph ? layoutGraph(graph.nodes, graph.edges) : null), [graph]);

  if (isPending) return <p className="text-sm text-neutral-500">Loading graph…</p>;
  if (error) return <p className="text-sm font-medium">⚠ {error.message}</p>;
  if (!layout) return null;

  const affected = new Set(impact?.affectedServices ?? []);
  const position = new Map(layout.nodes.map((node) => [node.id, node]));

  const lines = graph.edges
    .map((edge) => {
      const from = position.get(edge.from)!;
      const to = position.get(edge.to)!;
      const active = affected.has(edge.from) && (affected.has(edge.to) || edge.to === selected);
      return {
        key: `${edge.from}->${edge.to}`,
        x1: from.x + NODE_WIDTH / 2,
        y1: from.y + NODE_HEIGHT,
        x2: to.x + NODE_WIDTH / 2,
        y2: to.y,
        active,
      };
    })
    // Draw highlighted lines last, so they are on top.
    .sort((a, b) => Number(a.active) - Number(b.active));

  return (
    <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-neutral-50 p-4">
      <div
        role="group"
        aria-label="Dependency graph. Select a service to see its blast radius."
        className="relative mx-auto"
        style={{ width: layout.width, height: layout.height }}>
        <svg aria-hidden="true" className="absolute inset-0" width={layout.width} height={layout.height}>
          <defs>
            <marker
              id="arrow-muted"
              viewBox="0 0 10 10"
              refX="10"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill="#d4d4d4" />
            </marker>
            <marker
              id="arrow-active"
              viewBox="0 0 10 10"
              refX="10"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill="#171717" />
            </marker>
          </defs>
          {lines.map((line) => (
            <line
              key={line.key}
              x1={line.x1}
              y1={line.y1}
              x2={line.x2}
              y2={line.y2}
              stroke={line.active ? "#171717" : "#d4d4d4"}
              strokeWidth={line.active ? 2 : 1}
              markerEnd={line.active ? "url(#arrow-active)" : "url(#arrow-muted)"}
            />
          ))}
        </svg>

        {layout.nodes.map((node) => {
          const isSelected = node.id === selected;
          const isAffected = affected.has(node.id);
          const look = isSelected
            ? "border-neutral-900 bg-neutral-900 text-white"
            : isAffected
              ? "border-neutral-900 bg-neutral-200 text-neutral-900"
              : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-500";
          return (
            <button
              key={node.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(node.id)}
              className={`absolute rounded-lg border-[1.5px] px-1 text-[11.5px] font-medium shadow-sm ${look}`}
              style={{ left: node.x, top: node.y, width: NODE_WIDTH, height: NODE_HEIGHT }}>
              {node.id}
            </button>
          );
        })}
      </div>
    </div>
  );
}
