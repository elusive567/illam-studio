/**
 * Computes recommended Electrical, Plumbing, Split AC, and EV/RWH MEP points
 * for each room type in world feet (used by both 2D Floor Plan overlay & DXF export).
 */

export const MEP_LEGEND = [
  { kind: 'elec', label: 'Electrical / DB / 16A', color: '#b88635' },
  { kind: 'plumb', label: 'Plumbing / RO / Trap', color: '#2b7a94' },
  { kind: 'ac', label: 'Split AC + Drain', color: '#b85032' },
  { kind: 'ev', label: 'EV / Rainwater RWH', color: '#2f664f' },
];

export const MEP_COLOR_MAP = Object.fromEntries(MEP_LEGEND.map((m) => [m.kind, m.color]));

export function computeRoomMepPoints(room) {
  const x = Number(room.x) || 0;
  const y = Number(room.y) || 0;
  const w = Number(room.w) || 0;
  const d = Number(room.d) || 0;
  if (w < 2 || d < 2) return [];

  const pt = (suffix, kind, code, label, fx, fy) => ({
    id: `${room.id}_mep_${suffix}`,
    kind,
    code,
    label,
    x: x + w * fx,
    y: y + d * fy,
  });

  switch (room.type) {
    case 'living':
      return [
        pt('db', 'elec', 'DB', '3-Phase DB + Inverter', 0.14, 0.85),
        pt('tv', 'elec', 'TV/16A', 'TV Console & 16A Socket', 0.86, 0.5),
        pt('ac', 'ac', 'AC', 'Split AC Point + Drain', 0.84, 0.18),
        pt('wifi', 'elec', 'WiFi', 'Fiber ONT / Router Point', 0.16, 0.2),
      ];
    case 'kitchen_wet':
    case 'kitchen_dry':
      return [
        pt('hob', 'elec', '16A', 'Hob / Chimney / Microwave', 0.5, 0.2),
        pt('ro', 'plumb', 'RO', 'RO Purifier + Drain', 0.18, 0.22),
        pt('ft', 'plumb', 'FT', 'Sink Floor Trap', 0.24, 0.72),
      ];
    case 'master_bed':
    case 'bedroom':
      return [
        pt('ac', 'ac', 'AC', 'Split AC + Concealed Drain', 0.82, 0.18),
        pt('sw2', 'elec', '2W', '2-Way Bedside Switch', 0.2, 0.45),
        pt('skt', 'elec', '16A', 'Study / Vanity 16A Socket', 0.78, 0.78),
      ];
    case 'bath':
      return [
        pt('gy', 'elec', 'GY', 'Geyser 16A Point', 0.26, 0.24),
        pt('ex', 'elec', 'EX', 'Exhaust Fan Point', 0.74, 0.24),
        pt('nt', 'plumb', 'NT', 'Nahani Trap (1:60 Slope)', 0.5, 0.72),
      ];
    case 'porch':
      return [
        pt('ev', 'ev', 'EV', '32A EV Charger Conduit', 0.24, 0.28),
        pt('rwh', 'ev', 'RWH', 'Terrace Downpipe to RWH', 0.8, 0.82),
      ];
    case 'utility':
      return [
        pt('wm', 'plumb', 'WM', 'Washing Machine 16A + Inlet/Drain', 0.5, 0.5),
      ];
    case 'staircase':
      return [
        pt('rwp', 'ev', 'RWP', 'Rainwater Downpipe', 0.82, 0.18),
      ];
    default:
      return [];
  }
}
