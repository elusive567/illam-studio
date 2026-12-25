/**
 * Indian-first architectural units, conversions, TN city pricing multipliers,
 * TNCDBR 2019 guidance, accurate Carpet vs. Built-Up (Plinth) math,
 * All-In turnkey budget, and Tamil Nadu Vastu / climate / alignment checks.
 */

export const SQFT_PER_CENT = 435.6;
export const SQFT_PER_GROUND = 2400;
export const SQFT_PER_SQM = 10.7639;
export const M_PER_FT = 0.3048;

export const TN_CITIES = {
  chennai: {
    id: 'chennai',
    label: 'Chennai / ECR (Coastal)',
    shortLabel: 'Chennai',
    multiplier: 1.08,
    note: 'Coastal CRS steel & metro labour (+8%)',
  },
  coimbatore: {
    id: 'coimbatore',
    label: 'Coimbatore / Tiruppur',
    shortLabel: 'Coimbatore',
    multiplier: 1.0,
    note: 'Baseline TN metro rate',
  },
  erode: {
    id: 'erode',
    label: 'Erode (Kongu / Cauvery Belt)',
    shortLabel: 'Erode',
    multiplier: 0.95,
    note: 'TN PWD +5% Corp tier; Kongu quarry & Cauvery brick belt (-5% vs Cbe)',
  },
  madurai: {
    id: 'madurai',
    label: 'Madurai / Southern TN',
    shortLabel: 'Madurai',
    multiplier: 0.94,
    note: 'Moderate inland labour (-6%)',
  },
  trichy: {
    id: 'trichy',
    label: 'Trichy / Salem / Vellore',
    shortLabel: 'Trichy/Salem',
    multiplier: 0.93,
    note: 'Central TN rate (-7%)',
  },
  town: {
    id: 'town',
    label: 'Tier-2 / Panchayat Town',
    shortLabel: 'Tier-2 Town',
    multiplier: 0.88,
    note: 'Lower labour, check material haulage (-12%)',
  },
};

export const TN_CITY_LIST = Object.values(TN_CITIES);

export const DEFAULT_SITE_BRIEF = {
  soilType: 'red_earth',
  plotShape: 'rectangular',
  neighborLeft: 'open',
  neighborRight: 'open',
  neighborRear: 'open',
  occupants: 4,
  elderFriendlyGF: true,
  futureExpansion: 'g_plus_1',
  cars: 1,
  twoWheelers: 2,
  solarReady: true,
  evCharger: true,
  approvalBody: 'cmda',
  priorityNotes: '',
};

export const SOIL_TYPES = [
  { id: 'red_earth', label: 'Red Earth (Lateritic)' },
  { id: 'clay', label: 'Clay / Alluvial' },
  { id: 'coastal_sand', label: 'Coastal Sand (Chennai/ECR)' },
  { id: 'black_cotton', label: 'Black Cotton (Expansive)' },
  { id: 'rocky', label: 'Rocky / Hard Strata' },
];

export const PLOT_SHAPES = [
  { id: 'rectangular', label: 'Rectangular (90°)' },
  { id: 'skewed', label: 'Slightly Skewed (FMB)' },
  { id: 'corner', label: 'Corner Plot (2 Roads)' },
];

export const NEIGHBOR_OPTIONS = [
  { id: 'open', label: 'Open / Vacant' },
  { id: 'low', label: '1–2F House' },
  { id: 'tall', label: '3F+ Wall' },
];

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

export const SITE_AND_APPROVALS_RATIO = 0.15;
export const WALL_THICKNESS_FACTOR = 1.14;

