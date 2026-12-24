import React, { useRef, useState, useCallback, useEffect, useMemo } from 'react';
import { ZoomIn, ZoomOut, Maximize2, Compass, Trash2, AlertTriangle } from 'lucide-react';
import { ROOM_TYPE_MAP, FURNITURE_MAP } from '../data/catalog';
import { computeRoomMepPoints, MEP_COLOR_MAP, MEP_LEGEND } from '../utils/mepLayout';
import {
  formatLength,
  formatLengthShort,
  formatArea,
  getFloorLabel,
  getVastuZone,
  compassToCanvasEdge,
  clamp,
  snapTo,
} from '../utils/units';

const PX_PER_FT = 14;
const PAD = 72;

function findFloorOverlaps(floorRooms) {
  const overlaps = [];
  for (let i = 0; i < floorRooms.length; i++) {
    for (let j = i + 1; j < floorRooms.length; j++) {
      const a = floorRooms[i];
      const b = floorRooms[j];
      const ox1 = Math.max(a.x, b.x);
      const oy1 = Math.max(a.y, b.y);
      const ox2 = Math.min(a.x + a.w, b.x + b.w);
      const oy2 = Math.min(a.y + a.d, b.y + b.d);
      if (ox2 - ox1 > 0.25 && oy2 - oy1 > 0.25) {
        overlaps.push({
          id: `${a.id}_${b.id}`,
          roomA: a,
          roomB: b,
          x: ox1,
          y: oy1,
          w: ox2 - ox1,
          d: oy2 - oy1,
        });
      }
    }
  }
  return overlaps;
}

function renderRoomOpenings(room, px, wallStrokePx) {
  const openings = room.openings || [];
  const x = room.x * px;
  const y = room.y * px;
  const w = room.w * px;
  const d = room.d * px;

  return openings.map((op) => {
    const len = Math.min(op.width, op.wall === 'N' || op.wall === 'S' ? room.w - 0.5 : room.d - 0.5) * px;
    const off = clamp(op.offset ?? 0.5, 0.12, 0.88);
    let cx = x;
    let cy = y;
    let horizontal = true;

    if (op.wall === 'N') {
      cx = x + w * off;
      cy = y;
      horizontal = true;
    } else if (op.wall === 'S') {
      cx = x + w * off;
      cy = y + d;
      horizontal = true;
    } else if (op.wall === 'W') {
      cx = x;
      cy = y + d * off;
      horizontal = false;
    } else {
      cx = x + w;
      cy = y + d * off;
      horizontal = false;
    }

    const half = len / 2;
    if (op.kind === 'window') {
      return (
        <g key={op.id} pointerEvents="none">
          {horizontal ? (
            <>
              <rect x={cx - half} y={cy - wallStrokePx / 2 - 1} width={len} height={wallStrokePx + 2} fill="#eef7fb" />
              <line x1={cx - half} y1={cy - 2} x2={cx + half} y2={cy - 2} stroke="#3c7e96" strokeWidth={1.6} />
              <line x1={cx - half} y1={cy + 2} x2={cx + half} y2={cy + 2} stroke="#3c7e96" strokeWidth={1.6} />
            </>
          ) : (
            <>
              <rect x={cx - wallStrokePx / 2 - 1} y={cy - half} width={wallStrokePx + 2} height={len} fill="#eef7fb" />
              <line x1={cx - 2} y1={cy - half} x2={cx - 2} y2={cy + half} stroke="#3c7e96" strokeWidth={1.6} />
              <line x1={cx + 2} y1={cy - half} x2={cx + 2} y2={cy + half} stroke="#3c7e96" strokeWidth={1.6} />
            </>
          )}
        </g>
      );
    }

    if (op.kind === 'arch') {
      return (
        <g key={op.id} pointerEvents="none">
          {horizontal ? (
            <rect x={cx - half} y={cy - wallStrokePx / 2 - 1} width={len} height={wallStrokePx + 2} fill="#fffaf0" />
          ) : (
            <rect x={cx - wallStrokePx / 2 - 1} y={cy - half} width={wallStrokePx + 2} height={len} fill="#fffaf0" />
          )}
          <line
            x1={horizontal ? cx - half : cx}
            y1={horizontal ? cy : cy - half}
            x2={horizontal ? cx + half : cx}
            y2={horizontal ? cy : cy + half}
            stroke="#b88635"
            strokeWidth={1.5}
            strokeDasharray="4 3"
          />
        </g>
      );
    }

    // Door with quarter-circle swing arc
    const r = Math.min(len, 42);
    let swingPath = '';
    let hingeX = cx;
    let hingeY = cy;
    let leafX2 = cx;
    let leafY2 = cy;

    if (op.wall === 'S') {
      hingeX = cx - half;
      hingeY = cy;
      leafX2 = hingeX;
      leafY2 = hingeY - r;
      swingPath = `M ${hingeX + r} ${hingeY} A ${r} ${r} 0 0 0 ${leafX2} ${leafY2}`;
    } else if (op.wall === 'N') {
      hingeX = cx - half;
      hingeY = cy;
      leafX2 = hingeX;
      leafY2 = hingeY + r;
      swingPath = `M ${hingeX + r} ${hingeY} A ${r} ${r} 0 0 1 ${leafX2} ${leafY2}`;
    } else if (op.wall === 'W') {
      hingeX = cx;
      hingeY = cy - half;
      leafX2 = hingeX + r;
      leafY2 = hingeY;
      swingPath = `M ${hingeX} ${hingeY + r} A ${r} ${r} 0 0 0 ${leafX2} ${leafY2}`;
    } else {
      hingeX = cx;
      hingeY = cy - half;
      leafX2 = hingeX - r;
      leafY2 = hingeY;
      swingPath = `M ${hingeX} ${hingeY + r} A ${r} ${r} 0 0 1 ${leafX2} ${leafY2}`;
    }

    return (
      <g key={op.id} pointerEvents="none">
        {horizontal ? (
          <rect x={cx - half} y={cy - wallStrokePx / 2 - 1} width={len} height={wallStrokePx + 2} fill="#fdfbf7" />
        ) : (
          <rect x={cx - wallStrokePx / 2 - 1} y={cy - half} width={wallStrokePx + 2} height={len} fill="#fdfbf7" />
        )}
        <path d={swingPath} fill="none" stroke="#9d4d31" strokeWidth={1.1} strokeDasharray="3 2" opacity={0.85} />
        <line x1={hingeX} y1={hingeY} x2={leafX2} y2={leafY2} stroke="#8a3d23" strokeWidth={2.2} strokeLinecap="round" />
      </g>
    );
  });
}

