/**
 * Phase 2: "Build From Scratch" Tamil Nadu Construction Curriculum.
 * Interactive soil-to-terrace house anatomy, materials, IS codes,
 * masonry comparison, contractor checks, and 5-year build roadmap.
 */

export const HOUSE_LAYERS = [
  {
    id: 'land_legal',
    order: 1,
    shortTitle: 'Land & Approvals',
    title: 'Land, Legal Docs & Pre-Construction',
    costShare: '5–8% (Fees & Soil Test)',
    color: '#8f6c49',
    summary:
      'Before drawing line 1, verify clear land title in Tamil Nadu, check road width under TNCDBR 2019, and run a borehole soil test.',
    whyTN:
      'Tamil Nadu soil varies wildly from coastal sand (Chennai/ECR) to expansive black cotton soil (parts of Madurai/Tirunelveli/Coimbatore). Guessing foundation depth risks cracks or sinking.',
    materials: [
      { name: 'Patta, Chitta & Adangal', spec: 'tnreginet / eservices.tn.gov.in revenue record' },
      { name: 'FMB Sketch (Field Measurement Book)', spec: 'Exact corner angles & boundary lengths' },
      { name: '30-Year Encumbrance Certificate (EC)', spec: 'Check zero mortgages/disputes' },
      { name: 'DTCP / CMDA / Panchayat Plan Approval', spec: 'TNCDBR 2019 setbacks, road width & FSI' },
      { name: 'Geotechnical Soil Test (SPT)', spec: '₹15,000–₹35,000 — saves lakhs in foundation' },
    ],
    checklist: [
      { id: 'll_1', text: 'Verify Patta matches sale deed seller name & survey number' },
      { id: 'll_2', text: 'Measure actual site boundaries against FMB sketch (check skew)' },
      { id: 'll_3', text: 'Pull 30-year EC and get legal opinion from a property lawyer' },
      { id: 'll_4', text: 'Confirm plot is DTCP / CMDA approved (not unapproved layout)' },
      { id: 'll_5', text: 'Check abutting road width & water-logging history during NE monsoon' },
      { id: 'll_6', text: 'Complete soil test before structural engineer sizes footings' },
    ],
  },
  {
    id: 'foundation',
    order: 2,
    shortTitle: 'Foundation & Plinth',
    title: 'Substructure, Foundation & Plinth',
    costShare: '12–16% of Civil Cost',
    color: '#735a42',
    summary:
      'Excavation down to hard strata, PCC leveling bed, RCC footings, plinth beam above flood level, anti-termite treatment, and DPC.',
    whyTN:
      'Monsoon flooding in low-lying TN towns makes plinth height (2\'6"–4\' above road crown) essential, and termite pressure requires chemical soil treatment before floor filling.',
    materials: [
      { name: 'PCC Bed (M10 / 1:4:8)', spec: '4"–6" plain concrete cushion below footing' },
      { name: 'Footing Types', spec: 'Isolated (hard soil), Raft (weak/sand), Pile (coastal/black cotton)' },
      { name: 'Plinth Beam & Grade Slab', spec: 'M20/M25 RCC tying all columns above ground' },
      { name: 'Anti-Termite Treatment', spec: 'IS:6313 — Chlorpyrifos/Imidacloprid soil barrier' },
      { name: 'DPC (Damp Proof Course)', spec: 'Waterproof barrier halting capillary dampness' },
    ],
    checklist: [
      { id: 'fd_1', text: 'Verify pit depth & center-line marking match structural drawings' },
      { id: 'fd_2', text: 'Confirm PCC leveling bed poured before placing steel rebar cages' },
      { id: 'fd_3', text: 'Check cover blocks (50mm footing, 40mm column) so steel never touches soil' },
      { id: 'fd_4', text: 'Apply anti-termite chemical along trench sides & compacted gravel fill' },
      { id: 'fd_5', text: 'Fix plinth height at least 2\'6"–3\' above street crown' },
    ],
  },
  {
    id: 'rcc_frame',
    order: 3,
    shortTitle: 'RCC Structure',
    title: 'Structural Skeleton (Columns, Beams & Slabs)',
    costShare: '28–34% of Civil Cost',
    color: '#6b706d',
    summary:
      'The concrete-and-steel cage that carries the entire home: columns, beams, lintels, sunshades (chajjas), and roof slabs.',
    whyTN:
      'Use Fe500D or Fe550D ductile TMT steel (CRS grade in coastal zones like Chennai/Tuticorin) and size columns for future expansion (e.g., G+2) on day one.',
    materials: [
      { name: 'TMT Steel Bars', spec: 'Fe500D / Fe550D (IS:1786) — Tata Tiscon, JSW, SAIL, ARS' },
      { name: 'Cement Grades', spec: 'OPC 53 (fast strength/columns) vs PPC (lower heat, durable plaster/masonry)' },
      { name: 'Fine Aggregate', spec: 'Washed M-Sand (IS:383 Zone II) vs scarce River Sand' },
      { name: 'Coarse Aggregate', spec: '20mm & 12mm blue metal (angular, dust-free)' },
      { name: 'Concrete Mix & Curing', spec: 'M20/M25 machine-mixed or RMC; minimum 14 days ponding cure' },
    ],
    checklist: [
      { id: 'rc_1', text: 'Inspect steel bar diameters, stirrup spacing & lapping lengths (50d)' },
      { id: 'rc_2', text: 'Verify electrical ceiling fan boxes & concealed conduit sleeves before slab pour' },
      { id: 'rc_3', text: 'Ensure needle vibrator is used to remove honeycombing during pour' },
      { id: 'rc_4', text: 'Pond roof slab with standing water for full 14 days after casting' },
      { id: 'rc_5', text: 'Check sunshade (chajja) projection (18"–24") over East/West/South windows' },
    ],
  },
  {
    id: 'walls',
    order: 4,
    shortTitle: 'Walls & Masonry',
    title: 'Walls & Masonry (Beating the TN Heat)',
    costShare: '14–18% of Civil Cost',
    color: '#b85032',
    summary:
      'External 9" (230 mm) walls shield heat and rain; internal 4.5" (115 mm) partitions divide rooms efficiently.',
    whyTN:
      'West-facing walls absorb brutal 2 PM–5 PM heat. AAC blocks or cavity/Porotherm blocks noticeably lower indoor AC loads compared to solid concrete blocks.',
    materials: [
      { name: 'Chamber Red Bricks', spec: 'Traditional clay — familiar to all masons; higher dead load' },
      { name: 'AAC Blocks', spec: 'Lightweight, great thermal insulation, fast build; needs thin-bed mortar' },
      { name: 'Solid Concrete Blocks', spec: 'Economical & strong; retains heat on West walls' },
      { name: 'Porotherm / CSEB', spec: 'Eco hollow clay / earth blocks — premium cooling & breathability' },
      { name: 'Lintel Bands & Chicken Mesh', spec: 'Apply fiberglass/GI mesh where RCC meets brick to prevent cracks' },
    ],
    checklist: [
      { id: 'wl_1', text: 'Soak clay red bricks before laying (skip soaking for AAC — dampen lightly)' },
      { id: 'wl_2', text: 'Check plumb (vertical straightness) and right-angle corners (3-4-5 rule)' },
      { id: 'wl_3', text: 'Provide lintel beams above all doors/windows & continuous sill band' },
      { id: 'wl_4', text: 'Fix chicken/fiberglass mesh over column-to-masonry joints before plastering' },
    ],
  },
  {
    id: 'roof_water',
    order: 5,
    shortTitle: 'Roof, Cooling & RWH',
    title: 'Roof Waterproofing, Cool-Roof & Water Systems',
    costShare: '8–11% of Civil Cost',
    color: '#2f664f',
    summary:
      'Keep top floors cool in 40°C Tamil Nadu summers and capture monsoon runoff with mandatory Rainwater Harvesting (RWH).',
    whyTN:
      'Bare concrete slabs radiate heat past midnight. Traditional lime-surkhi weathering course + pressed Mangalore/cool-roof tiles drop top-floor temps by 3–5°C.',
    materials: [
      { name: 'Waterproofing Coat', spec: 'Elastomeric/cementitious coat (Dr. Fixit / Fosroc) — pond test 48 hrs' },
      { name: 'Weathering Course', spec: 'Lime-brick-bat coba sloped 1:80 toward rainwater downpipes' },
      { name: 'Cool-Roof Finish', spec: 'White SRI ceramic tiles or pressed Mangalore clay tiles' },
      { name: 'Underground Sump', spec: '6,000–12,000L RCC tank near gate (away from septic tank ≥ 10 ft · ~₹55k–₹1.1L)' },
      { name: 'TN Mandatory RWH Pit', spec: 'Recharge well/percolation pit fed from roof downpipes' },
    ],
    checklist: [
      { id: 'rw_1', text: 'Run 48-hour water ponding leak test on raw RCC roof before tiling' },
      { id: 'rw_2', text: 'Verify terrace slope drains cleanly with zero puddles toward downpipes' },
      { id: 'rw_3', text: 'Confirm sump & septic tank are separated by at least 10 ft (3 m)' },
      { id: 'rw_4', text: 'Route all terrace downpipes through a leaf filter into the RWH pit' },
    ],
  },
  {
    id: 'mep_openings',
    order: 6,
    shortTitle: 'MEP & Windows',
    title: 'Plumbing, TNPDCL (TANGEDCO) EB, Solar & Openings',
    costShare: '14–18% of Civil Cost',
    color: '#3c7e96',
    summary:
      'Concealed water/drainage lines, 3-phase electrical safety, EV/solar conduits, and termite/monsoon-proof doors & windows.',
    whyTN:
      'Hard borewell water scales metal pipes, and coastal salt air corrodes mild steel. CPVC/UPVC pipes, FRLS wires, and UPVC or seasoned teak frames last decades.',
    materials: [
      { name: 'Plumbing Pipes', spec: 'CPVC (hot/cold), UPVC (cold supply), SWR PVC (drainage — Finolex/Ashirvad)' },
      { name: 'Wiring & Earthing', spec: 'FRLS copper (Finolex/Polycab), RCCB/ELCB safety breakers, copper plate earthing' },
      { name: 'TNPDCL (TANGEDCO) 3-Phase Load', spec: 'Plan 5–10 kW 3-phase + inverter backup + 32A EV conduit in porch' },
      { name: 'Windows', spec: 'UPVC (acoustic/rain-tight, zero termites) vs Anodized Aluminium vs Teak' },
      { name: 'Main & Room Doors', spec: 'Burma/Ghana teak main door; WPC frames for bath doors' },
    ],
    checklist: [
      { id: 'mp_1', text: 'Pressure-test all concealed CPVC bath lines before wall tiling' },
      { id: 'mp_2', text: 'Photograph every wall pipe & conduit route before plastering for future repairs' },
      { id: 'mp_3', text: 'Install dedicated 2-way inverter wiring, solar roof conduit & EV cable sleeve' },
      { id: 'mp_4', text: 'Verify bath floor slope directs water smoothly to Nahani trap' },
    ],
  },
  {
    id: 'finishes',
    order: 7,
    shortTitle: 'Plaster & Handover',
    title: 'Plastering, Painting & Final Snag-List',
    costShare: '10–14% of Civil Cost',
    color: '#b88635',
    summary:
      'Smooth wall finishes, anti-fungal exterior coats built for monsoons, flooring handover, and disciplined defect checks before final payment.',
    whyTN:
      'High coastal humidity breeds algae on north/shaded exterior walls—invest in acrylic exterior primer + anti-fungal weatherproof emulsion.',
    materials: [
      { name: 'Cement Plastering', spec: '12mm smooth inside (1:5), 15–20mm double-coat sponge finish outside (1:4)' },
      { name: 'Wall Putty & Primer', spec: '2 coats white cement putty (Birla/JK) + alkali-resistant primer' },
      { name: 'Exterior Paint', spec: 'Apex Ultima / WeatherCoat Anti-Algal silicone emulsion' },
      { name: 'Interior Emulsion', spec: 'Washable low-VOC matte/satin emulsion' },
      { name: 'Final Snag-List', spec: 'Hollow-tile tap check, switch testing, door alignment, drain flow test' },
    ],
    checklist: [
      { id: 'fn_1', text: 'Cure plastered walls for 7 days before applying putty/primer' },
      { id: 'fn_2', text: 'Tap every floor & wall tile with a coin/stick to catch hollow mortar spots' },
      { id: 'fn_3', text: 'Test all MCBs, RCCB trip button, water pressure, and window monsoon seals' },
      { id: 'fn_4', text: 'Collect final as-built drawings, plumbing photos, warranty cards & EB docs' },
    ],
  },
];

