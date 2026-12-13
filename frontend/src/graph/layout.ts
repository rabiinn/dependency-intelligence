import type { GraphEdge, GraphNode } from "../api/types";

export const NODE_WIDTH = 124;
export const NODE_HEIGHT = 32;
const SLOT_WIDTH = NODE_WIDTH + 16; // horizontal space reserved per node
const ROW_GAP = 34; // vertical space between rows

export type PositionedNode = { id: string; x: number; y: number }; // x, y = top-left corner

export type GraphLayout = {
  nodes: PositionedNode[];
  width: number;
  height: number;
};

/**
 * Layered layout: infrastructure at the bottom, entry points at the top,
 * every dependency arrow pointing downward.
 */
export function layoutGraph(nodes: GraphNode[], edges: GraphEdge[]): GraphLayout {
  const dependenciesOf = new Map<string, string[]>();
  const dependentsOf = new Map<string, string[]>();
  for (const node of nodes) {
    dependenciesOf.set(node.id, []);
    dependentsOf.set(node.id, []);
  }
  for (const edge of edges) {
    dependenciesOf.get(edge.from)?.push(edge.to);
    dependentsOf.get(edge.to)?.push(edge.from);
  }

  // 1) Height = longest chain of dependencies below a service (0 = depends on nothing).
  const heights = new Map<string, number>();
  const visiting = new Set<string>();

  function heightOf(id: string): number {
    const known = heights.get(id);
    if (known !== undefined) return known;
    if (visiting.has(id)) return 0; // guard against cycles in the data
    visiting.add(id);
    const below = (dependenciesOf.get(id) ?? []).map(heightOf);
    const height = below.length === 0 ? 0 : Math.max(...below) + 1;
    visiting.delete(id);
    heights.set(id, height);
    return height;
  }
  nodes.forEach((node) => heightOf(node.id));

  // 2) Rows: the highest services go in the top row.
  const maxHeight = Math.max(0, ...heights.values());
  const rows: string[][] = Array.from({ length: maxHeight + 1 }, () => []);
  for (const node of nodes) {
    rows[maxHeight - heights.get(node.id)!].push(node.id);
  }

  // 3) Order each row by where its dependents sit above, then spread it evenly.
  const widestRow = Math.max(1, ...rows.map((row) => row.length));
  const width = widestRow * SLOT_WIDTH;
  const centerX = new Map<string, number>();

  function averageDependentX(id: string): number {
    const xs = (dependentsOf.get(id) ?? [])
      .map((dependent) => centerX.get(dependent))
      .filter((x): x is number => x !== undefined);
    return xs.length === 0 ? width / 2 : xs.reduce((sum, x) => sum + x, 0) / xs.length;
  }

  const positioned: PositionedNode[] = [];
  rows.forEach((row, rowIndex) => {
    row.sort((a, b) => averageDependentX(a) - averageDependentX(b) || a.localeCompare(b));
    const slot = width / row.length;
    row.forEach((id, i) => {
      const cx = slot * (i + 0.5);
      centerX.set(id, cx);
      positioned.push({ id, x: cx - NODE_WIDTH / 2, y: rowIndex * (NODE_HEIGHT + ROW_GAP) });
    });
  });

  const height = rows.length * NODE_HEIGHT + (rows.length - 1) * ROW_GAP;
  return { nodes: positioned, width, height };
}
