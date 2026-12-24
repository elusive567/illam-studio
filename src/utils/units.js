/**
 * Indian-first architectural units, conversions, cost estimates,
 * and Tamil Nadu Vastu / tropical climate evaluation helpers.
 */

export const SQFT_PER_CENT = 435.6;
export const SQFT_PER_GROUND = 2400;
export const SQFT_PER_SQM = 10.7639;
export const M_PER_FT = 0.3048;

export const COST_TIERS = {
  economy: {
    id: 'economy',
    label: 'Economy',
    ratePerSqft: 1950,
    civilRatio: 0.72,
    note: 'Standard PPC, AAC/red brick, vitrified tiles, commercial ply',
  },
  standard: {
    id: 'standard',
    label: 'Standard',
    ratePerSqft: 2350,
    civilRatio: 0.66,
    note: 'Fe500D TMT, UPVC windows, GVT tiles, BWR/BWP ply interiors',
  },
  premium: {
    id: 'premium',
    label: 'Premium',
    ratePerSqft: 2950,
    civilRatio: 0.6,
    note: 'Teak doors, Athangudi/granite, HDHMR/PU modular, solar-ready',
  },
};

export function sqftToCents(sqft) {
  return sqft / SQFT_PER_CENT;
}

export function sqftToGrounds(sqft) {
  return sqft / SQFT_PER_GROUND;
}

export function sqftToSqm(sqft) {
  return sqft / SQFT_PER_SQM;
}

/**
 * Format a length in feet into Indian feet-inches (e.g. 12' 6") or metric meters (e.g. 3.81 m).
 */
export function formatLength(ft, unitSystem = 'indian') {
  const safe = Number(ft) || 0;
  if (unitSystem === 'metric') {
    return `${(safe * M_PER_FT).toFixed(2)} m`;
  }
  const totalInches = Math.round(safe * 12);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  if (inches === 0) return `${feet}'`;
  return `${feet}' ${inches}"`;
}

/**
 * Compact length for tight SVG dimension labels.
 */
export function formatLengthShort(ft, unitSystem = 'indian') {
  const safe = Number(ft) || 0;
  if (unitSystem === 'metric') {
    return `${(safe * M_PER_FT).toFixed(1)}m`;
  }
  const totalInches = Math.round(safe * 12);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return inches === 0 ? `${feet}'` : `${feet}'${inches}"`;
}

export function formatArea(sqft, unitSystem = 'indian') {
  const safe = Number(sqft) || 0;
  if (unitSystem === 'metric') {
    return `${sqftToSqm(safe).toFixed(1)} sq.m`;
  }
  return `${Math.round(safe).toLocaleString('en-IN')} sq.ft`;
}

export function formatINR(amount) {
  const value = Number(amount) || 0;
  if (value >= 1e7) {
    return `₹${(value / 1e7).toFixed(2)} Cr`;
  }
  if (value >= 1e5) {
    return `₹${(value / 1e5).toFixed(2)} Lakhs`;
  }
  return `₹${Math.round(value).toLocaleString('en-IN')}`;
}

export function getFloorLabel(index) {
  if (index === 0) return 'Ground Floor';
  if (index === 1) return 'First Floor';
  if (index === 2) return 'Second Floor';
  return `Floor ${index}`;
}

export function getFloorShortLabel(index) {
  if (index === 0) return 'GF';
  if (index === 1) return '1F';
  if (index === 2) return '2F';
  return `F${index}`;
}

/**
 * Rotate a canvas-relative edge ('N'|'S'|'E'|'W') into true compass direction,
 * given which compass side the road sits on (road is always drawn at the bottom / canvas 'S').
 */
const DIR_ORDER = ['N', 'E', 'S', 'W'];
export function canvasEdgeToCompass(canvasEdge, roadFacing = 'E') {
  // Bottom of plan (canvas 'S') corresponds to roadFacing
  const roadIdx = DIR_ORDER.indexOf(roadFacing);
  const canvasBottomIdx = 2; // 'S'
  const offset = (roadIdx - canvasBottomIdx + 4) % 4;
  const edgeIdx = DIR_ORDER.indexOf(canvasEdge);
  return DIR_ORDER[(edgeIdx + offset) % 4];
}

export function compassToCanvasEdge(compassDir, roadFacing = 'E') {
  const roadIdx = DIR_ORDER.indexOf(roadFacing);
  const canvasBottomIdx = 2;
  const offset = (roadIdx - canvasBottomIdx + 4) % 4;
  const dirIdx = DIR_ORDER.indexOf(compassDir);
  return DIR_ORDER[(dirIdx - offset + 4) % 4];
}

/**
 * Convert normalized plot coordinates (nx, ny in [0,1]) where bottom (ny=1) faces the road
 * into compass-oriented 3x3 Vastu quadrant labels.
 */
