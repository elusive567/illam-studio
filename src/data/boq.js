/**
 * UltraTech-style Material Quantity (BOQ) Calculator, Exterior Paint & Terrace Coating
 * Lifecycle / Annual Finishing Planner, 5-Stage TN Cashflow, Brick&Bolt-style Tamil Nadu
 * Brand Matrix, and HomeLane-style Live Room & Whole-Home Interior Estimator.
 */

export const GRADE_LABELS = {
  basic: 'Basic',
  standard: 'Standard',
  premium: 'Premium',
};

export const MASONRY_TYPES = [
  { id: 'aac', label: 'AAC Blocks (6"/8")', unit: 'Blocks', perSqft: 1.35, rates: { basic: 48, standard: 56, premium: 68 } },
  { id: 'red_brick', label: 'Chamber Red Bricks', unit: 'Bricks', perSqft: 11, rates: { basic: 8.5, standard: 10.5, premium: 12.5 } },
  { id: 'concrete_block', label: 'Solid Concrete Blocks', unit: 'Blocks', perSqft: 2.0, rates: { basic: 36, standard: 42, premium: 50 } },
];

export const EXTERIOR_PAINT_OPTIONS = [
  {
    id: 'basic_exterior',
    label: 'Basic Exterior Emulsion (Asian Ace / Berger Walmasta)',
    shortLabel: 'Basic Emulsion',
    initialRate: 18,
    rates: { basic: 15, standard: 18, premium: 22 },
    repaintYears: 3,
    annualWashRate: 2.5,
    warranty: '3–4 yrs',
    note: 'Low upfront cost; fades faster in harsh TN sun & NE monsoon',
  },
  {
    id: 'weatherproof_elastomeric',
    label: 'Weatherproof Anti-Algal (Apex Ultima / Weathershield)',
    shortLabel: 'Weatherproof Anti-Algal',
    initialRate: 28,
    rates: { basic: 24, standard: 28, premium: 34 },
    repaintYears: 6,
    annualWashRate: 2.0,
    warranty: '7 yrs',
    note: 'Sweet spot for TN heat, rain & dust resistance',
  },
  {
    id: 'silicone_coastal',
    label: 'Coastal Elastomeric Silicone (Ultima Protek / Powerflexx)',
    shortLabel: 'Coastal Silicone',
    initialRate: 42,
    rates: { basic: 36, standard: 42, premium: 48 },
    repaintYears: 10,
    annualWashRate: 1.5,
    warranty: '10–12 yrs',
    note: 'Crack-bridging & salt-mist shield for Chennai/ECR',
  },
  {
    id: 'textured_stone',
    label: 'Exterior Texture / Heritage Lime-Chunam Finish',
    shortLabel: 'Texture / Lime Finish',
    initialRate: 58,
    rates: { basic: 48, standard: 58, premium: 72 },
    repaintYears: 12,
    annualWashRate: 1.2,
    warranty: '12+ yrs',
    note: 'Architectural facade texture with minimal touch-ups',
  },
];

export const TERRACE_COATING_OPTIONS = [
  {
    id: 'cement_screed',
    label: 'Cement Screed + Dr. Fixit LW+ Integral Waterproofing',
    shortLabel: 'Cement Screed + LW+',
    initialRate: 45,
    rates: { basic: 38, standard: 45, premium: 55 },
    recoatYears: 4,
    annualCheckRate: 4.0,
    tempDrop: '1–2°C',
    note: 'Basic slope screed; needs frequent crack sealing',
  },
  {
    id: 'heat_reflective',
    label: 'Cool-Roof Elastomeric Coating (SmartCare Damp Proof / Fosroc)',
    shortLabel: 'Cool-Roof Elastomeric',
    initialRate: 72,
    rates: { basic: 60, standard: 72, premium: 88 },
    recoatYears: 6,
    annualCheckRate: 3.5,
    tempDrop: '4–6°C',
    note: 'White fibre-reinforced elastomeric film; lowers top-floor heat',
  },
  {
    id: 'brickbat_coba',
    label: 'Traditional TN Brickbat Coba + Surki + Pressed Weathering Tiles',
    shortLabel: 'Brickbat Coba + Tiles',
    initialRate: 115,
    rates: { basic: 98, standard: 115, premium: 135 },
    recoatYears: 10,
    annualCheckRate: 2.5,
    tempDrop: '5–7°C',
    note: 'Time-tested TN thermal mass; durable walkable terrace',
  },
  {
    id: 'pu_membrane_cool_tiles',
    label: 'PU Liquid Membrane + High-SRI White Cool-Roof Tiles',
    shortLabel: 'PU + Cool-Roof Tiles',
    initialRate: 155,
    rates: { basic: 135, standard: 155, premium: 185 },
    recoatYears: 15,
    annualCheckRate: 2.0,
    tempDrop: '6–8°C',
    note: 'Best long-term leak protection & solar heat reflection',
  },
];

