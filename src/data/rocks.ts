export type RockCategory = 'All' | 'Igneous' | 'Sedimentary' | 'Metamorphic' | 'Sets';

export type RockFaceId = 'none' | 'classic' | 'happy' | 'wink' | 'chill' | 'derp';

export interface RockFaceOption {
  id: Exclude<RockFaceId, 'none'>;
  label: string;
}

export const ROCK_FACES: RockFaceOption[] = [
  { id: 'classic', label: 'Simple Smile' },
  { id: 'happy', label: 'Big Grin' },
  { id: 'wink', label: 'Wink' },
  { id: 'chill', label: 'Calm' },
  { id: 'derp', label: 'Goofy' },
];

export interface RockVariant {
  id: string;
  label: string;
  weightGrams: number;
  dimensions: string;
  priceDelta: number;
}

export interface RockProduct {
  id: string;
  sku: string;
  name: string;
  category: Exclude<RockCategory, 'All'>;
  origin: string;
  basePrice: number;
  mohs: string;
  composition: string;
  surfaceFinish: string;
  suggestedUse: string;
  shortNote: string;
  description: string;
  image: string;
  tag?: string;
  inStock: boolean;
  variants: RockVariant[];
}

export const HERO_IMAGE = '/src/assets/images/hero_field_trio_grass_1795870160010.jpg';

