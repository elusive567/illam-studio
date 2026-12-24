/**
 * Minimal, standards-compliant AutoCAD R12 ASCII DXF exporter (units: Feet).
 * Lays out GF / 1F / 2F side-by-side horizontally so architects can open
 * rooms, setbacks, plot boundaries, and labels directly in AutoCAD / DraftSight / LibreCAD.
 */

import { computeRoomMepPoints } from './mepLayout';

function dxfPair(code, val) {
  return `${code}\n${val}\n`;
}

function dxfLine(layer, x1, y1, x2, y2) {
  return (
    dxfPair(0, 'LINE') +
    dxfPair(8, layer) +
    dxfPair(10, x1.toFixed(3)) +
    dxfPair(20, y1.toFixed(3)) +
    dxfPair(30, '0.0') +
    dxfPair(11, x2.toFixed(3)) +
    dxfPair(21, y2.toFixed(3)) +
    dxfPair(31, '0.0')
  );
}

function dxfRect(layer, x, y, w, d) {
  return (
    dxfLine(layer, x, y, x + w, y) +
    dxfLine(layer, x + w, y, x + w, y + d) +
    dxfLine(layer, x + w, y + d, x, y + d) +
    dxfLine(layer, x, y + d, x, y)
  );
}

function dxfText(layer, x, y, height, text) {
  const safe = String(text || '').replace(/[\r\n]+/g, ' ');
  return (
    dxfPair(0, 'TEXT') +
    dxfPair(8, layer) +
    dxfPair(10, x.toFixed(3)) +
    dxfPair(20, y.toFixed(3)) +
    dxfPair(30, '0.0') +
    dxfPair(40, height.toFixed(2)) +
    dxfPair(1, safe) +
    dxfPair(72, 1) + // horizontal center
    dxfPair(11, x.toFixed(3)) +
    dxfPair(21, y.toFixed(3)) +
    dxfPair(31, '0.0')
  );
}

function dxfLayerDef(name, color) {
  return (
    dxfPair(0, 'LAYER') +
    dxfPair(2, name) +
    dxfPair(70, 0) +
    dxfPair(62, color) +
    dxfPair(6, 'CONTINUOUS')
  );
}

export function generatePlanDxf(plan) {
  const width = Number(plan.plot?.width) || 30;
  const depth = Number(plan.plot?.depth) || 40;
  const floors = Math.max(1, Math.min(3, Number(plan.plot?.floors) || 1));
  const setbacks = plan.plot?.setbacks || { front: 5, rear: 2.5, left: 2.5, right: 2.5 };

  let out = '';
  // Header
  out += dxfPair(0, 'SECTION') + dxfPair(2, 'HEADER');
  out += dxfPair(9, '$ACADVER') + dxfPair(1, 'AC1009');
  out += dxfPair(9, '$INSUNITS') + dxfPair(70, 2); // 2 = Feet
  out += dxfPair(0, 'ENDSEC');

  // Layer table
  out += dxfPair(0, 'SECTION') + dxfPair(2, 'TABLES');
  out += dxfPair(0, 'TABLE') + dxfPair(2, 'LAYER') + dxfPair(70, 7);
  out += dxfLayerDef('PLOT_BOUNDARY', 7);
  out += dxfLayerDef('SETBACKS', 1);
  out += dxfLayerDef('ROOMS_GF', 3);
  out += dxfLayerDef('ROOMS_1F', 4);
  out += dxfLayerDef('ROOMS_2F', 5);
  out += dxfLayerDef('LABELS', 2);
  out += dxfLayerDef('MEP_POINTS', 6);
  out += dxfPair(0, 'ENDTAB') + dxfPair(0, 'ENDSEC');

  // Entities (flip Y so SVG top-down matches CAD bottom-up cleanly)
  out += dxfPair(0, 'SECTION') + dxfPair(2, 'ENTITIES');

  const floorGap = width + 14;
  for (let f = 0; f < floors; f += 1) {
    const ox = f * floorGap;
    const floorTag = f === 0 ? 'GF' : `${f}F`;
    const roomLayer = f === 0 ? 'ROOMS_GF' : f === 1 ? 'ROOMS_1F' : 'ROOMS_2F';

    out += dxfRect('PLOT_BOUNDARY', ox, 0, width, depth);
    out += dxfText(
      'LABELS',
      ox + width / 2,
      depth + 2.5,
      1.6,
      `${plan.title || 'Illam Studio'} — ${floorTag} (${width}' x ${depth}')`
    );

    const sbW = Math.max(0, width - (setbacks.left || 0) - (setbacks.right || 0));
    const sbD = Math.max(0, depth - (setbacks.front || 0) - (setbacks.rear || 0));
    if (sbW > 0 && sbD > 0) {
      out += dxfRect('SETBACKS', ox + (setbacks.left || 0), setbacks.front || 0, sbW, sbD);
    }

    const floorRooms = (plan.rooms || []).filter((r) => r.floor === f);
    for (const r of floorRooms) {
      const rx = ox + (r.x || 0);
      const ry = depth - ((r.y || 0) + (r.d || 0));
      const rw = r.w || 0;
      const rd = r.d || 0;
      if (rw <= 0 || rd <= 0) continue;

      out += dxfRect(roomLayer, rx, ry, rw, rd);
      const txtH = Math.max(0.55, Math.min(1.0, Math.min(rw, rd) * 0.14));
      out += dxfText('LABELS', rx + rw / 2, ry + rd / 2 + txtH * 0.55, txtH, r.label || 'Room');
      out += dxfText(
        'LABELS',
        rx + rw / 2,
        ry + rd / 2 - txtH * 0.75,
        txtH * 0.78,
        `${rw}' x ${rd}'`
      );

      // Export recommended Electrical / Plumbing / AC / EV points
      for (const mp of computeRoomMepPoints(r)) {
        const mx = ox + mp.x;
        const my = depth - mp.y;
        const s = 0.35;
        out += dxfLine('MEP_POINTS', mx - s, my, mx + s, my);
        out += dxfLine('MEP_POINTS', mx, my - s, mx, my + s);
        out += dxfText('MEP_POINTS', mx, my + 0.55, 0.45, mp.code);
      }
    }
  }

  out += dxfPair(0, 'ENDSEC') + dxfPair(0, 'EOF');
  return out;
}

export function downloadPlanDxf(plan) {
  const dxf = generatePlanDxf(plan);
  const blob = new Blob([dxf], { type: 'application/dxf;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const slug = (plan.title || 'illam-plan')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug || 'illam-plan'}.dxf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