export const STAGE_CASHFLOW = [
  { id: 's1', stage: '1. Foundation & Plinth', pct: 0.15, desc: 'Excavation, PCC, footing, plinth beam, sump & anti-termite' },
  { id: 's2', stage: '2. RCC Frame & Roof Slabs', pct: 0.3, desc: 'Columns, beams, lintels, chajjas & curing' },
  { id: 's3', stage: '3. Masonry & Plastering', pct: 0.2, desc: 'Brick/AAC walls, electrical conduits & smooth plaster' },
  { id: 's4', stage: '4. MEP, Flooring & Doors', pct: 0.2, desc: 'CPVC/SWR plumbing, tiles, UPVC/teak frames & putty' },
  { id: 's5', stage: '5. Interiors, Paint & Handover', pct: 0.15, desc: 'Modular woodwork, painting, EB/solar & snag-list' },
];

export const BRAND_MATRIX = [
  {
    category: 'Cement (OPC 53 / PPC)',
    economy: 'Coromandel / Chettinad / Zuari',
    standard: 'Ramco / Dalmia / ACC Suraksha',
    premium: 'UltraTech Super / Ramco Supergrade',
  },
  {
    category: 'TMT Steel (IS:1786)',
    economy: 'ARS / Agni / Pulkit Fe500D',
    standard: 'JSW Neosteel / SAIL Fe500D',
    premium: 'Tata Tiscon CRS / JSW Neosteel Fe550D',
  },
  {
    category: 'Wall Masonry',
    economy: 'Solid Concrete Blocks (6"/4")',
    standard: 'AAC Blocks (UltraTech Xtralite / Aerocon)',
    premium: 'Porotherm / Red Chamber Bricks + Insulation',
  },
  {
    category: 'Plumbing (CPVC / SWR)',
    economy: 'Supreme / Sudhakar',
    standard: 'Ashirvad / Finolex',
    premium: 'Ashirvad / Astral FlowGuard Plus',
  },
  {
    category: 'Electrical & Breakers',
    economy: 'Orbit / Anchor Roma',
    standard: 'Finolex / Polycab FRLS + Legrand MCB',
    premium: 'Polycab Green + Schneider / Legrand Arteor',
  },
  {
    category: 'Sanitary & CP Fittings',
    economy: 'Parryware / Cera Basic',
    standard: 'Jaquar / Hindware / Kohler Essentials',
    premium: 'Kohler / Grohe / Geberit Concealed',
  },
  {
    category: 'Windows & Main Door',
    economy: 'Powder-coated Aluminium + Flush Door',
    standard: 'UPVC (2.5-track w/ mesh) + Ghana Teak',
    premium: 'Acoustic UPVC / Teak + Burma Teak Carved',
  },
  {
    category: 'Flooring & Paint',
    economy: 'Ceramic / Basic Vitrified + Tractor Emulsion',
    standard: 'GVT Matte Vitrified + Asian Apex Ultima',
    premium: 'Athangudi / Granite / Marble + Royale / PU',
  },
  {
    category: 'Exterior Paint & Weather Shield',
    economy: 'Asian Ace / Berger Walmasta',
    standard: 'Asian Apex Ultima / Dulux Weathershield',
    premium: 'Asian Apex Ultima Protek / Dulux Powerflexx',
  },
  {
    category: 'Terrace Waterproofing & Cool Roof',
    economy: 'Dr. Fixit LW+ Cement Screed',
    standard: 'Asian SmartCare Damp Proof / Fosroc RFX',
    premium: 'PU Membrane + High-SRI White Cool Tiles / Brickbat Coba',
  },
];