export function getCompassPoint(nx, ny, roadFacing = 'E') {
  // Vector from center in canvas space: x right, y down (bottom = road)
  const vx = nx - 0.5;
  const vy = ny - 0.5;

  // Determine rotation so road (0, 1) maps to compass roadFacing vector:
  // Compass basis: North=(0,-1), East=(1,0), South=(0,1), West=(-1,0)
  let cx = vx;
  let cy = vy;
  if (roadFacing === 'S') {
    cx = vx;
    cy = vy;
  } else if (roadFacing === 'E') {
    // bottom (+y) -> East (+x), top (-y) -> West (-x), right (+x) -> North (-y), left (-x) -> South (+y)
    cx = vy;
    cy = -vx;
  } else if (roadFacing === 'N') {
    // bottom (+y) -> North (-y), right (+x) -> West (-x)
    cx = -vx;
    cy = -vy;
  } else if (roadFacing === 'W') {
    // bottom (+y) -> West (-x), right (+x) -> South (+y)
    cx = -vy;
    cy = vx;
  }
  return { cx, cy }; // cx: -0.5 W .. +0.5 E, cy: -0.5 N .. +0.5 S
}

export function getVastuZone(nx, ny, roadFacing = 'E') {
  const { cx, cy } = getCompassPoint(nx, ny, roadFacing);
  const col = cx < -0.167 ? 'W' : cx > 0.167 ? 'E' : 'C';
  const row = cy < -0.167 ? 'N' : cy > 0.167 ? 'S' : 'C';

  if (row === 'C' && col === 'C') return { code: 'C', name: 'Center', sanskrit: 'Brahmasthan' };
  if (row === 'N' && col === 'E') return { code: 'NE', name: 'North-East', sanskrit: 'Ishanya' };
  if (row === 'S' && col === 'E') return { code: 'SE', name: 'South-East', sanskrit: 'Agni' };
  if (row === 'S' && col === 'W') return { code: 'SW', name: 'South-West', sanskrit: 'Nairutya' };
  if (row === 'N' && col === 'W') return { code: 'NW', name: 'North-West', sanskrit: 'Vayu' };
  if (row === 'N') return { code: 'N', name: 'North', sanskrit: 'Kubera' };
  if (row === 'E') return { code: 'E', name: 'East', sanskrit: 'Indra' };
  if (row === 'S') return { code: 'S', name: 'South', sanskrit: 'Yama' };
  return { code: 'W', name: 'West', sanskrit: 'Varuna' };
}

/**
 * Compute full area, FSI, coverage, and indicative TN budget metrics.
 */
export function calculatePlanMetrics(plan, tierId = 'standard') {
  const plotArea = Math.max(1, (plan.plot.width || 0) * (plan.plot.depth || 0));
  const perFloor = {};
  let totalBuiltUp = 0;
  let groundCovered = 0;
  let openToSkyArea = 0;
  let semiOpenArea = 0;
  let sumpArea = 0;

  for (let f = 0; f < plan.plot.floors; f++) {
    perFloor[f] = 0;
  }

  for (const room of plan.rooms) {
    if (room.floor >= plan.plot.floors) continue;
    const area = Math.max(0, room.w * room.d);
    if (room.type === 'sump_rwh') {
      sumpArea += area;
      continue;
    }
    if (room.openToSky) {
      openToSkyArea += area;
      continue;
    }
    // Count semi-open (thinnai, porch, balcony) at 50% built-up equivalent for cost, full footprint for coverage
    const isSemi = room.semiOpen;
    const billedArea = isSemi ? area * 0.6 : area;
    if (isSemi) semiOpenArea += area;
    perFloor[room.floor] = (perFloor[room.floor] || 0) + billedArea;
    totalBuiltUp += billedArea;
    if (room.floor === 0) {
      groundCovered += area;
    }
  }

  const carpetArea = totalBuiltUp * 0.82;
  const fsi = totalBuiltUp / plotArea;
  const coveragePct = Math.min(100, (groundCovered / plotArea) * 100);
  const openAreaGround = Math.max(0, plotArea - groundCovered);
  const openPct = Math.max(0, Math.min(100, (openAreaGround / plotArea) * 100));

  const tier = COST_TIERS[tierId] || COST_TIERS.standard;
  const estimatedCost = totalBuiltUp * tier.ratePerSqft;
  const civilCost = estimatedCost * tier.civilRatio;
  const interiorCost = estimatedCost * (1 - tier.civilRatio);

  // Also calculate compound wall & sump allowance (indicative)
  const effectiveBuiltUp = Math.round(totalBuiltUp);

  return {
    plotArea,
    plotCents: sqftToCents(plotArea),
    plotGrounds: sqftToGrounds(plotArea),
    plotSqm: sqftToSqm(plotArea),
    perFloor,
    totalBuiltUp: effectiveBuiltUp,
    carpetArea: Math.round(carpetArea),
    groundCovered: Math.round(groundCovered),
    openToSkyArea: Math.round(openToSkyArea),
    semiOpenArea: Math.round(semiOpenArea),
    sumpArea: Math.round(sumpArea),
    fsi,
    coveragePct,
    openPct,
    tier,
    estimatedCost,
    civilCost,
    interiorCost,
  };
}