export const ROCK_CATALOG: RockProduct[] = [
  {
    id: 'river-cobble-01',
    sku: 'PS-01',
    name: 'Standard River Cobble',
    category: 'Sedimentary',
    origin: 'Campus Soil, Back Field',
    basePrice: 10,
    mohs: '6.5',
    composition: 'Fine-grained greywacke & quartzose silt',
    surfaceFinish: 'Water-tumbled matte, unsealed',
    suggestedUse: 'Paperweight / Pocket hold',
    shortNote: 'Smooth enough for a desk, dull enough to ignore.',
    description:
      'Picked straight from the campus soil near the back field and rinsed once in cold tap water. No tumbling barrel, no wax, and no mineral oil. Fits comfortably in one palm and holds down loose papers under an electric fan.',
    image: '/src/assets/images/rock_river_cobble_grass_1795870160920.jpg',
    tag: 'Most Ordered',
    inStock: true,
    variants: [
      { id: 'pocket', label: 'Pocket', weightGrams: 185, dimensions: '62 × 48 × 32 mm', priceDelta: 0 },
      { id: 'desk', label: 'Desk', weightGrams: 340, dimensions: '84 × 63 × 41 mm', priceDelta: 8 },
      { id: 'doorstop', label: 'Doorstop', weightGrams: 890, dimensions: '122 × 91 × 60 mm', priceDelta: 18 },
    ],
  },
  {
    id: 'speckled-granite-02',
    sku: 'PS-02',
    name: 'Common Speckled Granite',
    category: 'Igneous',
    origin: 'Campus Soil, Courtyard Edge',
    basePrice: 12,
    mohs: '6.0',
    composition: 'Feldspar, quartz, and biotite flecks',
    surfaceFinish: 'Rough natural fracture',
    suggestedUse: 'Bookend / Shelf anchor',
    shortNote: 'Salt-and-pepper grain with honest rough corners.',
    description:
      'An everyday intrusive rock dug from the campus soil along the courtyard border. Coarse crystalline texture provides natural grip on wooden desks or notebooks without sliding.',
    image: '/src/assets/images/rock_granite_chunk_grass_1795870160783.jpg',
    inStock: true,
    variants: [
      { id: 'pocket', label: 'Small Chunk', weightGrams: 240, dimensions: '68 × 55 × 46 mm', priceDelta: 0 },
      { id: 'desk', label: 'Standard', weightGrams: 480, dimensions: '92 × 74 × 61 mm', priceDelta: 8 },
      { id: 'doorstop', label: 'Heavy', weightGrams: 1120, dimensions: '130 × 104 × 85 mm', priceDelta: 18 },
    ],
  },
  {
    id: 'yard-slate-03',
    sku: 'PS-03',
    name: 'Cleaved Yard Slate',
    category: 'Metamorphic',
    origin: 'Campus Soil, Garden Path',
    basePrice: 8,
    mohs: '3.5',
    composition: 'Foliated clay shale & fine mica',
    surfaceFinish: 'Flat split planes, dry matte',
    suggestedUse: 'Coaster / Plant pot riser',
    shortNote: 'Flat, layered, and reassuringly unremarkable.',
    description:
      'Found in the campus soil beside the garden path and naturally split along flat planes to sit nearly level on a desk. Cool to the touch and lightly chalky along its broken perimeter.',
    image: '/src/assets/images/rock_dark_slate_grass_1795870161440.jpg',
    tag: 'Flat Profile',
    inStock: true,
    variants: [
      { id: 'pocket', label: 'Tile', weightGrams: 190, dimensions: '95 × 78 × 14 mm', priceDelta: 0 },
      { id: 'desk', label: 'Slab', weightGrams: 290, dimensions: '120 × 94 × 18 mm', priceDelta: 7 },
      { id: 'doorstop', label: 'Thick Plinth', weightGrams: 540, dimensions: '140 × 112 × 28 mm', priceDelta: 14 },
    ],
  },
  {
    id: 'buff-sandstone-04',
    sku: 'PS-04',
    name: 'Weathered Buff Sandstone',
    category: 'Sedimentary',
    origin: 'Campus Soil, Perimeter Fence',
    basePrice: 8,
    mohs: '5.0',
    composition: 'Silica-cemented quartz sand grains',
    surfaceFinish: 'Dry granular matte',
    suggestedUse: 'Terrarium / Garden edge',
    shortNote: 'Warm sand tone with visible bedding lines.',
    description:
      'Picked dry from the campus soil along the perimeter fence where rain and foot traffic shaped it over time. Gently gritty texture that sheds zero dust once brushed clean.',
    image: '/src/assets/images/rock_buff_sandstone_grass_1795870161866.jpg',
    inStock: true,
    variants: [
      { id: 'pocket', label: 'Small', weightGrams: 175, dimensions: '64 × 52 × 36 mm', priceDelta: 0 },
      { id: 'desk', label: 'Medium', weightGrams: 310, dimensions: '86 × 70 × 48 mm', priceDelta: 6 },
      { id: 'doorstop', label: 'Large', weightGrams: 720, dimensions: '118 × 94 × 66 mm', priceDelta: 14 },
    ],
  },
  {
    id: 'driveway-basalt-05',
    sku: 'PS-05',
    name: 'Dense Driveway Basalt',
    category: 'Igneous',
    origin: 'Campus Soil, Driveway Gate',
    basePrice: 15,
    mohs: '6.0',
    composition: 'Aphanitic plagioclase & pyroxene',
    surfaceFinish: 'Angular weathered facets',
    suggestedUse: 'Doorstop / Heavyweight',
    shortNote: 'High specific gravity in a compact footprint.',
    description:
      'Dark volcanic stone pulled from the campus soil near the school driveway with tight micro-grain and surprising heft for its volume. Angular facets keep it from rolling off slanted sills.',
    image: '/src/assets/images/rock_dark_basalt_grass_1795870161969.jpg',
    tag: 'High Density',
    inStock: true,
    variants: [
      { id: 'pocket', label: 'Compact', weightGrams: 310, dimensions: '65 × 54 × 48 mm', priceDelta: 0 },
      { id: 'desk', label: 'Standard', weightGrams: 610, dimensions: '88 × 76 × 68 mm', priceDelta: 10 },
      { id: 'doorstop', label: 'Anchor', weightGrams: 1280, dimensions: '124 × 106 × 92 mm', priceDelta: 19 },
    ],
  },
  {
    id: 'field-trio-06',
    sku: 'PS-06',
    name: 'Three-Stone Field Set',
    category: 'Sets',
    origin: 'Talamban Christian School Campus Soil',
    basePrice: 29,
    mohs: '3.5 – 6.5',
    composition: '1 River Cobble, 1 Granite, 1 Cleaved Slate',
    surfaceFinish: 'Unpolished assorted natural',
    suggestedUse: 'Desk grouping / Starter lot',
    shortNote: 'All three foundational rock classes in one kraft box.',
    description:
      'One cobble, one granite chunk, and one slate tile gathered straight from the campus soil and packed in recycled corrugated dividers. The simplest way to keep three completely normal rocks on one desk.',
    image: HERO_IMAGE,
    tag: 'Save ₱24',
    inStock: true,
    variants: [
      { id: 'pocket', label: 'Desk Trio', weightGrams: 1110, dimensions: '3 × 65–120 mm stones', priceDelta: 0 },
      { id: 'desk', label: 'Heavy Trio', weightGrams: 2240, dimensions: '3 × 95–140 mm stones', priceDelta: 5 },
    ],
  },
];