export function normalizePlan(rawPlan) {
  const base = rawPlan && typeof rawPlan === 'object' ? rawPlan : {};
  const p = base.plot && typeof base.plot === 'object' ? base.plot : {};
  const sb = p.siteBrief && typeof p.siteBrief === 'object' ? p.siteBrief : {};
  const setters = p.setbacks && typeof p.setbacks === 'object' ? p.setbacks : {};

  return {
    title: base.title || 'My Tamil Nadu Dream Home',
    plot: {
      city: TN_CITIES[p.city] ? p.city : 'chennai',
      masonryType: ['aac', 'red_brick', 'concrete_block'].includes(p.masonryType) ? p.masonryType : 'aac',
      exteriorPaintType: ['basic_exterior', 'weatherproof_elastomeric', 'silicone_coastal', 'textured_stone'].includes(p.exteriorPaintType)
        ? p.exteriorPaintType
        : 'weatherproof_elastomeric',
      terraceCoatingType: ['cement_screed', 'heat_reflective', 'brickbat_coba', 'pu_membrane_cool_tiles'].includes(p.terraceCoatingType)
        ? p.terraceCoatingType
        : 'heat_reflective',
      width: Number(p.width) || 30,
      depth: Number(p.depth) || 40,
      roadFacing: ['N', 'E', 'S', 'W'].includes(p.roadFacing) ? p.roadFacing : 'E',
      roadWidthFt: Number(p.roadWidthFt) || 30,
      plinthHeightFt: Number(p.plinthHeightFt) || 2.5,
      slabThicknessIn: Number(p.slabThicknessIn) || 5,
      floors: Math.max(1, Math.min(3, Number(p.floors) || 2)),
      outerWallIn: Number(p.outerWallIn) || 9,
      innerWallIn: Number(p.innerWallIn) || 4.5,
      ceilingHeightFt: Number(p.ceilingHeightFt) || 10,
      setbacks: {
        front: Number(setters.front ?? 5),
        rear: Number(setters.rear ?? 2.5),
        left: Number(setters.left ?? 2.5),
        right: Number(setters.right ?? 2.5),
      },
      wallFinish: p.wallFinish || 'lime_white',
      roofStyle: p.roofStyle || 'flat_cool',
      siteBrief: {
        ...DEFAULT_SITE_BRIEF,
        ...sb,
      },
    },
    rooms: Array.isArray(base.rooms) ? base.rooms : [],
    specShortlist: Array.isArray(base.specShortlist) ? base.specShortlist : [],
  };
}

export function sqftToCents(sqft) {
  return sqft / SQFT_PER_CENT;
}

export function sqftToGrounds(sqft) {
  return sqft / SQFT_PER_GROUND;
}

export function sqftToSqm(sqft) {
  return sqft / SQFT_PER_SQM;
}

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