export const MASONRY_COMPARISON = [
  {
    material: 'AAC Blocks (6" / 8")',
    summerHeat: 'Excellent',
    cost: 'Moderate',
    strength: 'Non-loadbearing (RCC frame)',
    plaster: 'Thin gypsum/polymer plaster',
    moisture: 'Good if sealed outside',
    bestFor: 'Modern G+1/G+2 urban TN homes & hot West walls',
  },
  {
    material: 'Chamber Red Bricks',
    summerHeat: 'Good',
    cost: 'Moderate–High',
    strength: 'High (trusted everywhere)',
    plaster: '12–15mm cement plaster',
    moisture: 'High durability',
    bestFor: 'Traditional homes & heavy wall-mount loads',
  },
  {
    material: 'Solid Concrete Blocks',
    summerHeat: 'Fair (retains heat)',
    cost: 'Low–Moderate',
    strength: 'Very High',
    plaster: 'Standard cement plaster',
    moisture: 'Very Good',
    bestFor: 'Compound walls, basement/plinth & budget builds',
  },
  {
    material: 'Porotherm / CSEB',
    summerHeat: 'Best',
    cost: 'High',
    strength: 'Good',
    plaster: 'Minimal / exposed lime wash',
    moisture: 'Good with deep overhangs',
    bestFor: 'Eco tropical villas & passive-cooling designs',
  },
];