export function estimateExteriorAreas(plan, metrics) {
  const builtUp = Math.max(0, metrics.totalBuiltUp || 0);
  if (builtUp <= 0) {
    return { exteriorWallSqft: 0, terraceSqft: 0 };
  }
  const floors = Math.max(1, plan.plot?.floors || 1);
  const gfRooms = (plan.rooms || []).filter(
    (r) => r.floor === 0 && r.type !== 'sump_rwh' && !r.openToSky
  );

  let perimeter = 0;
  if (gfRooms.length > 0) {
    const minX = Math.min(...gfRooms.map((r) => r.x || 0));
    const maxX = Math.max(...gfRooms.map((r) => (r.x || 0) + (r.w || 0)));
    const minY = Math.min(...gfRooms.map((r) => r.y || 0));
    const maxY = Math.max(...gfRooms.map((r) => (r.y || 0) + (r.d || 0)));
    const spanW = Math.max(1, maxX - minX);
    const spanD = Math.max(1, maxY - minY);
    perimeter = 2 * (spanW + spanD);
  } else {
    const side = Math.sqrt(metrics.perFloor?.[0] || builtUp);
    perimeter = 4 * side;
  }

  const totalHeight =
    floors * ((plan.plot?.ceilingHeightFt || 10) + 0.5) +
    (plan.plot?.plinthHeightFt || 2.5) +
    3.5; // parapet wall height

  const exteriorWallSqft = Math.max(
    Math.round(builtUp * 0.95),
    Math.round(perimeter * totalHeight * 0.85)
  );
  const terraceSqft = Math.round(
    metrics.perFloor?.[floors - 1] ||
      metrics.perFloor?.[0] ||
      builtUp / floors
  );

  return { exteriorWallSqft, terraceSqft };
}