const DIR_ORDER = ['N', 'E', 'S', 'W'];
export function canvasEdgeToCompass(canvasEdge, roadFacing = 'E') {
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

export function getCompassPoint(nx, ny, roadFacing = 'E') {
  const vx = nx - 0.5;
  const vy = ny - 0.5;
  let cx = vx;
  let cy = vy;
  if (roadFacing === 'S') {
    cx = vx;
    cy = vy;
  } else if (roadFacing === 'E') {
    cx = vy;
    cy = -vx;
  } else if (roadFacing === 'N') {
    cx = -vx;
    cy = -vy;
  } else if (roadFacing === 'W') {
    cx = -vy;
    cy = vx;
  }
  return { cx, cy };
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
  if (col === 'E') return { code: 'E', name: 'East', sanskrit: 'Indra' };
  if (row === 'S') return { code: 'S', name: 'South', sanskrit: 'Yama' };
  return { code: 'W', name: 'West', sanskrit: 'Varuna' };
}

export function calculatePlanMetrics(plan, tierId = 'standard') {
  const plotArea = Math.max(1, (plan.plot.width || 0) * (plan.plot.depth || 0));
  const roadWidthFt = Number(plan.plot.roadWidthFt) || 30;
  const cityMeta = TN_CITIES[plan.plot.city] || TN_CITIES.chennai;
  const perFloor = {};
  const perFloorCarpet = {};
  let totalCarpet = 0;
  let totalBuiltUp = 0;
  let groundCovered = 0;
  let openToSkyArea = 0;
  let semiOpenArea = 0;
  let sumpArea = 0;

  for (let f = 0; f < plan.plot.floors; f++) {
    perFloor[f] = 0;
    perFloorCarpet[f] = 0;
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
    if (room.semiOpen) {
      semiOpenArea += area;
      const equivBuiltUp = area * 0.6;
      perFloor[room.floor] = (perFloor[room.floor] || 0) + equivBuiltUp;
      totalBuiltUp += equivBuiltUp;
    } else {
      perFloorCarpet[room.floor] = (perFloorCarpet[room.floor] || 0) + area;
      totalCarpet += area;
      const roomBuiltUp = area * WALL_THICKNESS_FACTOR;
      perFloor[room.floor] = (perFloor[room.floor] || 0) + roomBuiltUp;
      totalBuiltUp += roomBuiltUp;
    }
    if (room.floor === 0) {
      groundCovered += area * (room.semiOpen ? 1 : WALL_THICKNESS_FACTOR);
    }
  }

  const effectiveBuiltUp = Math.round(totalBuiltUp);
  const fsi = effectiveBuiltUp / plotArea;
  const coveragePct = Math.min(100, (groundCovered / plotArea) * 100);
  const openAreaGround = Math.max(0, plotArea - groundCovered);
  const openPct = Math.max(0, Math.min(100, (openAreaGround / plotArea) * 100));

  const permittedFsiNote =
    roadWidthFt >= 20
      ? 'Up to 2.0 (≤12m ht, min setbacks)'
      : 'Verify local body (narrow road <20\')';
  const recommendedMaxFsi = roadWidthFt >= 20 ? 2.0 : 1.5;

  const tier = COST_TIERS[tierId] || COST_TIERS.standard;
  const effectiveRatePerSqft = Math.round(tier.ratePerSqft * cityMeta.multiplier);
  const estimatedCost = effectiveBuiltUp * effectiveRatePerSqft;
  const civilCost = estimatedCost * tier.civilRatio;
  const interiorCost = estimatedCost * (1 - tier.civilRatio);
  const siteAndApprovalsCost = estimatedCost * SITE_AND_APPROVALS_RATIO;
  const allInCost = estimatedCost + siteAndApprovalsCost;

  const floorToFloorFt = (plan.plot.ceilingHeightFt || 10) + (plan.plot.slabThicknessIn || 5) / 12;
  const requiredRisers = Math.ceil((floorToFloorFt * 12) / 6.5);

  return {
    plotArea,
    plotCents: sqftToCents(plotArea),
    plotGrounds: sqftToGrounds(plotArea),
    plotSqm: sqftToSqm(plotArea),
    cityMeta,
    perFloor,
    perFloorCarpet,
    totalBuiltUp: effectiveBuiltUp,
    carpetArea: Math.round(totalCarpet),
    groundCovered: Math.round(groundCovered),
    openToSkyArea: Math.round(openToSkyArea),
    semiOpenArea: Math.round(semiOpenArea),
    sumpArea: Math.round(sumpArea),
    fsi,
    permittedFsiNote,
    recommendedMaxFsi,
    coveragePct,
    openPct,
    tier,
    effectiveRatePerSqft,
    estimatedCost,
    civilCost,
    interiorCost,
    siteAndApprovalsCost,
    allInCost,
    floorToFloorFt,
    requiredRisers,
  };
}

function overlapArea(a, b) {
  const ox = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
  const oy = Math.max(0, Math.min(a.y + a.d, b.y + b.d) - Math.max(a.y, b.y));
  return ox * oy;
}

function rectsOverlapRatio(a, b) {
  const area = overlapArea(a, b);
  const minArea = Math.max(1, Math.min(a.w * a.d, b.w * b.d));
  return area / minArea;
}

export function evaluateDesignChecks(plan) {
  const checks = [];
  const { width, depth, roadFacing, setbacks, floors, ceilingHeightFt, slabThicknessIn } = plan.plot;
  const roadWidthFt = Number(plan.plot.roadWidthFt) || 30;
  const activeRooms = plan.rooms.filter((r) => r.floor < floors);

  if (roadWidthFt < 20 && floors >= 3) {
    checks.push({
      status: 'tip',
      title: `Narrow Road (${roadWidthFt}') for G+2`,
      detail: "TNCDBR 2019 restricts height/FSI on roads under 20'. Verify setback/FSI with a licensed TN architect.",
    });
  } else {
    checks.push({
      status: 'pass',
      title: `Road Width: ${roadWidthFt}' (TNCDBR Check)`,
      detail:
        roadWidthFt >= 30
          ? 'Wide approach road generally supports up to FSI 2.0 & comfortable car turning.'
          : 'Confirm exact street width in your FMB / patta sketch for front setback rule.',
    });
  }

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

  const f2fFt = (ceilingHeightFt || 10) + (slabThicknessIn || 5) / 12;
  const risers = Math.ceil((f2fFt * 12) / 6.5);
  const stairs = activeRooms.filter((r) => r.type === 'staircase');
  if (floors > 1) {
    if (stairs.length === 0) {
      checks.push({
        status: 'tip',
        title: 'No Staircase Placed',
        detail: `Multi-floor home needs a staircase (~${risers} steps at 6.5" riser for ${f2fFt.toFixed(1)}' floor-to-floor).`,
      });
    } else {
      const tinyStair = stairs.find((s) => s.w * s.d < 62);
      if (tinyStair) {
        checks.push({
          status: 'tip',
          title: `Staircase May Feel Tight (${Math.round(tinyStair.w * tinyStair.d)} sq.ft)`,
          detail: `Target ≥ 7'×11' (${risers} steps @ ~6.5" riser, 10" tread) for safe dog-leg turn & landing.`,
        });
      } else {
        checks.push({
          status: 'pass',
          title: `Staircase Sized (~${risers} Risers)`,
          detail: `Footprint supports comfortable 6"–6.5" risers for ${f2fFt.toFixed(1)}' floor-to-floor height.`,
        });
      }
    }

    const gfStair = activeRooms.find((r) => r.floor === 0 && r.type === 'staircase');
    const ffStair = activeRooms.find((r) => r.floor === 1 && r.type === 'staircase');
    if (gfStair && ffStair) {
      if (rectsOverlapRatio(gfStair, ffStair) >= 0.5) {
        checks.push({
          status: 'pass',
          title: 'Staircase Vertically Aligned',
          detail: 'GF & 1F staircases stack cleanly — saves structural beams and slab cutouts.',
        });
      } else {
        checks.push({
          status: 'tip',
          title: 'Staircases Offset Across Floors',
          detail: 'Toggle "GF Ghost Underlay" while editing 1F to align staircase & plumbing stacks.',
        });
      }
    }

    const gfBaths = activeRooms.filter(
      (r) => r.floor === 0 && (r.type === 'bath' || r.type === 'kitchen_wet' || r.type === 'utility')
    );
    const ffBaths = activeRooms.filter((r) => r.floor === 1 && r.type === 'bath');
    if (ffBaths.length > 0 && gfBaths.length > 0) {
      const anyAligned = ffBaths.some((fb) => gfBaths.some((gb) => rectsOverlapRatio(fb, gb) >= 0.5));
      if (anyAligned) {
        checks.push({
          status: 'pass',
          title: 'Wet Plumbing Stack Aligned',
          detail: 'Upper bath aligns over GF wet zone (≥50% overlap) for straight vertical SWR drainage.',
        });
      } else {
        checks.push({
          status: 'tip',
          title: 'Check Upper Bath Pipe Routing',
          detail: 'Try stacking 1F bath directly over GF bath/utility to avoid pipes crossing living ceilings.',
        });
      }
    }
  }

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

  const mutram = activeRooms.find((r) => r.type === 'mutram' || (r.openToSky && r.type !== 'sump_rwh'));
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
      detail: "Even a 6'×6' skylight shaft cuts daytime lighting and heat buildup.",
    });
  }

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

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function snapTo(val, step = 0.5) {
  return Math.round(val / step) * step;
}

export function uid(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}