export const FIVE_YEAR_ROADMAP = [
  {
    phase: 'Year 1',
    title: 'Learn, Budget & Save',
    milestones: [
      { id: 'yr1_1', text: 'Finalize family room program, Vastu preferences & target city/town in TN' },
      { id: 'yr1_2', text: 'Build down-payment & 15% contingency reserve (site, EB, approvals)' },
      { id: 'yr1_3', text: 'Study foundation, masonry & interior materials via Illam Studio' },
    ],
  },
  {
    phase: 'Year 2',
    title: 'Land Search & Legal Due Diligence',
    milestones: [
      { id: 'yr2_1', text: 'Shortlist DTCP / CMDA approved plots with ≥ 24\'–30\' approach road' },
      { id: 'yr2_2', text: 'Verify Patta, Chitta, FMB sketch, 30-year EC & flood history' },
      { id: 'yr2_3', text: 'Register plot, fence boundary & run soil test' },
    ],
  },
  {
    phase: 'Year 3',
    title: 'Architect, Structural Design & Approvals',
    milestones: [
      { id: 'yr3_1', text: 'Print Illam Studio Architect Vision Brief & interview 3 TN architects' },
      { id: 'yr3_2', text: 'Complete working drawings (structural, electrical, plumbing, elevations)' },
      { id: 'yr3_3', text: 'Obtain CMDA / DTCP / Panchayat building permit & finalize contractor BOQ' },
    ],
  },
  {
    phase: 'Year 4',
    title: 'Civil Construction & Stage Inspections',
    milestones: [
      { id: 'yr4_1', text: 'Complete foundation, plinth beam, anti-termite & sump/RWH pit' },
      { id: 'yr4_2', text: 'Cast RCC columns/slabs, complete masonry, curing & waterproofing test' },
      { id: 'yr4_3', text: 'Rough-in CPVC/SWR plumbing, electrical conduits, UPVC/teak frames' },
    ],
  },
  {
    phase: 'Year 5',
    title: 'Interiors, Solar/EB & Handover',
    milestones: [
      { id: 'yr5_1', text: 'Lay flooring, kitchen granite/quartz, bath fittings & false ceiling' },
      { id: 'yr5_2', text: 'Install BWP/HDHMR modular kitchen & wardrobes, lights & fans' },
      { id: 'yr5_3', text: 'Commission 3-phase EB, solar/EV setup, run snag-list & move in!' },
    ],
  },
];