export const CATEGORIES: RockCategory[] = ['All', 'Sedimentary', 'Igneous', 'Metamorphic', 'Sets'];

export interface RockPoster {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  image: string;
  alt: string;
}

export const ROCK_POSTERS: RockPoster[] = [
  {
    id: 'poster-promo-campus',
    code: 'PROMO 01',
    title: 'Plainstone: Rocks From Campus Soil',
    subtitle: 'Official campus bulletin flyer—boxed rocks from ₱8 to ₱34 at Talamban Christian School.',
    image: '/src/assets/images/poster_promo_plainstone_campus_1795870995589.jpg',
    alt: 'Promotional bulletin poster for Plainstone showing a smiling river cobble beside a cardboard box on grass with pricing ₱8 to ₱34 for Talamban Christian School, Cebu',
  },
  {
    id: 'poster-promo-name-smile',
    code: 'PROMO 02',
    title: 'Name Your Rock & Put a Smile on It',
    subtitle: 'Promoting custom rock naming and marker faces—all rocks under ₱39 in Cebu.',
    image: '/src/assets/images/poster_promo_name_smile_1795870996577.jpg',
    alt: 'Promotional Plainstone poster reading Name Your Rock, Put a Smile On It with three smiling rocks tagged Bato, Greg, and Mateo',
  },
  {
    id: 'poster-promo-boxed',
    code: 'PROMO 03',
    title: 'Ordinary Rocks. Honestly Boxed.',
    subtitle: 'Three-stone starter box flyer for campus pickup only at Talamban Christian School.',
    image: '/src/assets/images/poster_promo_boxed_trio_1795870997852.jpg',
    alt: 'Promotional Plainstone poster showing an open kraft cardboard box with three rocks on grass, max ₱39 at Talamban Christian School',
  },
  {
    id: 'poster-classes',
    code: 'PRINT 01',
    title: 'Three Classes of Rock',
    subtitle: 'Igneous granite, sedimentary sandstone & cobble, and metamorphic slate side by side.',
    image: '/src/assets/images/poster_rock_classes_1795870570936.jpg',
    alt: 'Illustrated field-guide poster titled Three Classes of Rock showing Igneous, Sedimentary, and Metamorphic rock textures',
  },
  {
    id: 'poster-mohs',
    code: 'PRINT 02',
    title: 'Mohs Hardness Scale',
    subtitle: 'Everyday scratch tests from soft slate and sandstone up to hard granite and basalt.',
    image: '/src/assets/images/poster_mohs_scale_1795870572265.jpg',
    alt: 'Classroom chart poster titled Mohs Hardness Scale comparing rocks from 1 to 10 with simple scratch test icons',
  },
  {
    id: 'poster-strata',
    code: 'PRINT 03',
    title: 'From Grass to Bedrock',
    subtitle: 'How green lawn grass gives way to topsoil cobbles and deep gray stone below.',
    image: '/src/assets/images/poster_earth_strata_1795870572598.jpg',
    alt: 'Geological cross-section poster titled From Grass to Bedrock showing grass, brown soil with cobbles, and gray stone bedrock',
  },
];

