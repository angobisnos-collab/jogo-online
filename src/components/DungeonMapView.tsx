import { getFloorTheme } from '../game/data';
import { getNodeTypeColor, getNodeTypeLabel, TOTAL_MAP_COLS } from '../game/mapGen';
import { MapNode } from '../game/types';
import { PixelSprite } from './PixelSprite';

interface DungeonMapViewProps {
  nodes: MapNode[];
  currentNodeId: string | null;
  onSelectNode: (node: MapNode) => void;
}

export function DungeonMapView({
  nodes,
  currentNodeId,
  onSelectNode,
}: DungeonMapViewProps) {
  const currentNode = nodes.find((n) => n.id === currentNodeId) || null;
  const reachableIds = new Set<string>(
    currentNode
      ? currentNode.connections
      : nodes.filter((n) => n.col === 0).map((n) => n.id)
  );

  // Coordinate mapping inside a 920x320 SVG/container space
  const getCoords = (node: MapNode) => {
    const xPct = 6 + (node.col / (TOTAL_MAP_COLS - 1)) * 88;
    const yPct = node.row === 0 ? 22 : node.row === 1 ? 50 : 78;
    return { xPct, yPct };
  };

  const currentCol = currentNode ? currentNode.col + 1 : 0;
  const theme = getFloorTheme(currentCol);

  return (
    <div className="w-full max-w-[1040px] mx-auto px-4 py-6 flex flex-col gap-5 animate-pop-in">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#3a3027] pb-3">
        <div>
          <h2 className="font-pixel text-2xl sm:text-3xl text-[#f5e6cf] tracking-wide">
            Mapa da Masmorra
          </h2>
          <p className="text-sm text-[#a69885] mt-0.5">
            {theme.name} · Escolha a próxima câmara conectada à sua rota
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#cbb89d]">
          <span>Combate</span>
          <span aria-hidden="true" className="text-[#594a3b]">·</span>
          <span className="text-[#f06e60]">Elite</span>
          <span aria-hidden="true" className="text-[#594a3b]">·</span>
          <span className="text-[#f5b038]">Fogueira</span>
          <span aria-hidden="true" className="text-[#594a3b]">·</span>
          <span className="text-[#eab308]">Mercador</span>
          <span aria-hidden="true" className="text-[#594a3b]">·</span>
          <span className="text-[#78db98]">Tesouro</span>
        </div>
      </div>

      {/* Interactive Branching Map Board */}
      <div className="relative w-full pixel-box bg-[#181310] overflow-x-auto">
        <div className="relative min-w-[760px] h-[340px]">
          {/* Subtle floor band indicators */}
          <div className="pointer-events-none absolute inset-0 grid grid-cols-9 opacity-25">
            {Array.from({ length: 9 }).map((_, i) => (
              <div
                key={i}
                className={`border-r border-[#3d3228] ${
                  i === currentCol ? 'bg-[#e59a2a]/10' : ''
                }`}
              />
            ))}
          </div>

          {/* Connection Lines SVG */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            {nodes.map((node) => {
              const from = getCoords(node);
              return node.connections.map((targetId) => {
                const target = nodes.find((n) => n.id === targetId);
                if (!target) return null;
                const to = getCoords(target);
                const isActivePath =
                  currentNodeId === node.id && reachableIds.has(target.id);
                const isTraversed = node.visited && target.visited;
                return (
                  <line
                    key={`${node.id}_${target.id}`}
                    x1={from.xPct}
                    y1={from.yPct}
                    x2={to.xPct}
                    y2={to.yPct}
                    stroke={
                      isActivePath
                        ? '#f5b038'
                        : isTraversed
                          ? '#786652'
                          : '#3a3027'
                    }
                    strokeWidth={isActivePath ? 0.65 : 0.4}
                    strokeDasharray={isActivePath ? '1.4 0.9' : '1 1'}
                  />
                );
              });
            })}
          </svg>

          {/* Column Step Numbers */}
          {Array.from({ length: TOTAL_MAP_COLS }).map((_, col) => (
            <div
              key={col}
              style={{ left: `${6 + (col / (TOTAL_MAP_COLS - 1)) * 88}%` }}
              className={`pointer-events-none absolute bottom-2.5 -translate-x-1/2 font-pixel text-xs tabular-nums ${
                col === currentCol ? 'text-[#f5b038]' : 'text-[#6b5d4e]'
              }`}
            >
              {col === TOTAL_MAP_COLS - 1 ? 'Chefe' : `Sala ${col + 1}`}
            </div>
          ))}

          {/* Map Nodes */}
          {nodes.map((node) => {
            const { xPct, yPct } = getCoords(node);
            const isReachable = reachableIds.has(node.id);
            const isCurrent = node.id === currentNodeId;
            const spriteKey = `node_${node.type}`;
            const label = getNodeTypeLabel(node.type);
            const accent = getNodeTypeColor(node.type);

            return (
              <button
                key={node.id}
                type="button"
                disabled={!isReachable}
                onClick={() => onSelectNode(node)}
                style={{ left: `${xPct}%`, top: `${yPct}%` }}
                className={[
                  'group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 focus-visible:outline-2 focus-visible:outline-[#ffe066]',
                  isReachable ? 'cursor-pointer z-10' : 'cursor-default',
                ].join(' ')}
              >
                <div
                  className={[
                    'w-14 h-14 flex items-center justify-center border-2 transition-transform duration-150',
                    isReachable
                      ? 'bg-[#2a221c] border-[#f5b038] shadow-[0_0_0_3px_rgba(229,154,42,0.25),0_4px_0_#090706] group-hover:scale-110 group-hover:bg-[#382d24]'
                      : isCurrent
                        ? 'bg-[#33291f] border-[#ffe066] opacity-90'
                        : node.visited
                          ? 'bg-[#191512] border-[#4f4236] opacity-45'
                          : 'bg-[#1b1612] border-[#382f27] opacity-65',
                  ].join(' ')}
                >
                  <PixelSprite spriteKey={spriteKey} scale={3} alt={label} />
                </div>
                <span
                  style={{ color: isReachable ? accent : '#8c7e6c' }}
                  className="font-pixel text-[11px] bg-[#120e0b]/90 px-1.5 py-0.5 leading-none whitespace-nowrap"
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom floor legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#a69885]">
        <span>
          Andar atual: <strong className="text-[#f2e8d9]">{Math.min(currentCol + 1, TOTAL_MAP_COLS)}</strong> / {TOTAL_MAP_COLS}
        </span>
        <span>Dica: salas de Elite concedem Relíquia + Carta Rara garantida.</span>
      </div>
    </div>
  );
}