export function calculateMaterialBoq(plan, metrics, overrides = {}) {
  const builtUp = Math.max(0, metrics.totalBuiltUp || 0);
  const carpet = Math.max(0, metrics.carpetArea || 0);
  const mult = metrics.cityMeta?.multiplier || 1;
  const masonryMeta = MASONRY_TYPES.find((m) => m.id === plan.plot.masonryType) || MASONRY_TYPES[0];
  const extPaintMeta =
    EXTERIOR_PAINT_OPTIONS.find((p) => p.id === plan.plot.exteriorPaintType) ||
    EXTERIOR_PAINT_OPTIONS[1];
  const terraceMeta =
    TERRACE_COATING_OPTIONS.find((t) => t.id === plan.plot.terraceCoatingType) ||
    TERRACE_COATING_OPTIONS[1];
  const { exteriorWallSqft, terraceSqft } = estimateExteriorAreas(plan, metrics);
  const defaultGrade = metrics.tier.id === 'economy' ? 'basic' : metrics.tier.id === 'premium' ? 'premium' : 'standard';

  const defs = [
    {
      id: 'cement',
      name: 'Cement (50 kg bags)',
      note: 'Incl. 28% GST · PPC for masonry/plaster, OPC 53 for RCC',
      qty: Math.round(builtUp * 0.42),
      unit: 'Bags',
      rates: { basic: 345, standard: 380, premium: 420 },
    },
    {
      id: 'steel',
      name: 'TMT Steel (Fe500D / 550D)',
      note: 'Dec 2026 TN delivered · use CRS grade in coastal Chennai/ECR',
      qty: Math.round(builtUp * 3.8),
      unit: 'kg',
      rates: { basic: 54, standard: 62, premium: 72 },
    },
    {
      id: 'masonry',
      name: masonryMeta.label,
      note: 'External 9"/8" + internal 4.5"/4" walls',
      qty: Math.round(builtUp * masonryMeta.perSqft),
      unit: masonryMeta.unit,
      rates: masonryMeta.rates,
    },
    {
      id: 'sand',
      name: 'Washed M-Sand & P-Sand (IS:383)',
      note: 'Double-washed M-Sand (RCC/masonry) & P-Sand (plastering)',
      qty: Math.round(builtUp * 1.8),
      unit: 'CFT',
      rates: { basic: 50, standard: 58, premium: 68 },
    },
    {
      id: 'aggregate',
      name: '20mm / 12mm Blue Metal (Jelly)',
      note: 'Delivered crushed granite coarse aggregate for RCC',
      qty: Math.round(builtUp * 1.35),
      unit: 'CFT',
      rates: { basic: 40, standard: 46, premium: 52 },
    },
    {
      id: 'flooring',
      name: 'Flooring & Skirting (Material + Laying)',
      note: 'Carpet area + 5% waste · incl. laying mortar/adhesive & epoxy grout',
      qty: Math.round(carpet * 1.05),
      unit: 'sq.ft',
      rates: { basic: 95, standard: 145, premium: 225 },
    },
    {
      id: 'interior_paint',
      name: 'Interior Putty, Primer & Emulsion',
      note: 'Wall + ceiling area (~3× built-up) · 2 coats putty + primer + 2 coats + labour',
      qty: Math.round(builtUp * 3.0),
      unit: 'sq.ft',
      rates: { basic: 24, standard: 34, premium: 48 },
    },
    {
      id: 'exterior_paint',
      name: `Outdoor Exterior Paint (${extPaintMeta.shortLabel})`,
      note: `${extPaintMeta.warranty} warranty · repaint ~${extPaintMeta.repaintYears} yrs (incl. parapet & chajjas)`,
      qty: exteriorWallSqft,
      unit: 'sq.ft',
      rates: {
        basic: Math.round(extPaintMeta.rates.basic * mult),
        standard: Math.round(extPaintMeta.rates.standard * mult),
        premium: Math.round(extPaintMeta.rates.premium * mult),
      },
    },
    {
      id: 'terrace_coating',
      name: `Terrace Coating & Waterproofing (${terraceMeta.shortLabel})`,
      note: `Temp drop ${terraceMeta.tempDrop} · recoat ~${terraceMeta.recoatYears} yrs (top slab + parapet cove)`,
      qty: terraceSqft,
      unit: 'sq.ft',
      rates: {
        basic: Math.round(terraceMeta.rates.basic * mult),
        standard: Math.round(terraceMeta.rates.standard * mult),
        premium: Math.round(terraceMeta.rates.premium * mult),
      },
    },
    {
      id: 'doors_windows',
      name: 'Doors, Frames & Windows',
      note: 'Main teak door, bath WPC, UPVC/wood windows',
      qty: Math.round(builtUp * 0.19),
      unit: 'sq.ft',
      rates: { basic: 420, standard: 640, premium: 960 },
    },
    {
      id: 'plumbing',
      name: 'Plumbing & Sanitary',
      note: 'CPVC/SWR pipes, WC, diverters & tanks',
      qty: builtUp,
      unit: 'sq.ft',
      rates: { basic: 130, standard: 185, premium: 270 },
    },
    {
      id: 'electrical',
      name: 'Electrical, DB & Earthing',
      note: 'FRLS wiring, switches, RCCB & conduits',
      qty: builtUp,
      unit: 'sq.ft',
      rates: { basic: 110, standard: 155, premium: 225 },
    },
    {
      id: 'labour',
      name: 'Civil Masonry & Bar-Bending Labour',
      note: 'Scaled to TN city labour rate',
      qty: builtUp,
      unit: 'sq.ft',
      rates: { basic: Math.round(330 * mult), standard: Math.round(385 * mult), premium: Math.round(460 * mult) },
    },
  ];

  const items = defs.map((d) => {
    const grade = overrides[d.id] || defaultGrade;
    const rate = d.rates[grade] || d.rates.standard;
    const amount = Math.round(d.qty * rate);
    return {
      ...d,
      grade,
      rate,
      amount,
    };
  });

  const subtotal = items.reduce((s, it) => s + it.amount, 0);
  const siteFees = Math.round(subtotal * 0.15);
  return {
    items,
    subtotal,
    siteFees,
    grandTotal: subtotal + siteFees,
    exteriorWallSqft,
    terraceSqft,
    extPaintMeta,
    terraceMeta,
  };
}

