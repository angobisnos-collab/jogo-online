import { MapNode, NodeType } from './types';

// 9 steps (0..8) ending in Boss at col 8 (concise, punchy roguelike run!)
const TOTAL_COLS = 9;

function pickNodeType(col: number, usedEliteInCol: boolean): NodeType {
  if (col === 0) return 'combate';
  if (col === 4) return 'tesouro';
  if (col === 7) return 'fogueira';
  if (col === TOTAL_COLS - 1) return 'chefe';

  const r = Math.random();
  if (col === 1) {
    return r < 0.72 ? 'combate' : 'loja';
  }
  if (col === 2) {
    if (r < 0.5) return 'combate';
    if (r < 0.78) return 'fogueira';
    return 'loja';
  }
  if (col === 3) {
    if (!usedEliteInCol && r < 0.38) return 'elite';
    if (r < 0.78) return 'combate';
    return 'loja';
  }
  if (col === 5) {
    if (r < 0.52) return 'combate';
    if (r < 0.76) return 'fogueira';
    return 'loja';
  }
  // col 6
  if (!usedEliteInCol && r < 0.42) return 'elite';
  if (r < 0.76) return 'combate';
  return 'loja';
}

export function generateDungeonMap(): MapNode[] {
  const cols: MapNode[][] = [];

  for (let col = 0; col < TOTAL_COLS; col++) {
    let rows: number[];
    if (col === 0) {
      rows = [1]; // single dramatic entrance room
    } else if (col === TOTAL_COLS - 1) {
      rows = [1]; // Boss throne room
    } else if (col === 4) {
      rows = [0, 2]; // Forked treasure chambers
    } else if (col === 7) {
      rows = [0, 2]; // Pre-boss campfires
    } else {
      const count = Math.random() < 0.58 ? 3 : 2;
      rows = count === 3 ? [0, 1, 2] : Math.random() < 0.5 ? [0, 2] : [0, 1];
    }

    let usedElite = false;
    const nodesInCol: MapNode[] = rows.map((row) => {
      const type = pickNodeType(col, usedElite);
      if (type === 'elite') usedElite = true;
      return {
        id: `n_${col}_${row}`,
        col,
        row,
        type,
        connections: [],
        visited: false,
      };
    });
    cols.push(nodesInCol);
  }

  // Ensure every node connects forward to at least 1 nearby node
  // and every next-column node has at least 1 incoming connection
  for (let col = 0; col < TOTAL_COLS - 1; col++) {
    const curr = cols[col];
    const next = cols[col + 1];
    const incoming = new Set<string>();

    for (const node of curr) {
      const sorted = [...next].sort((a, b) => Math.abs(a.row - node.row) - Math.abs(b.row - node.row));
      const primary = sorted[0];
      node.connections.push(primary.id);
      incoming.add(primary.id);

      if (sorted.length > 1 && Math.abs(sorted[1].row - node.row) <= 1 && Math.random() < 0.55) {
        if (!node.connections.includes(sorted[1].id)) {
          node.connections.push(sorted[1].id);
          incoming.add(sorted[1].id);
        }
      }
    }

    // Guarantee reachability for every node in next column
    for (const target of next) {
      if (!incoming.has(target.id)) {
        const closest = [...curr].sort((a, b) => Math.abs(a.row - target.row) - Math.abs(b.row - target.row))[0];
        if (!closest.connections.includes(target.id)) {
          closest.connections.push(target.id);
        }
      }
    }
  }

  return cols.flat();
}

export function getNodeTypeLabel(type: NodeType): string {
  switch (type) {
    case 'combate':
      return 'Combate';
    case 'elite':
      return 'Elite';
    case 'fogueira':
      return 'Fogueira';
    case 'loja':
      return 'Mercador';
    case 'tesouro':
      return 'Tesouro';
    case 'chefe':
      return 'Chefe';
  }
}

export function getNodeTypeColor(type: NodeType): string {
  switch (type) {
    case 'combate':
      return '#c9b8a1';
    case 'elite':
      return '#e04838';
    case 'fogueira':
      return '#f5a638';
    case 'loja':
      return '#eab308';
    case 'tesouro':
      return '#52b86a';
    case 'chefe':
      return '#ff6e2b';
  }
}

export const TOTAL_MAP_COLS = TOTAL_COLS;