export const SOIL_SBC_REFERENCE = [
  {
    id: 'red_earth',
    label: 'Red Earth (Lateritic)',
    sbc: '200–250 kN/m²',
    footing: 'Isolated RCC Footing',
    note: 'Common across Coimbatore, Madurai & interior TN; best balance of cost and stability.',
  },
  {
    id: 'clay',
    label: 'Clay / Alluvial',
    sbc: '120–160 kN/m²',
    footing: 'Wider Isolated / Strap / Raft',
    note: 'Higher settlement risk near river basins (Cauvery delta, Erode, Trichy); keep plinth beam robust.',
  },
  {
    id: 'coastal_sand',
    label: 'Coastal Sand (Chennai/ECR)',
    sbc: '100–150 kN/m²',
    footing: 'Raft / Mat or Short Piles',
    note: 'High water table & salt mist — use CRS TMT steel and minimum 50mm footing concrete cover.',
  },
  {
    id: 'black_cotton',
    label: 'Black Cotton (Expansive)',
    sbc: '80–120 kN/m²',
    footing: 'Under-reamed Pile / Rigid Raft',
    note: 'Swells in monsoon & shrinks in summer; never use shallow isolated footings without soil test.',
  },
  {
    id: 'rocky',
    label: 'Rocky / Hard Strata',
    sbc: '350–500 kN/m²',
    footing: 'Stepped / Shallow Isolated',
    note: 'Strong bearing capacity; factor rock excavation / chiselling cost into foundation budget.',
  },
];