export function calculateExteriorMaintenancePlan(
  plan,
  metrics,
  { horizonYears = 5, annualTouchUp = true } = {}
) {
  const mult = metrics.cityMeta?.multiplier || 1;
  const { exteriorWallSqft, terraceSqft } = estimateExteriorAreas(plan, metrics);
  const extPaintMeta =
    EXTERIOR_PAINT_OPTIONS.find((p) => p.id === plan.plot.exteriorPaintType) ||
    EXTERIOR_PAINT_OPTIONS[1];
  const terraceMeta =
    TERRACE_COATING_OPTIONS.find((t) => t.id === plan.plot.terraceCoatingType) ||
    TERRACE_COATING_OPTIONS[1];

  const initialPaintCost = Math.round(exteriorWallSqft * extPaintMeta.initialRate * mult);
  const initialTerraceCost = Math.round(terraceSqft * terraceMeta.initialRate * mult);
  const annualPaintUpkeep = annualTouchUp
    ? Math.round(exteriorWallSqft * extPaintMeta.annualWashRate * mult)
    : 0;
  const annualTerraceUpkeep = annualTouchUp
    ? Math.round(terraceSqft * terraceMeta.annualCheckRate * mult)
    : 0;
  const repaintCost = Math.round(initialPaintCost * 0.82);
  const terraceRecoatCost = Math.round(initialTerraceCost * 0.65);

  const safeHorizon = Math.max(1, Math.min(20, Number(horizonYears) || 5));
  const yearlySchedule = [];

  for (let year = 1; year <= safeHorizon; year += 1) {
    const isPaintRecoat = year % extPaintMeta.repaintYears === 0;
    const isTerraceRecoat = year % terraceMeta.recoatYears === 0;
    const paintCost = isPaintRecoat ? repaintCost : annualPaintUpkeep;
    const terraceCost = isTerraceRecoat ? terraceRecoatCost : annualTerraceUpkeep;

    let actionLabel = annualTouchUp
      ? 'Annual pressure wash, algae scrub & pre-monsoon crack seal'
      : 'Inspection only (no annual wash)';
    if (isPaintRecoat && isTerraceRecoat) {
      actionLabel = 'Full exterior repaint + terrace waterproof recoat';
    } else if (isPaintRecoat) {
      actionLabel = `Full exterior repaint (${extPaintMeta.shortLabel})${annualTouchUp ? ' + terrace check' : ''}`;
    } else if (isTerraceRecoat) {
      actionLabel = `Full terrace recoat (${terraceMeta.shortLabel})${annualTouchUp ? ' + wall wash' : ''}`;
    }

    yearlySchedule.push({
      year,
      isPaintRecoat,
      isTerraceRecoat,
      paintCost,
      terraceCost,
      total: paintCost + terraceCost,
      actionLabel,
    });
  }

  const totalUpkeepOverHorizon = yearlySchedule.reduce((sum, y) => sum + y.total, 0);
  const totalLifecycleCost = initialPaintCost + initialTerraceCost + totalUpkeepOverHorizon;
  const avgAnnualReserve = Math.round(totalUpkeepOverHorizon / safeHorizon);

  const paintComparison10Yr = EXTERIOR_PAINT_OPTIONS.map((opt) => {
    const initCost = Math.round(exteriorWallSqft * opt.initialRate * mult);
    const optRepaintCost = Math.round(initCost * 0.82);
    const optAnnualWash = annualTouchUp
      ? Math.round(exteriorWallSqft * opt.annualWashRate * mult)
      : 0;
    let repaintCount = 0;
    let washYears = 0;
    for (let yr = 1; yr <= 10; yr += 1) {
      if (yr % opt.repaintYears === 0) {
        repaintCount += 1;
      } else {
        washYears += 1;
      }
    }
    const tenYearRepaints = repaintCount * optRepaintCost;
    const tenYearAnnualUpkeep = washYears * optAnnualWash;
    const tenYearTotal = initCost + tenYearRepaints + tenYearAnnualUpkeep;
    return {
      id: opt.id,
      shortLabel: opt.shortLabel,
      warranty: opt.warranty,
      repaintYears: opt.repaintYears,
      initialCost: initCost,
      repaintCount,
      tenYearRepaints,
      tenYearAnnualUpkeep,
      tenYearTotal,
      avgPerYear: Math.round(tenYearTotal / 10),
    };
  });

  return {
    exteriorWallSqft,
    terraceSqft,
    extPaintMeta,
    terraceMeta,
    horizonYears: safeHorizon,
    annualTouchUp,
    initialPaintCost,
    initialTerraceCost,
    annualPaintUpkeep,
    annualTerraceUpkeep,
    repaintCost,
    terraceRecoatCost,
    yearlySchedule,
    totalUpkeepOverHorizon,
    totalLifecycleCost,
    avgAnnualReserve,
    paintComparison10Yr,
  };
}

