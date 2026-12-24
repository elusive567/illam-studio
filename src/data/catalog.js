/**
 * Tamil Nadu Architectural Catalog — Rooms, Indian Flooring Finishes,
 * Exterior Wall Finishes, Standard Indian Openings & Furniture Blocks.
 */

export const ROOM_TYPES = [
  // Living & Social
  {
    id: 'living',
    label: 'Living Hall',
    group: 'Living & Social',
    defaultW: 14,
    defaultD: 12,
    fill: '#f7efe3',
    defaultFinish: 'vitrified_ivory',
    openToSky: false,
    semiOpen: false,
  },
  {
    id: 'dining',
    label: 'Dining',
    group: 'Living & Social',
    defaultW: 11,
    defaultD: 10,
    fill: '#f2e8d9',
    defaultFinish: 'athangudi',
    openToSky: false,
    semiOpen: false,
  },
  {
    id: 'pooja',
    label: 'Pooja Room',
    group: 'Living & Social',
    defaultW: 5,
    defaultD: 5,
    fill: '#fbf1d7',
    defaultFinish: 'athangudi',
    openToSky: false,
    semiOpen: false,
  },
  {
    id: 'mutram',
    label: 'Mutram (Courtyard)',
    group: 'Living & Social',
    defaultW: 8,
    defaultD: 8,
    fill: '#dfece2',
    defaultFinish: 'terracotta',
    openToSky: true,
    semiOpen: false,
  },
  {
    id: 'thinnai',
    label: 'Thinnai / Sit-Out',
    group: 'Living & Social',
    defaultW: 10,
    defaultD: 5,
    fill: '#efe3d5',
    defaultFinish: 'terracotta',
    openToSky: false,
    semiOpen: true,
  },
  {
    id: 'balcony',
    label: 'Balcony',
    group: 'Living & Social',
    defaultW: 10,
    defaultD: 4,
    fill: '#e6efe9',
    defaultFinish: 'kota_stone',
    openToSky: false,
    semiOpen: true,
  },

  // Private
  {
    id: 'master_bed',
    label: 'Master Bedroom',
    group: 'Private Rooms',
    defaultW: 12,
    defaultD: 12,
    fill: '#e8edf2',
    defaultFinish: 'teak_wood',
    openToSky: false,
    semiOpen: false,
  },
  {
    id: 'bedroom',
    label: 'Bedroom',
    group: 'Private Rooms',
    defaultW: 11,
    defaultD: 10,
    fill: '#edf1f5',
    defaultFinish: 'vitrified_ivory',
    openToSky: false,
    semiOpen: false,
  },
  {
    id: 'bath',
    label: 'Bathroom / Toilet',
    group: 'Private Rooms',
    defaultW: 6,
    defaultD: 8,
    fill: '#dcecef',
    defaultFinish: 'granite_black',
    openToSky: false,
    semiOpen: false,
  },

  // Kitchen & Service
  {
    id: 'kitchen_wet',
    label: 'Wet Kitchen',
    group: 'Kitchen & Service',
    defaultW: 9,
    defaultD: 10,
    fill: '#f5e1d7',
    defaultFinish: 'granite_black',
    openToSky: false,
    semiOpen: false,
  },
  {
    id: 'kitchen_dry',
    label: 'Dry Kitchen',
    group: 'Kitchen & Service',
    defaultW: 8,
    defaultD: 9,
    fill: '#f7e9e1',
    defaultFinish: 'vitrified_ivory',
    openToSky: false,
    semiOpen: false,
  },
  {
    id: 'utility',
    label: 'Utility / Wash',
    group: 'Kitchen & Service',
    defaultW: 6,
    defaultD: 5,
    fill: '#e7e7e2',
    defaultFinish: 'kota_stone',
    openToSky: false,
    semiOpen: true,
  },
  {
    id: 'staircase',
    label: 'Staircase',
    group: 'Kitchen & Service',
    defaultW: 7,
    defaultD: 11,
    fill: '#e6dfd3',
    defaultFinish: 'granite_black',
    openToSky: false,
    semiOpen: false,
  },
  {
    id: 'porch',
    label: 'Car Porch',
    group: 'Kitchen & Service',
    defaultW: 11,
    defaultD: 15,
    fill: '#e2dfd8',
    defaultFinish: 'kota_stone',
    openToSky: false,
    semiOpen: true,
  },
  {
    id: 'sump_rwh',
    label: 'Sump & RWH Pit',
    group: 'Kitchen & Service',
    defaultW: 6,
    defaultD: 5,
    fill: '#d5e6ed',
    defaultFinish: 'kota_stone',
    openToSky: true,
    semiOpen: false,
  },
];

export const ROOM_TYPE_MAP = Object.fromEntries(ROOM_TYPES.map((r) => [r.id, r]));