/**
 * Evaluate practical Vastu & Tamil Nadu tropical climate checks on the plan.
 */
export function evaluateDesignChecks(plan) {
  const checks = [];
  const { width, depth, roadFacing, setbacks, floors } = plan.plot;
  const activeRooms = plan.rooms.filter((r) => r.floor < floors);

  // 1. Setback encroachment check
  let encroachmentCount = 0;
  for (const r of activeRooms) {
    if (r.type === 'porch' || r.type === 'sump_rwh' || r.type === 'thinnai') continue;
    if (
      r.x < setbacks.left - 0.05 ||
      r.x + r.w > width - setbacks.right + 0.05 ||
      r.y < setbacks.rear - 0.05 ||
      r.y + r.d > depth - setbacks.front + 0.05
    ) {
      encroachmentCount++;
    }
  }
  if (encroachmentCount === 0) {
    checks.push({
      status: 'pass',
      title: 'Setbacks Respected',
      detail: 'All enclosed rooms sit neatly inside your CMDA/DTCP setback envelope.',
    });
  } else {
    checks.push({
      status: 'tip',
      title: `${encroachmentCount} Room(s) Touch Setbacks`,
      detail: 'Check minimum open setback rules for your local DTCP / CMDA plot width.',
    });
  }

  // 2. Pooja room NE check
  const pooja = activeRooms.find((r) => r.type === 'pooja');
  if (pooja) {
    const z = getVastuZone((pooja.x + pooja.w / 2) / width, (pooja.y + pooja.d / 2) / depth, roadFacing);
    if (['NE', 'N', 'E'].includes(z.code)) {
      checks.push({
        status: 'pass',
        title: `Pooja in ${z.name} (${z.sanskrit})`,
        detail: 'Ideal morning-sun orientation per Vastu & Tamil tradition.',
      });
    } else {
      checks.push({
        status: 'tip',
        title: `Pooja in ${z.name} (${z.sanskrit})`,
        detail: 'Traditionally preferred in North-East (Ishanya) for gentle morning light.',
      });
    }
  }

  // 3. Kitchen SE / NW check
  const kitchen = activeRooms.find((r) => r.type === 'kitchen_wet' || r.type === 'kitchen_dry');
  if (kitchen) {
    const z = getVastuZone(
      (kitchen.x + kitchen.w / 2) / width,
      (kitchen.y + kitchen.d / 2) / depth,
      roadFacing
    );
    if (['SE', 'NW'].includes(z.code)) {
      checks.push({
        status: 'pass',
        title: `Kitchen in ${z.name} (${z.sanskrit})`,
        detail: 'Well-placed for Vastu and South Indian morning heat ventilation.',
      });
    } else {
      checks.push({
        status: 'tip',
        title: `Kitchen in ${z.name} (${z.sanskrit})`,
        detail: 'SE (Agni) is ideal, or NW (Vayu) as secondary choice.',
      });
    }
  }

  // 4. Master Bedroom SW check
  const master = activeRooms.find((r) => r.type === 'master_bed');
  if (master) {
    const z = getVastuZone(
      (master.x + master.w / 2) / width,
      (master.y + master.d / 2) / depth,
      roadFacing
    );
    if (z.code === 'SW' || z.code === 'S' || z.code === 'W') {
      checks.push({
        status: 'pass',
        title: `Master Bed in ${z.name} (${z.sanskrit})`,
        detail: 'Good structural stability zone; add thick walls/chajja shading if West-facing.',
      });
    } else {
      checks.push({
        status: 'tip',
        title: `Master Bed in ${z.name} (${z.sanskrit})`,
        detail: 'South-West (Nairutya) is traditionally preferred for the primary bedroom.',
      });
    }
  }

  // 5. Passive cooling & Mutram check
  const mutram = activeRooms.find((r) => r.type === 'mutram' || r.openToSky);
  if (mutram) {
    checks.push({
      status: 'pass',
      title: 'Passive Courtyard Cooling',
      detail: 'Open-to-sky Mutram drives stack ventilation for hot Tamil Nadu summers.',
    });
  } else {
    checks.push({
      status: 'info',
      title: 'Add a Lightwell or Mutram',
      detail: 'Even a 6\'×6\' skylight shaft cuts daytime lighting and heat buildup.',
    });
  }

  // 6. RWH / Sump check
  const sump = activeRooms.find((r) => r.type === 'sump_rwh');
  if (sump) {
    checks.push({
      status: 'pass',
      title: 'Rainwater Harvesting / Sump',
      detail: 'Mandatory in Tamil Nadu municipalities — reserved on plot.',
    });
  } else {
    checks.push({
      status: 'info',
      title: 'Reserve Sump & RWH Pit',
      detail: 'TN building rules mandate rainwater harvesting; place an underground sump near the gate.',
    });
  }

  return checks;
}

/**
 * Clamp value between min and max.
 */
export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function snapTo(val, step = 0.5) {
  return Math.round(val / step) * step;
}

export function uid(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}