// HomeLane-style Live Room Interior Cost Estimator
const FLOOR_COST_PER_SQFT = {
  athangudi: 135,
  vitrified_ivory: 95,
  granite_black: 155,
  kota_stone: 80,
  terracotta: 95,
  teak_wood: 180,
};

export function calculateRoomInteriorCost(
  room,
  cityMultiplier = 1,
  { excludeFlooring = false } = {}
) {
  const area = Math.max(0, (room.w || 0) * (room.d || 0));
  const cfg = room.interiorConfig || {};
  const floorRate = FLOOR_COST_PER_SQFT[room.finish] || 95;
  const floorCost = Math.round(area * floorRate);
  const breakdown = excludeFlooring
    ? []
    : [{ label: `Flooring (${Math.round(area)} sq.ft)`, amount: floorCost }];

  const isKitchen = room.type === 'kitchen_wet' || room.type === 'kitchen_dry';
  const isBed = room.type === 'master_bed' || room.type === 'bedroom';
  const isLiving = room.type === 'living';
  const isDining = room.type === 'dining';

  if (isKitchen) {
    const shapeMult = { straight: 0.78, parallel: 1.05, l_shape: 1.0, u_shape: 1.25 }[cfg.shape || 'l_shape'] || 1.0;
    const coreRate = { bwr: 1450, hdhmr: 1750, bwp: 1950 }[cfg.core || 'bwp'] || 1950;
    const finishAdd = { laminate: 0, acrylic: 550, pu: 950 }[cfg.finish || 'laminate'] || 0;
    const cabinetSqft = Math.max(38, Math.min(95, area * 0.68)) * shapeMult;
    const cabinetCost = Math.round(cabinetSqft * (coreRate + finishAdd) * cityMultiplier);
    const counterCost = Math.round((cfg.countertop === 'quartz' ? 38000 : 19000) * shapeMult);
    const hardwareCost = Math.round((cfg.finish === 'pu' ? 42000 : 28000) * cityMultiplier);
    breakdown.push(
      { label: `Modular Cabinets (${(cfg.core || 'bwp').toUpperCase()} + ${cfg.finish || 'laminate'})`, amount: cabinetCost },
      { label: `${cfg.countertop === 'quartz' ? 'Engineered Quartz' : 'Black Galaxy Granite'} Counter`, amount: counterCost },
      { label: 'SS 304 Sink & Soft-Close Hardware (Hettich/Hafele)', amount: hardwareCost }
    );
    if (cfg.tallPantry) {
      breakdown.push({ label: 'Tall Pantry Unit + Loft Cabinets', amount: Math.round(38000 * cityMultiplier) });
    }
    if (cfg.appliancesPack) {
      breakdown.push({ label: 'Built-in Hob, 60/90cm Chimney & RO/DW Point', amount: Math.round(45000 * cityMultiplier) });
    }
  } else if (isBed) {
    const wardFt = Number(cfg.wardrobeFt) || (room.type === 'master_bed' ? 8 : 6);
    const wardArea = wardFt * 7; // 7' tall wardrobe
    const wardRate = { laminate: 1350, acrylic: 1850, veneer: 2250 }[cfg.finish || 'laminate'] || 1350;
    const wardCost = Math.round(wardArea * wardRate * cityMultiplier);
    breakdown.push({ label: `${wardFt}' Wardrobe (${cfg.finish || 'laminate'})`, amount: wardCost });
    if (cfg.loftStorage) {
      breakdown.push({ label: `Overhead Loft Cabinets (${wardFt}')`, amount: Math.round(wardFt * 2800 * cityMultiplier) });
    }
    if (cfg.studyDresser) {
      breakdown.push({ label: 'Study / Dressing Unit + Bed Back Panelling', amount: Math.round(34000 * cityMultiplier) });
    }
    if (cfg.acPiping) {
      breakdown.push({ label: 'Concealed Split AC Copper Piping & Drain', amount: Math.round(12000 * cityMultiplier) });
    }
    if (cfg.falseCeiling) {
      breakdown.push({ label: 'Gypsum False Ceiling + Warm LEDs', amount: Math.round(area * 125) });
    }
  } else if (isLiving || isDining) {
    const unitAllowance = isLiving ? 58000 : 32000;
    breakdown.push({
      label: isLiving ? 'TV Console & Wall Panelling' : 'Crockery / Wash Basin Unit',
      amount: Math.round(unitAllowance * cityMultiplier),
    });
    if (isLiving && cfg.foyerUnit) {
      breakdown.push({ label: 'Foyer Shoe Rack & Privacy Jaali Partition', amount: Math.round(28000 * cityMultiplier) });
    }
    if (isLiving && cfg.tvPanelling === 'fluted_stone') {
      breakdown.push({ label: 'Fluted Louvers + Marble/Stone TV Wall', amount: Math.round(32000 * cityMultiplier) });
    }
    if (isDining && cfg.crockeryBar) {
      breakdown.push({ label: 'Full-Height Crockery & Wash-Basin Counter', amount: Math.round(36000 * cityMultiplier) });
    }
    if (cfg.falseCeiling) {
      breakdown.push({ label: 'Gypsum Cove Ceiling + LEDs', amount: Math.round(area * 130) });
    }
  } else if (room.type === 'bath') {
    breakdown.push({
      label: 'Sanitaryware, Diverter & Core Plumbing Fixtures',
      amount: Math.round(36000 * cityMultiplier),
    });
    if (cfg.glassPartition) {
      breakdown.push({ label: 'Toughened Glass Dry/Wet Shower Partition', amount: Math.round(22000 * cityMultiplier) });
    }
    if (cfg.vanityUnit) {
      breakdown.push({ label: 'WPC Waterproof Vanity + Backlit Mirror', amount: Math.round(18000 * cityMultiplier) });
    }
    if (cfg.geyserExhaust) {
      breakdown.push({ label: 'Solar/Electric Geyser + Silent Exhaust Fan', amount: Math.round(16000 * cityMultiplier) });
    }
  } else if (room.type === 'pooja') {
    breakdown.push({
      label: 'Carved Teak Door, Stone Niche & Brass Lamps',
      amount: Math.round(48000 * cityMultiplier),
    });
    if (cfg.backlitJaali) {
      breakdown.push({ label: 'Backlit Corian/Stone Jaali & Brass Bell Frame', amount: Math.round(24000 * cityMultiplier) });
    }
  } else if (room.type === 'staircase') {
    breakdown.push({
      label: 'Granite Treads & Teak/SS Handrail',
      amount: Math.round(65000 * cityMultiplier),
    });
  }

  // Universal room interior upgrades (Wall finish, Layered lighting/BLDC, Curtains/Mesh)
  if (isKitchen || isBed || isLiving || isDining) {
    if (cfg.wallFinish === 'royale') {
      breakdown.push({
        label: 'Luxury Washable Emulsion Upgrade (Royale)',
        amount: Math.round(area * 45 * cityMultiplier),
      });
    } else if (cfg.wallFinish === 'texture_wallpaper') {
      breakdown.push({
        label: 'Accent Texture Paint / Designer Wallpaper',
        amount: Math.round(area * 85 * cityMultiplier),
      });
    }
    if (cfg.lightingTier === 'layered') {
      breakdown.push({
        label: 'Layered Profile/Cove LEDs, Dimmers & BLDC Fan',
        amount: Math.round((isLiving ? 28000 : 16000) * cityMultiplier),
      });
    }
    if (cfg.curtainsMesh) {
      breakdown.push({
        label: 'Blackout/Sheer Curtains & Pleated Mosquito Mesh',
        amount: Math.round((isLiving ? 26000 : 14500) * cityMultiplier),
      });
    }
  }

  const total = breakdown.reduce((sum, b) => sum + b.amount, 0);
  return { total, breakdown };
}