function renderCompassBadge(x, y, roadFacing) {
  // North arrow angle in SVG (0 deg = up).
  // Road is at bottom (SVG down).
  const northEdge = compassToCanvasEdge('N', roadFacing);
  const rotation = northEdge === 'N' ? 0 : northEdge === 'E' ? 90 : northEdge === 'S' ? 180 : 270;

  return (
    <g transform={`translate(${x}, ${y})`}>
      <circle cx={0} cy={0} r={22} fill="rgba(255,255,255,0.92)" stroke="#c8beac" strokeWidth={1.2} />
      <g transform={`rotate(${rotation})`}>
        <polygon points="0,-16 -5,-2 0,-5 5,-2" fill="#b85032" />
        <polygon points="0,16 -4,3 0,6 4,3" fill="#535c56" opacity={0.5} />
        <text
          x={0}
          y={-18}
          textAnchor="middle"
          fontSize="9"
          fontWeight="700"
          fill="#b85032"
          fontFamily="JetBrains Mono, monospace"
          transform={`rotate(${-rotation}, 0, -18)`}
        >
          N
        </text>
      </g>
    </g>
  );
}

/**
 * Reusable pure SVG renderer used by both the interactive canvas
 * and the printable Architect Vision Brief modal.
 */
export function FloorPlanDrawing({
  plan,
  floor,
  unitSystem = 'indian',
  overlays = { setbacks: true, dimensions: true, furniture: true, vastu: false, sunPath: false },
  selectedRoomId = null,
  interactive = false,
  onSelectRoom,
  onStartDrag,
  onStartResize,
  onStartDragFurniture,
}) {
  const { width, depth, roadFacing, setbacks } = plan.plot;
  const roadWidthFt = Number(plan.plot.roadWidthFt) || 30;
  const plotW = width * PX_PER_FT;
  const plotD = depth * PX_PER_FT;
  const rooms = plan.rooms.filter((r) => r.floor === floor);
  const gfRooms = floor > 0 && overlays.gfGhost ? plan.rooms.filter((r) => r.floor === 0) : [];
  const wallStrokePx = Math.max(4, (plan.plot.outerWallIn / 12) * PX_PER_FT * 0.55);

  // Deduplicated RCC column grid positions at structural room corners (within 1.5 ft)
  const columns = [];
  if (overlays.columns) {
    const rawPts = [];
    for (const r of rooms) {
      if (r.type === 'sump_rwh' || r.openToSky) continue;
      rawPts.push([r.x, r.y], [r.x + r.w, r.y], [r.x, r.y + r.d], [r.x + r.w, r.y + r.d]);
    }
    for (const [cx, cy] of rawPts) {
      if (!columns.some((p) => Math.hypot(p[0] - cx, p[1] - cy) < 1.5)) {
        columns.push([cx, cy]);
      }
    }
  }

  const facingLabel =
    roadFacing === 'N' ? 'NORTH' : roadFacing === 'E' ? 'EAST' : roadFacing === 'S' ? 'SOUTH' : 'WEST';

  // Compass edges for sun & breeze overlay
  const eastEdge = compassToCanvasEdge('E', roadFacing);
  const westEdge = compassToCanvasEdge('W', roadFacing);
  const swEdge = compassToCanvasEdge('S', roadFacing);

  const edgeMid = (edge) => {
    if (edge === 'N') return { x: plotW / 2, y: -18 };
    if (edge === 'S') return { x: plotW / 2, y: plotD + 18 };
    if (edge === 'W') return { x: -24, y: plotD / 2 };
    return { x: plotW + 24, y: plotD / 2 };
  };

  return (
    <g>
      <defs>
        <pattern id={`hatch-${floor}`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="#6d8d78" strokeWidth="1.2" opacity="0.45" />
        </pattern>
        <pattern id={`grid-${floor}`} width={PX_PER_FT} height={PX_PER_FT} patternUnits="userSpaceOnUse">
          <path d={`M ${PX_PER_FT} 0 L 0 0 0 ${PX_PER_FT}`} fill="none" stroke="#dfd8ca" strokeWidth="0.6" />
        </pattern>
        <pattern id={`grid5-${floor}`} width={PX_PER_FT * 5} height={PX_PER_FT * 5} patternUnits="userSpaceOnUse">
          <rect width={PX_PER_FT * 5} height={PX_PER_FT * 5} fill={`url(#grid-${floor})`} />
          <path
            d={`M ${PX_PER_FT * 5} 0 L 0 0 0 ${PX_PER_FT * 5}`}
            fill="none"
            stroke="#cfc5b2"
            strokeWidth="1"
          />
        </pattern>
      </defs>

      {/* Plot paper background + drafting grid */}
      <rect x={0} y={0} width={plotW} height={plotD} fill="#fdfaf3" stroke="#1e2420" strokeWidth={2.5} />
      <rect x={0} y={0} width={plotW} height={plotD} fill={`url(#grid5-${floor})`} pointerEvents="none" />

      {/* Ground Floor Ghost Underlay (when editing 1F / 2F) */}
      {gfRooms.length > 0 && (
        <g pointerEvents="none" opacity={0.32}>
          {gfRooms.map((gr) => {
            const highlight = gr.type === 'staircase' || gr.type === 'bath' || gr.type === 'kitchen_wet' || gr.type === 'utility';
            return (
              <g key={`ghost-${gr.id}`}>
                <rect
                  x={gr.x * PX_PER_FT}
                  y={gr.y * PX_PER_FT}
                  width={gr.w * PX_PER_FT}
                  height={gr.d * PX_PER_FT}
                  fill={highlight ? '#b8d4c5' : 'none'}
                  stroke="#2f664f"
                  strokeWidth={1.3}
                  strokeDasharray="5 3"
                />
                {highlight && (
                  <text
                    x={(gr.x + gr.w / 2) * PX_PER_FT}
                    y={(gr.y + gr.d / 2) * PX_PER_FT}
                    textAnchor="middle"
                    fontSize="7.5"
                    fontFamily="JetBrains Mono, monospace"
                    fill="#1d4735"
                    fontWeight="700"
                  >
                    GF {gr.label.toUpperCase()}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      )}

      {/* Road strip along bottom */}
      <g pointerEvents="none">
        <rect x={-18} y={plotD + 16} width={plotW + 36} height={32} rx={3} fill="#3d4340" />
        <line
          x1={-10}
          y1={plotD + 32}
          x2={plotW + 10}
          y2={plotD + 32}
          stroke="#e8dcc4"
          strokeWidth={1.5}
          strokeDasharray="12 10"
          opacity={0.7}
        />
        <rect x={plotW / 2 - 116} y={plotD + 22} width={232} height={20} rx={4} fill="#3d4340" />
        <text
          x={plotW / 2}
          y={plotD + 36}
          textAnchor="middle"
          fill="#f5f1e8"
          fontSize="9.8"
          fontWeight="700"
          letterSpacing="0.11em"
          fontFamily="JetBrains Mono, monospace"
        >
          {formatLengthShort(roadWidthFt, unitSystem)} APPROACH ROAD · {facingLabel}
        </text>
      </g>

      {/* Plot perimeter dimension lines */}
      <g pointerEvents="none" fontFamily="JetBrains Mono, monospace" fontSize="11" fill="#535c56">
        {/* Top width */}
        <line x1={0} y1={-16} x2={plotW} y2={-16} stroke="#8b8375" strokeWidth={1} />
        <line x1={0} y1={-22} x2={0} y2={-10} stroke="#8b8375" strokeWidth={1} />
        <line x1={plotW} y1={-22} x2={plotW} y2={-10} stroke="#8b8375" strokeWidth={1} />
        <rect x={plotW / 2 - 34} y={-25} width={68} height={16} fill="#f5f1e8" rx={3} />
        <text x={plotW / 2} y={-13} textAnchor="middle" fontWeight="600" fill="#1e2420">
          {formatLength(width, unitSystem)}
        </text>

        {/* Left depth */}
        <line x1={-20} y1={0} x2={-20} y2={plotD} stroke="#8b8375" strokeWidth={1} />
        <line x1={-26} y1={0} x2={-14} y2={0} stroke="#8b8375" strokeWidth={1} />
        <line x1={-26} y1={plotD} x2={-14} y2={plotD} stroke="#8b8375" strokeWidth={1} />
        <g transform={`translate(${-24}, ${plotD / 2}) rotate(-90)`}>
          <rect x={-34} y={-10} width={68} height={16} fill="#f5f1e8" rx={3} />
          <text x={0} y={2} textAnchor="middle" fontWeight="600" fill="#1e2420">
            {formatLength(depth, unitSystem)}
          </text>
        </g>
      </g>

      {/* CMDA/DTCP Setback envelope */}
      {overlays.setbacks && (
        <g pointerEvents="none">
          <rect
            x={setbacks.left * PX_PER_FT}
            y={setbacks.rear * PX_PER_FT}
            width={Math.max(0, (width - setbacks.left - setbacks.right) * PX_PER_FT)}
            height={Math.max(0, (depth - setbacks.rear - setbacks.front) * PX_PER_FT)}
            fill="none"
            stroke="#b85032"
            strokeWidth={1.3}
            strokeDasharray="6 5"
            opacity={0.7}
          />
          <text
            x={setbacks.left * PX_PER_FT + 4}
            y={setbacks.rear * PX_PER_FT - 5}
            fontSize="8.5"
            fontFamily="JetBrains Mono, monospace"
            fill="#b85032"
            fontWeight="600"
          >
            BUILDABLE ENVELOPE (SETBACKS)
          </text>
        </g>
      )}

      {/* Rooms (render selected room last so it stays on top of overlapping rooms) */}
      {(interactive && selectedRoomId
        ? [...rooms].sort((a, b) => (a.id === selectedRoomId ? 1 : b.id === selectedRoomId ? -1 : 0))
        : rooms
      ).map((room) => {
        const meta = ROOM_TYPE_MAP[room.type] || { fill: '#f0ebe1' };
        const rx = room.x * PX_PER_FT;
        const ry = room.y * PX_PER_FT;
        const rw = room.w * PX_PER_FT;
        const rd = room.d * PX_PER_FT;
        const isSelected = interactive && selectedRoomId === room.id;
        const isStair = room.type === 'staircase';
        const isOpen = room.openToSky;
        const isSemi = room.semiOpen;
        const area = room.w * room.d;

        return (
          <g
            key={room.id}
            data-room-id={room.id}
            style={{ cursor: interactive ? 'move' : 'default' }}
            onPointerDown={
              interactive
                ? (e) => {
                    e.stopPropagation();
                    onSelectRoom?.(room.id);
                    onStartDrag?.(e, room);
                  }
                : undefined
            }
          >
            <rect
              x={rx}
              y={ry}
              width={rw}
              height={rd}
              fill={meta.fill}
              stroke={isSelected ? '#b85032' : '#2a302c'}
              strokeWidth={isSelected ? wallStrokePx * 0.75 : isSemi ? 2 : wallStrokePx * 0.65}
              strokeDasharray={isSemi ? '7 4' : undefined}
            />

            {/* Open-to-sky hatch (Mutram / Sump) */}
            {isOpen && (
              <>
                <rect x={rx + 2} y={ry + 2} width={Math.max(0, rw - 4)} height={Math.max(0, rd - 4)} fill={`url(#hatch-${floor})`} pointerEvents="none" />
                <line x1={rx + 4} y1={ry + 4} x2={rx + rw - 4} y2={ry + rd - 4} stroke="#4e7860" strokeWidth={0.9} strokeDasharray="4 4" pointerEvents="none" />
                <line x1={rx + rw - 4} y1={ry + 4} x2={rx + 4} y2={ry + rd - 4} stroke="#4e7860" strokeWidth={0.9} strokeDasharray="4 4" pointerEvents="none" />
              </>
            )}

            {/* Staircase treads */}
            {isStair && (
              <g pointerEvents="none" opacity={0.6}>
                {Array.from({ length: Math.max(4, Math.floor(rd / 14)) }).map((_, i, arr) => {
                  const ty = ry + ((i + 1) * rd) / (arr.length + 1);
                  return <line key={i} x1={rx + 6} y1={ty} x2={rx + rw - 6} y2={ty} stroke="#4a4a44" strokeWidth={1.1} />;
                })}
                <line x1={rx + rw / 2} y1={ry + rd - 12} x2={rx + rw / 2} y2={ry + 14} stroke="#b85032" strokeWidth={1.3} />
                <polygon
                  points={`${rx + rw / 2},${ry + 10} ${rx + rw / 2 - 4},${ry + 18} ${rx + rw / 2 + 4},${ry + 18}`}
                  fill="#b85032"
                />
              </g>
            )}

            {/* Furniture blocks (draggable inside selected room) */}
            {overlays.furniture &&
              (room.furniture || []).map((fu) => {
                const fmeta = FURNITURE_MAP[fu.preset];
                return (
                  <rect
                    key={fu.id}
                    x={rx + fu.x * PX_PER_FT}
                    y={ry + fu.y * PX_PER_FT}
                    width={fu.w * PX_PER_FT}
                    height={fu.d * PX_PER_FT}
                    rx={3}
                    fill={fmeta?.color || '#7c847d'}
                    fillOpacity={isSelected ? 0.42 : 0.28}
                    stroke={fmeta?.color || '#5e6660'}
                    strokeWidth={isSelected ? 1.5 : 1}
                    style={{ cursor: isSelected ? 'grab' : 'default' }}
                    pointerEvents={isSelected ? 'all' : 'none'}
                    onPointerDown={
                      isSelected
                        ? (e) => {
                            e.stopPropagation();
                            onStartDragFurniture?.(e, room, fu);
                          }
                        : undefined
                    }
                  />
                );
              })}

            {/* Room labels */}
            <g pointerEvents="none" textAnchor="middle">
              {(() => {
                const showDim = overlays.dimensions && rd >= 34 && rw >= 46;
                const showArea = showDim && rw > 66 && rd > 58;
                const nameFont = Math.min(12.5, Math.max(8, Math.min(rw, rd) * 0.135));
                const dimFont = Math.min(9.5, Math.max(7, Math.min(rw, rd) * 0.1));
                const nameY = showArea ? ry + rd / 2 - 7 : showDim ? ry + rd / 2 - 2 : ry + rd / 2 + 3;
                return (
                  <>
                    <text
                      x={rx + rw / 2}
                      y={nameY}
                      fontSize={nameFont}
                      fontWeight="700"
                      fill="#1e2420"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                    >
                      {room.label}
                    </text>
                    {showDim && (
                      <text
                        x={rx + rw / 2}
                        y={nameY + dimFont + 3}
                        fontSize={dimFont}
                        fontFamily="JetBrains Mono, monospace"
                        fill="#4c5650"
                        fontWeight="500"
                      >
                        {formatLengthShort(room.w, unitSystem)} × {formatLengthShort(room.d, unitSystem)}
                      </text>
                    )}
                    {showArea && (
                      <text
                        x={rx + rw / 2}
                        y={nameY + dimFont + 15}
                        fontSize="8.2"
                        fontFamily="JetBrains Mono, monospace"
                        fill="#7b837d"
                      >
                        {formatArea(area, unitSystem)}
                      </text>
                    )}
                  </>
                );
              })()}
            </g>

            {/* Doors, Windows & Arches */}
            {renderRoomOpenings(room, PX_PER_FT, wallStrokePx)}

            {/* Selection highlight & Resize handles */}
            {isSelected && (
              <g>
                <rect
                  x={rx - 2}
                  y={ry - 2}
                  width={rw + 4}
                  height={rd + 4}
                  fill="none"
                  stroke="#b85032"
                  strokeWidth={1.6}
                  strokeDasharray="4 2"
                  pointerEvents="none"
                />
                {[
                  { dir: 'nw', hx: rx, hy: ry, cursor: 'nwse-resize' },
                  { dir: 'ne', hx: rx + rw, hy: ry, cursor: 'nesw-resize' },
                  { dir: 'sw', hx: rx, hy: ry + rd, cursor: 'nesw-resize' },
                  { dir: 'se', hx: rx + rw, hy: ry + rd, cursor: 'nwse-resize' },
                  { dir: 'e', hx: rx + rw, hy: ry + rd / 2, cursor: 'ew-resize' },
                  { dir: 's', hx: rx + rw / 2, hy: ry + rd, cursor: 'ns-resize' },
                ].map((h) => (
                  <rect
                    key={h.dir}
                    x={h.hx - 5}
                    y={h.hy - 5}
                    width={10}
                    height={10}
                    rx={2}
                    fill="#ffffff"
                    stroke="#b85032"
                    strokeWidth={2}
                    style={{ cursor: h.cursor }}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      onStartResize?.(e, room, h.dir);
                    }}
                  />
                ))}
              </g>
            )}
          </g>
        );
      })}

      {/* Vastu 3x3 Overlay */}
      {overlays.vastu && (
        <g pointerEvents="none">
          {[1, 2].map((i) => (
            <React.Fragment key={i}>
              <line
                x1={(plotW * i) / 3}
                y1={0}
                x2={(plotW * i) / 3}
                y2={plotD}
                stroke="#b88635"
                strokeWidth={1.3}
                strokeDasharray="5 4"
                opacity={0.8}
              />
              <line
                x1={0}
                y1={(plotD * i) / 3}
                x2={plotW}
                y2={(plotD * i) / 3}
                stroke="#b88635"
                strokeWidth={1.3}
                strokeDasharray="5 4"
                opacity={0.8}
              />
            </React.Fragment>
          ))}
          {[0, 1, 2].map((row) =>
            [0, 1, 2].map((col) => {
              const cx = (col + 0.5) / 3;
              const cy = row / 3;
              const z = getVastuZone(cx, (row + 0.5) / 3, roadFacing);
              return (
                <g key={`${row}-${col}`} transform={`translate(${cx * plotW}, ${cy * plotD + 16})`}>
                  <rect x={-44} y={-10} width={88} height={21} rx={4} fill="rgba(245, 237, 219, 0.92)" stroke="#d9bc84" strokeWidth={0.8} />
                  <text
                    x={0}
                    y={-1}
                    textAnchor="middle"
                    fontSize="7.4"
                    fontWeight="700"
                    fill="#875f1a"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {z.code} · {z.sanskrit.toUpperCase()}
                  </text>
                  <text x={0} y={7.5} textAnchor="middle" fontSize="6.4" fill="#8f6c2e">
                    {z.code === 'NE'
                      ? 'Pooja / Entry'
                      : z.code === 'SE'
                      ? 'Kitchen (Agni)'
                      : z.code === 'SW'
                      ? 'Master Bed'
                      : z.code === 'NW'
                      ? 'Guest / Bath'
                      : z.code === 'C'
                      ? 'Open / Mutram'
                      : z.name}
                  </text>
                </g>
              );
            })
          )}
        </g>
      )}

      {/* South India Sun-Path & Monsoon Breeze Overlay */}
      {overlays.sunPath && (
        <g pointerEvents="none">
          {/* Morning East Sun */}
          <g transform={`translate(${edgeMid(eastEdge).x}, ${edgeMid(eastEdge).y})`}>
            <circle r={12} fill="#f7c95c" opacity={0.92} stroke="#b88635" strokeWidth={1.2} />
            <text y={3} textAnchor="middle" fontSize="7" fontWeight="700" fill="#5e4009" fontFamily="JetBrains Mono, monospace">
              AM
            </text>
          </g>
          {/* Harsh West Afternoon Heat */}
          <g transform={`translate(${edgeMid(westEdge).x}, ${edgeMid(westEdge).y})`}>
            <circle r={13} fill="#d9603b" opacity={0.92} stroke="#8f3016" strokeWidth={1.2} />
            <text y={3} textAnchor="middle" fontSize="7" fontWeight="700" fill="#fff" fontFamily="JetBrains Mono, monospace">
              PM
            </text>
          </g>
          {/* Breeze Indicator */}
          <text
            x={plotW / 2}
            y={-32}
            textAnchor="middle"
            fontSize="8.2"
            fontWeight="700"
            fill="#2f664f"
            fontFamily="JetBrains Mono, monospace"
          >
            AM: Cool East Light · PM: Shade West Wall
          </text>
          <text
            x={plotW / 2}
            y={plotD + 62}
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="600"
            fill="#2f664f"
            fontFamily="JetBrains Mono, monospace"
          >
            SW / NE MONSOON CROSS-VENTILATION AXIS ({swEdge === 'S' ? 'FRONT ↔ REAR' : 'CROSS-FLOW'})
          </text>
        </g>
      )}

      {/* Running Setback Dimension Chain (REAR moved top-left away from compass rose) */}
      {overlays.setbacks && (
        <g pointerEvents="none" fontFamily="JetBrains Mono, monospace" fontSize="8" fill="#8f3f26" fontWeight="600">
          <text x={(setbacks.left * PX_PER_FT) / 2} y={plotD + 11} textAnchor="middle">
            L:{formatLengthShort(setbacks.left, unitSystem)}
          </text>
          <text x={plotW - (setbacks.right * PX_PER_FT) / 2} y={plotD + 11} textAnchor="middle">
            R:{formatLengthShort(setbacks.right, unitSystem)}
          </text>
          <text x={plotW / 2} y={plotD + 11} textAnchor="middle">
            FRONT: {formatLengthShort(setbacks.front, unitSystem)}
          </text>
          <text x={4} y={Math.max(10, (setbacks.rear * PX_PER_FT) / 2 + 3)} textAnchor="start">
            REAR {formatLengthShort(setbacks.rear, unitSystem)}
          </text>
        </g>
      )}

      {/* Live 2D Overlap Detection Warnings */}
      {findFloorOverlaps(rooms).map((ov) => (
        <g key={ov.id} pointerEvents="none">
          <rect
            x={ov.x * PX_PER_FT}
            y={ov.y * PX_PER_FT}
            width={ov.w * PX_PER_FT}
            height={ov.d * PX_PER_FT}
            fill="rgba(196, 48, 43, 0.2)"
            stroke="#a83226"
            strokeWidth={1.8}
            strokeDasharray="4 2"
          />
          <rect
            x={(ov.x + ov.w / 2) * PX_PER_FT - 26}
            y={(ov.y + ov.d / 2) * PX_PER_FT - 7}
            width={52}
            height={14}
            rx={3}
            fill="#a83226"
          />
          <text
            x={(ov.x + ov.w / 2) * PX_PER_FT}
            y={(ov.y + ov.d / 2) * PX_PER_FT + 3}
            textAnchor="middle"
            fontSize="7.5"
            fontWeight="700"
            fill="#fff"
            fontFamily="JetBrains Mono, monospace"
          >
            OVERLAP
          </text>
        </g>
      ))}

      {/* RCC Structural Column Grid (9" x 12" suggestions) */}
      {overlays.columns && columns.length > 0 && (
        <g pointerEvents="none">
          {columns.map(([cx, cy], idx) => (
            <rect
              key={`col-${idx}`}
              x={cx * PX_PER_FT - 5}
              y={cy * PX_PER_FT - 4}
              width={10}
              height={8}
              fill="#1e2420"
              stroke="#fff"
              strokeWidth={1}
              rx={1}
            />
          ))}
        </g>
      )}

      {/* Electrical & Plumbing (MEP) Recommended Point Overlay */}
      {overlays.mep && (
        <g pointerEvents="none" className="mep-overlay-layer">
          {rooms.map((rm) =>
            computeRoomMepPoints(rm).map((mp) => {
              const color = MEP_COLOR_MAP[mp.kind] || '#2f664f';
              const px = mp.x * PX_PER_FT;
              const py = mp.y * PX_PER_FT;
              const pillW = Math.max(20, mp.code.length * 5.2 + 8);
              return (
                <g key={mp.id}>
                  <title>{mp.label}</title>
                  <circle cx={px} cy={py} r={4.5} fill={color} stroke="#fff" strokeWidth={1.1} />
                  <rect
                    x={px - pillW / 2}
                    y={py + 5.5}
                    width={pillW}
                    height={11}
                    rx={3}
                    fill="#fff"
                    stroke={color}
                    strokeWidth={0.9}
                    opacity={0.94}
                  />
                  <text
                    x={px}
                    y={py + 13.5}
                    textAnchor="middle"
                    fontSize="6.4"
                    fontWeight="700"
                    fill={color}
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {mp.code}
                  </text>
                </g>
              );
            })
          )}
        </g>
      )}

      {/* Compass Rose */}
      {renderCompassBadge(plotW + 40, 24, roadFacing)}
    </g>
  );
}

export default function FloorPlan2D({
  plan,
  activeFloor,
  onActiveFloorChange,
  selectedRoomId,
  onSelectRoom,
  onUpdateRoom,
  onDeleteRoom,
  onCommitHistory,
  overlays,
  gridSnap,
  unitSystem,
}) {
  const svgRef = useRef(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const interactionRef = useRef(null);

  const activeFloorRooms = useMemo(
    () => plan.rooms.filter((r) => r.floor === activeFloor),
    [plan.rooms, activeFloor]
  );
  const overlaps = useMemo(() => findFloorOverlaps(activeFloorRooms), [activeFloorRooms]);
  const selectedOnFloor = activeFloorRooms.find((r) => r.id === selectedRoomId) || null;

  const plotW = plan.plot.width * PX_PER_FT;
  const plotD = plan.plot.depth * PX_PER_FT;
  const baseW = plotW + PAD * 2 + 28;
  const baseH = plotD + PAD * 2 + 30;

  const viewBoxW = baseW / zoom;
  const viewBoxH = baseH / zoom;
  const viewBoxX = -PAD + pan.x + (baseW - viewBoxW) / 2;
  const viewBoxY = -PAD + pan.y + (baseH - viewBoxH) / 2;

  const clientToWorldFt = useCallback((clientX, clientY) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const p = pt.matrixTransform(ctm.inverse());
    return { x: p.x / PX_PER_FT, y: p.y / PX_PER_FT };
  }, []);

  const handleStartDrag = (e, room) => {
    const start = clientToWorldFt(e.clientX, e.clientY);
    interactionRef.current = {
      mode: 'drag',
      committed: false,
      roomId: room.id,
      startFt: start,
      origin: { x: room.x, y: room.y, w: room.w, d: room.d },
    };
  };

  const handleStartResize = (e, room, dir) => {
    const start = clientToWorldFt(e.clientX, e.clientY);
    interactionRef.current = {
      mode: 'resize',
      committed: false,
      dir,
      roomId: room.id,
      startFt: start,
      origin: { x: room.x, y: room.y, w: room.w, d: room.d },
    };
  };

  const handleStartDragFurniture = (e, room, fu) => {
    const start = clientToWorldFt(e.clientX, e.clientY);
    interactionRef.current = {
      mode: 'furniture',
      committed: false,
      roomId: room.id,
      roomW: room.w,
      roomD: room.d,
      furnId: fu.id,
      furnW: fu.w,
      furnD: fu.d,
      startFt: start,
      originFurn: { x: fu.x, y: fu.y },
      originList: room.furniture || [],
    };
  };

  const handleBgPointerDown = (e) => {
    if (e.target === svgRef.current || e.target.dataset?.bg === 'true') {
      onSelectRoom(null);
      interactionRef.current = {
        mode: 'pan',
        startX: e.clientX,
        startY: e.clientY,
        originPan: { ...pan },
      };
    }
  };

  useEffect(() => {
    const handleMove = (e) => {
      const state = interactionRef.current;
      if (!state) return;

      if (state.mode === 'pan') {
        const dxPx = e.clientX - state.startX;
        const dyPx = e.clientY - state.startY;
        const svg = svgRef.current;
        const scale = svg ? viewBoxW / Math.max(1, svg.clientWidth) : 1;
        setPan({
          x: state.originPan.x - dxPx * scale,
          y: state.originPan.y - dyPx * scale,
        });
        return;
      }

      const curr = clientToWorldFt(e.clientX, e.clientY);
      const dx = curr.x - state.startFt.x;
      const dy = curr.y - state.startFt.y;
      if (!state.committed) {
        if (Math.hypot(dx, dy) < 0.18) return;
        state.committed = true;
        onCommitHistory?.();
      }
      if (state.mode === 'furniture') {
        const fx = clamp(snapTo(state.originFurn.x + dx, 0.5), 0.1, Math.max(0.1, state.roomW - state.furnW - 0.1));
        const fy = clamp(snapTo(state.originFurn.y + dy, 0.5), 0.1, Math.max(0.1, state.roomD - state.furnD - 0.1));
        const nextFurn = state.originList.map((f) => (f.id === state.furnId ? { ...f, x: fx, y: fy } : f));
        onUpdateRoom(state.roomId, { furniture: nextFurn }, { skipHistory: true });
        return;
      }

      const { x, y, w, d } = state.origin;

      if (state.mode === 'drag') {
        const nx = clamp(snapTo(x + dx, gridSnap), 0, Math.max(0, plan.plot.width - w));
        const ny = clamp(snapTo(y + dy, gridSnap), 0, Math.max(0, plan.plot.depth - d));
        onUpdateRoom(state.roomId, { x: nx, y: ny }, { skipHistory: true });
      } else if (state.mode === 'resize') {
        let nx = x;
        let ny = y;
        let nw = w;
        let nd = d;
        const minSize = 3;

        if (state.dir.includes('e')) {
          nw = clamp(snapTo(w + dx, gridSnap), minSize, plan.plot.width - x);
        }
        if (state.dir.includes('s')) {
          nd = clamp(snapTo(d + dy, gridSnap), minSize, plan.plot.depth - y);
        }
        if (state.dir.includes('w')) {
          const right = x + w;
          nx = clamp(snapTo(x + dx, gridSnap), 0, right - minSize);
          nw = right - nx;
        }
        if (state.dir.includes('n')) {
          const bottom = y + d;
          ny = clamp(snapTo(y + dy, gridSnap), 0, bottom - minSize);
          nd = bottom - ny;
        }
        onUpdateRoom(state.roomId, { x: nx, y: ny, w: nw, d: nd }, { skipHistory: true });
      }
    };

    const handleUp = () => {
      interactionRef.current = null;
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [clientToWorldFt, gridSnap, onCommitHistory, onUpdateRoom, plan.plot.depth, plan.plot.width, viewBoxW]);

  const handleWheel = (e) => {
    if (e.ctrlKey || e.metaKey || Math.abs(e.deltaY) > 0) {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.1 : 0.91;
      setZoom((z) => clamp(z * factor, 0.5, 2.8));
    }
  };

  return (
    <section className="pane" aria-label="2D Floor Plan Studio">
      <div className="pane-header">
        <div className="pane-header-left">
          <span className="pane-badge">2D Studio</span>
          <span className="pane-title">{getFloorLabel(activeFloor)}</span>
        </div>
        <div className="pane-header-right">
          {selectedOnFloor && onDeleteRoom && (
            <button
              id="canvas-delete-room-btn"
              type="button"
              className="hud-btn hud-btn-danger"
              onClick={() => onDeleteRoom(selectedOnFloor.id)}
              title={`Delete ${selectedOnFloor.label} (Del / Backspace)`}
            >
              <Trash2 size={12} />
              <span>Delete</span>
            </button>
          )}
          {Array.from({ length: plan.plot.floors }).map((_, idx) => (
            <button
              key={idx}
              id={`canvas-floor-${idx}`}
              type="button"
              className={`hud-btn ${activeFloor === idx ? 'active' : ''}`}
              onClick={() => onActiveFloorChange(idx)}
            >
              {idx === 0 ? 'GF' : idx === 1 ? '1F' : '2F'}
            </button>
          ))}
        </div>
      </div>

      {overlaps.length > 0 && (
        <div className="overlap-action-bar" id="overlap-action-bar" role="alert">
          <div className="overlap-action-summary">
            <AlertTriangle size={13} />
            <span>
              {overlaps.length === 1 ? '1 Room Overlap' : `${overlaps.length} Room Overlaps`} on{' '}
              {getFloorLabel(activeFloor)} — move or delete:
            </span>
          </div>
          <div className="overlap-action-list">
            {overlaps.map((ov, idx) => (
              <div className="overlap-action-row" key={ov.id}>
                <span className="overlap-pair-label">
                  <strong>{ov.roomA.label}</strong> ↔ <strong>{ov.roomB.label}</strong>
                </span>
                <div className="overlap-row-btns">
                  <button
                    id={`overlap-select-b-${idx}`}
                    type="button"
                    className="overlap-btn"
                    onClick={() => onSelectRoom?.(ov.roomB.id)}
                    title={`Select ${ov.roomB.label} to move or resize`}
                  >
                    Select {ov.roomB.label}
                  </button>
                  {onDeleteRoom && (
                    <>
                      <button
                        id={`overlap-del-b-${idx}`}
                        type="button"
                        className="overlap-btn overlap-btn-danger"
                        onClick={() => onDeleteRoom(ov.roomB.id)}
                        title={`Delete ${ov.roomB.label}`}
                      >
                        <Trash2 size={11} />
                        <span>Delete {ov.roomB.label}</span>
                      </button>
                      <button
                        id={`overlap-del-a-${idx}`}
                        type="button"
                        className="overlap-btn overlap-btn-danger-ghost"
                        onClick={() => onDeleteRoom(ov.roomA.id)}
                        title={`Delete ${ov.roomA.label}`}
                      >
                        <Trash2 size={11} />
                        <span>Delete {ov.roomA.label}</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="canvas-2d-wrap" onWheel={handleWheel}>
        <svg
          ref={svgRef}
          id="floor-plan-svg"
          className="canvas-2d-svg"
          viewBox={`${viewBoxX} ${viewBoxY} ${viewBoxW} ${viewBoxH}`}
          preserveAspectRatio="xMidYMid meet"
          onPointerDown={handleBgPointerDown}
        >
          <rect
            data-bg="true"
            x={viewBoxX - 400}
            y={viewBoxY - 400}
            width={viewBoxW + 800}
            height={viewBoxH + 800}
            fill="transparent"
          />
          <FloorPlanDrawing
            plan={plan}
            floor={activeFloor}
            unitSystem={unitSystem}
            overlays={overlays}
            selectedRoomId={selectedRoomId}
            interactive
            onSelectRoom={onSelectRoom}
            onStartDrag={handleStartDrag}
            onStartResize={handleStartResize}
            onStartDragFurniture={handleStartDragFurniture}
          />
        </svg>

        {overlays.mep && (
          <div
            className="canvas-chip"
            id="mep-legend-pill"
            style={{
              position: 'absolute',
              left: 10,
              bottom: 44,
              display: 'flex',
              flexWrap: 'wrap',
              gap: '6px 10px',
              fontSize: 10,
              zIndex: 8,
            }}
          >
            {MEP_LEGEND.map((it) => (
              <span key={it.kind} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: it.color,
                    display: 'inline-block',
                  }}
                />
                {it.label}
              </span>
            ))}
          </div>
        )}

        <div className="canvas-2d-footer">
          <div className="canvas-chip">
            <Compass size={12} color="#b85032" />
            Snap: {gridSnap === 0.5 ? `6"` : `1'`} · Drag room or pull corner handle
          </div>

          <div className="zoom-bar">
            <button
              type="button"
              onClick={() => setZoom((z) => clamp(z / 1.15, 0.5, 2.8))}
              title="Zoom out"
              aria-label="Zoom out"
            >
              <ZoomOut size={14} />
            </button>
            <span className="zoom-readout">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => clamp(z * 1.15, 0.5, 2.8))}
              title="Zoom in"
              aria-label="Zoom in"
            >
              <ZoomIn size={14} />
            </button>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setPan({ x: 0, y: 0 });
              }}
              title="Fit to plot"
              aria-label="Fit to plot"
            >
              <Maximize2 size={13} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