export const FLOOR_FINISHES = [
  {
    id: 'athangudi',
    label: 'Athangudi Tile',
    shortLabel: 'Athangudi',
    pricePerSqft: '₹85–₹160',
    color: '#c46a45',
    accent: '#f0dfbe',
    pattern: 'athangudi',
    note: 'Handmade Chettinad lime-oxide tiles, naturally cool underfoot.',
  },
  {
    id: 'vitrified_ivory',
    label: 'GVT Vitrified (Ivory)',
    shortLabel: 'Vitrified',
    pricePerSqft: '₹65–₹140',
    color: '#ece6da',
    accent: '#d5cbb9',
    pattern: 'tile',
    note: 'Low-maintenance matte/satin tiles ideal for TN homes.',
  },
  {
    id: 'granite_black',
    label: 'South Indian Granite',
    shortLabel: 'Granite',
    pricePerSqft: '₹95–₹220',
    color: '#5a5f5d',
    accent: '#3e4341',
    pattern: 'speckle',
    note: 'Durable stain-proof stone for kitchens, baths & stairs.',
  },
  {
    id: 'kota_stone',
    label: 'Kota / Tandur Stone',
    shortLabel: 'Kota',
    pricePerSqft: '₹55–₹110',
    color: '#9aa59d',
    accent: '#7c8880',
    pattern: 'tile',
    note: 'Heat-reflecting limestone great for porches & utilities.',
  },
  {
    id: 'terracotta',
    label: 'Pressed Terracotta',
    shortLabel: 'Terracotta',
    pricePerSqft: '₹60–₹130',
    color: '#b85b3c',
    accent: '#8f4128',
    pattern: 'brick',
    note: 'Traditional earthy clay tiles for verandahs & courtyards.',
  },
  {
    id: 'teak_wood',
    label: 'Engineered Teak / Wood Tile',
    shortLabel: 'Teak',
    pricePerSqft: '₹110–₹260',
    color: '#a37144',
    accent: '#7d522d',
    pattern: 'plank',
    note: 'Warm timber feel suited for bedrooms and lounges.',
  },
];

export const FLOOR_FINISH_MAP = Object.fromEntries(FLOOR_FINISHES.map((f) => [f.id, f]));

export const WALL_FINISHES = [
  { id: 'lime_white', label: 'Chunam / Warm White', color: '#f4f0e6' },
  { id: 'sandstone', label: 'Sandstone Cream', color: '#e5d4b7' },
  { id: 'red_brick', label: 'Exposed Brick', color: '#a84f36' },
  { id: 'terracotta_wash', label: 'Terracotta Limewash', color: '#c97b5d' },
];

export const WALL_FINISH_MAP = Object.fromEntries(WALL_FINISHES.map((w) => [w.id, w]));

export const OPENING_PRESETS = [
  { id: 'main_door', kind: 'door', label: 'Main Door (Teak)', width: 3.5, height: 7, sill: 0 },
  { id: 'room_door', kind: 'door', label: 'Room Door', width: 3, height: 7, sill: 0 },
  { id: 'bath_door', kind: 'door', label: 'Bath Door', width: 2.5, height: 7, sill: 0 },
  { id: 'archway', kind: 'arch', label: 'Open Archway', width: 5, height: 7.5, sill: 0 },
  { id: 'window_std', kind: 'window', label: 'Standard Window', width: 4, height: 4, sill: 3 },
  { id: 'window_wide', kind: 'window', label: 'Wide Living Window', width: 6, height: 4.5, sill: 2.5 },
  { id: 'ventilator', kind: 'window', label: 'Bath Ventilator', width: 2, height: 2, sill: 5 },
];

export const FURNITURE_PRESETS = [
  { id: 'sofa_set', label: 'Sofa Set', w: 7, d: 3, h: 2.6, color: '#708474' },
  { id: 'dining_6', label: '6-Seat Dining', w: 6, d: 3.5, h: 2.5, color: '#8a5d3b' },
  { id: 'king_bed', label: 'King Bed', w: 6, d: 6.5, h: 1.8, color: '#8c694a' },
  { id: 'queen_bed', label: 'Queen Bed', w: 5, d: 6.5, h: 1.8, color: '#9c7856' },
  { id: 'kitchen_counter', label: 'Kitchen Counter', w: 8, d: 2, h: 2.8, color: '#4c5250' },
  { id: 'wardrobe', label: 'Wardrobe', w: 6, d: 2, h: 7, color: '#7a5a42' },
  { id: 'car_suv', label: 'Car / SUV', w: 6.2, d: 13.5, h: 5.2, color: '#5d6b73' },
];

export const FURNITURE_MAP = Object.fromEntries(FURNITURE_PRESETS.map((f) => [f.id, f]));

export const ROOF_STYLES = [
  { id: 'flat_cool', label: 'Flat Cool-Roof' },
  { id: 'sloped_tile', label: 'Clay-Tile Pitch' },
  { id: 'pergola', label: 'Courtyard Pergola' },
];

export const ROOM_GROUPS = ['Living & Social', 'Private Rooms', 'Kitchen & Service'];