export function calculateWholeHomeInteriors(
  plan,
  cityMultiplier = 1,
  { excludeFlooring = false } = {}
) {
  const floors = Math.max(1, plan.plot?.floors || 1);
  const rooms = (plan.rooms || []).filter(
    (r) => r.floor < floors && !r.openToSky && r.type !== 'sump_rwh'
  );
  const byRoom = rooms
    .map((r) => {
      const q = calculateRoomInteriorCost(r, cityMultiplier, { excludeFlooring });
      return { id: r.id, label: r.label, floor: r.floor, total: q.total };
    })
    .sort((a, b) => b.total - a.total);
  const total = byRoom.reduce((sum, r) => sum + r.total, 0);
  return { total, roomCount: byRoom.length, byRoom };
}

/**
 * Dec 2026 Tamil Nadu standalone external site works & statutory approval ranges
 * covered by the +15% Site Works, Approvals & Professional Fees reserve.
 */
export const SITE_WORKS_BENCHMARKS = [
  {
    id: 'borewell',
    item: 'Borewell Drilling + Submersible Motor (150–300 ft)',
    rangeLabel: '₹90,000–₹1,25,000',
    note: 'Depth & casing vary heavily across Chennai, Coimbatore & Madurai aquifers',
  },
  {
    id: 'sump',
    item: 'Underground RCC Sump (8,000–12,000 L)',
    rangeLabel: '₹55,000–₹1,10,000',
    note: 'Keep ≥ 10 ft away from septic tank; apply waterproof coat inside',
  },
  {
    id: 'septic',
    item: 'Septic Tank / Bio-STP (where no UGD sewer)',
    rangeLabel: '₹40,000–₹65,000',
    note: 'Verify Panchayat / Corporation underground drainage availability first',
  },
  {
    id: 'compound',
    item: 'Compound Wall + Gate (5\'–6\' height)',
    rangeLabel: '₹1,100–₹1,450 / rft',
    kind: 'perimeter',
    minPerRft: 1100,
    maxPerRft: 1450,
    note: 'Estimated from plot perimeter (excluding main MS/teak gate upgrade)',
  },
  {
    id: 'approval',
    item: 'CMDA / DTCP Plan Approval & License Fees',
    rangeLabel: '₹45–₹100 / sq.ft',
    kind: 'builtup',
    minPerSqft: 45,
    maxPerSqft: 100,
    note: 'Higher in prime GCC/CMDA zones; lower in DTCP/Panchayat layouts',
  },
  {
    id: 'eb',
    item: 'TNPDCL (TANGEDCO) Temp + 3-Phase EB Connection',
    rangeLabel: '₹35,000–₹65,000',
    note: 'Covers construction temp supply + permanent 5–10 kW 3-phase service',
  },
];
