/**
 * UltraTech-style Material Quantity (BOQ) Calculator, 5-Stage TN Cashflow,
 * Brick&Bolt-style Tamil Nadu Brand Matrix, and HomeLane-style Live Room Interior Estimator.
 */

export const GRADE_LABELS = {
  basic: 'Basic',
  standard: 'Standard',
  premium: 'Premium',
};

export const MASONRY_TYPES = [
  { id: 'aac', label: 'AAC Blocks (6"/8")', unit: 'Blocks', perSqft: 1.25, rates: { basic: 48, standard: 56, premium: 68 } },
  { id: 'red_brick', label: 'Chamber Red Bricks', unit: 'Bricks', perSqft: 18, rates: { basic: 8.5, standard: 10.5, premium: 12.5 } },
  { id: 'concrete_block', label: 'Solid Concrete Blocks', unit: 'Blocks', perSqft: 1.6, rates: { basic: 36, standard: 42, premium: 50 } },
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
];

export function calculateMaterialBoq(plan, metrics, overrides = {}) {
  const builtUp = Math.max(0, metrics.totalBuiltUp || 0);
  const carpet = Math.max(0, metrics.carpetArea || 0);
  const mult = metrics.cityMeta?.multiplier || 1;
  const masonryMeta = MASONRY_TYPES.find((m) => m.id === plan.plot.masonryType) || MASONRY_TYPES[0];
  const defaultGrade = metrics.tier.id === 'economy' ? 'basic' : metrics.tier.id === 'premium' ? 'premium' : 'standard';

  const defs = [
    {
      id: 'cement',
      name: 'Cement (50 kg bags)',
      note: 'PPC for masonry/plaster, OPC 53 for RCC',
      qty: Math.round(builtUp * 0.42),
      unit: 'Bags',
      rates: { basic: 365, standard: 410, premium: 455 },
    },
    {
      id: 'steel',
      name: 'TMT Steel (Fe500D / 550D)',
      note: 'Use CRS grade in coastal Chennai/ECR',
      qty: Math.round(builtUp * 3.8),
      unit: 'kg',
      rates: { basic: 64, standard: 72, premium: 84 },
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
      name: 'Washed M-Sand (IS:383)',
      note: 'Plastering & concrete fine aggregate',
      qty: Math.round(builtUp * 1.8),
      unit: 'CFT',
      rates: { basic: 44, standard: 52, premium: 62 },
    },
    {
      id: 'aggregate',
      name: '20mm / 12mm Blue Metal',
      note: 'Angular coarse aggregate for RCC',
      qty: Math.round(builtUp * 1.35),
      unit: 'CFT',
      rates: { basic: 34, standard: 40, premium: 46 },
    },
    {
      id: 'flooring',
      name: 'Flooring & Skirting (+5% waste)',
      note: 'Based on carpet area',
      qty: Math.round(carpet * 1.05),
      unit: 'sq.ft',
      rates: { basic: 65, standard: 110, premium: 185 },
    },
    {
      id: 'paint',
      name: 'Putty, Primer & Emulsion',
      note: '2 coats putty + anti-algal exterior',
      qty: Math.round(builtUp * 0.16),
      unit: 'Litres',
      rates: { basic: 240, standard: 360, premium: 520 },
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
  return { items, subtotal, siteFees, grandTotal: subtotal + siteFees };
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

export function calculateRoomInteriorCost(room, cityMultiplier = 1) {
  const area = Math.max(0, (room.w || 0) * (room.d || 0));
  const cfg = room.interiorConfig || {};
  const floorRate = FLOOR_COST_PER_SQFT[room.finish] || 95;
  const floorCost = Math.round(area * floorRate);
  const breakdown = [{ label: `Flooring (${Math.round(area)} sq.ft)`, amount: floorCost }];

  if (room.type === 'kitchen_wet' || room.type === 'kitchen_dry') {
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
      { label: 'SS 304 Sink, Chimney & Soft-Close Hardware', amount: hardwareCost }
    );
  } else if (room.type === 'master_bed' || room.type === 'bedroom') {
    const wardFt = Number(cfg.wardrobeFt) || (room.type === 'master_bed' ? 8 : 6);
    const wardArea = wardFt * 7; // 7' tall wardrobe
    const wardRate = { laminate: 1350, acrylic: 1850, veneer: 2250 }[cfg.finish || 'laminate'] || 1350;
    const wardCost = Math.round(wardArea * wardRate * cityMultiplier);
    breakdown.push({ label: `${wardFt}' Wardrobe (${cfg.finish || 'laminate'})`, amount: wardCost });
    if (cfg.falseCeiling) {
      breakdown.push({ label: 'Gypsum False Ceiling + Warm LEDs', amount: Math.round(area * 125) });
    }
  } else if (room.type === 'living' || room.type === 'dining') {
    const unitAllowance = room.type === 'living' ? 58000 : 32000;
    breakdown.push({
      label: room.type === 'living' ? 'TV Console & Wall Panelling' : 'Crockery / Wash Basin Unit',
      amount: Math.round(unitAllowance * cityMultiplier),
    });
    if (cfg.falseCeiling) {
      breakdown.push({ label: 'Gypsum Cove Ceiling + LEDs', amount: Math.round(area * 130) });
    }
  } else if (room.type === 'bath') {
    breakdown.push({
      label: 'Sanitaryware, Diverter, Glass Partition & Vanity',
      amount: Math.round(42000 * cityMultiplier),
    });
  } else if (room.type === 'pooja') {
    breakdown.push({
      label: 'Carved Teak Door, Stone Niche & Brass Lamps',
      amount: Math.round(48000 * cityMultiplier),
    });
  } else if (room.type === 'staircase') {
    breakdown.push({
      label: 'Granite Treads & Teak/SS Handrail',
      amount: Math.round(65000 * cityMultiplier),
    });
  }

  const total = breakdown.reduce((sum, b) => sum + b.amount, 0);
  return { total, breakdown };
}