export const SOIL_SBC_MAP = Object.fromEntries(SOIL_SBC_REFERENCE.map((s) => [s.id, s]));

export const TN_ARCHITECT_FEES = [
  {
    id: 'plan_2d',
    service: '2D Vastu + Working Drawings',
    rateLabel: '₹15–₹30 / sq.ft',
    kind: 'per_sqft',
    min: 15,
    max: 30,
    timeline: '7–14 days',
    note: 'Includes furniture layout, wall dimensions, doors/windows & setback sheet',
  },
  {
    id: 'rcc_struct',
    service: 'RCC Structural Design (IS:456)',
    rateLabel: '₹12–₹22 / sq.ft',
    kind: 'per_sqft',
    min: 12,
    max: 22,
    timeline: '7–12 days',
    note: 'Column/beam/footing schedule (defaults to 225 kN/m² SBC if untested)',
  },
  {
    id: 'elev_3d',
    service: '3D Exterior Elevation Renders',
    rateLabel: '₹10,000–₹22,000 flat',
    kind: 'flat',
    min: 10000,
    max: 22000,
    timeline: '5–8 days',
    note: '2–3 day/night front & corner perspective views with material callouts',
  },
  {
    id: 'full_consult',
    service: 'Full Architect Consultancy + Site Visits',
    rateLabel: '₹65–₹140 / sq.ft (5–8%)',
    kind: 'per_sqft',
    min: 65,
    max: 140,
    timeline: 'End-to-end',
    note: 'Concept → approval → MEP → BOQ → periodic site stage inspections',
  },
  {
    id: 'soil_spt',
    service: 'Geotechnical SPT Soil Test (Borehole)',
    rateLabel: '₹15,000–₹35,000 flat',
    kind: 'flat',
    min: 15000,
    max: 35000,
    timeline: '3–5 days',
    note: 'Prevents over-spending on footings or risking structural cracks later',
  },
];

