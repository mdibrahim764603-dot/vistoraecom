import type {
  IGalleryImage,
  IKeyFeature,
  IProductDetailNotes,
  IProductSeo,
  IProductShowcase,
  IProductSpecification,
  IRelatedProductsConfig,
  IShowcaseBanner,
  IShowcaseColumn,
} from '@/lib/models/Product';
import type { ITemplateField, ITemplateGalleryGuideline } from '@/lib/models/CategoryTemplate';

export interface ProductRecord {
  _id: string;
  name: string;
  modelCode?: string;
  sku?: string;
  brand?: string;
  slug?: string;
  description: string;
  descriptionDetail?: string;
  descriptionImage?: string;
  price: number;
  originalPrice?: number;
  images: string[];
  galleryImages?: IGalleryImage[];
  category: string;
  subcategory?: string;
  colors?: string[];
  finishes?: string[];
  badge?: string;
  featured: boolean;
  newArrival: boolean;
  featuredInNewArrivals?: boolean;
  inStock: boolean;
  visibility?: 'public' | 'hidden';
  publishStatus?: 'published' | 'draft';
  offers?: { icon: string; label: string }[];
  keyFeatures?: IKeyFeature[];
  specifications?: IProductSpecification[];
  detailNotes?: IProductDetailNotes;
  showcase?: IProductShowcase;
  seo?: IProductSeo;
  relatedConfig?: IRelatedProductsConfig;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryTemplateData {
  _id?: string;
  categoryKey: string;
  categoryLabel: string;
  matchKeywords: string[];
  galleryGuidelines: ITemplateGalleryGuideline[];
  fields: ITemplateField[];
  active: boolean;
}

export const DEFAULT_GALLERY_GUIDELINES: ITemplateGalleryGuideline[] = [
  { slot: 1, title: 'Main Product Image', hint: 'Clean primary hero product view', ratio: '4:5', resolution: '1600 × 2000 px' },
  { slot: 2, title: 'Alternative Angle', hint: 'Side or 45-degree perspective view', ratio: '4:5', resolution: '1600 × 2000 px' },
  { slot: 3, title: 'Close-Up / Functional View', hint: 'Surface detail, texture, or functional highlight', ratio: '4:5', resolution: '1600 × 2000 px' },
  { slot: 4, title: 'Technical Drawing', hint: 'Dimensions and installation measurements (never cropped)', ratio: '4:5', resolution: '1600 × 2000 px' },
];

export const BUILTIN_CATEGORY_TEMPLATES: CategoryTemplateData[] = [
  {
    categoryKey: 'commode',
    categoryLabel: 'Commode / Water Closet',
    matchKeywords: ['commode', 'commod', 'water closet', 'wc', 'toilet', 'sqating', 'squatting', 'urinal', 'sanitaryware'],
    active: true,
    galleryGuidelines: [
      { slot: 1, title: 'Main Product Image', hint: 'Front-angle studio hero shot of commode', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 2, title: 'Open Seat / Side Angle', hint: 'Seat cover open or clean side silhouette', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 3, title: 'Flushing / Detail View', hint: 'Rimless flushing rim, button, or ceramic glaze close-up', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 4, title: 'Technical Drawing', hint: 'Exact dimensions & rough-in distance diagram', ratio: '4:5', resolution: '1600 × 2000 px' },
    ],
    fields: [
      { id: 'flushing_system', name: 'Flushing System', type: 'dropdown', options: ['Tornado / Siphonic', 'Rimless Washdown', 'Dual Flush', 'Sensor Flush'], order: 0, required: false },
      { id: 'trap_type', name: 'Trap Type', type: 'dropdown', options: ['S-Trap', 'P-Trap', 'Universal'], order: 1, required: false },
      { id: 'rough_in', name: 'Rough-in Distance', type: 'text', unit: 'mm', order: 2, required: false },
      { id: 'seat_cover', name: 'Seat Cover', type: 'dropdown', options: ['UF Soft-Close', 'PP Soft-Close', 'Smart Heated Bidet', 'Standard'], order: 3, required: false },
      { id: 'water_consumption', name: 'Water Consumption', type: 'text', unit: 'L', order: 4, required: false },
      { id: 'installation_type', name: 'Installation Type', type: 'dropdown', options: ['Floor Mounted (One Piece)', 'Floor Mounted (Two Piece)', 'Wall Hung', 'Squatting'], order: 5, required: false },
      { id: 'dimensions', name: 'Dimensions (L × W × H)', type: 'text', unit: 'mm', order: 6, required: false },
    ],
  },
  {
    categoryKey: 'basin',
    categoryLabel: 'Basin',
    matchKeywords: ['basin', 'counter top', 'undercounter', 'wall hung basin', 'wudu', 'pedestal', 'art basin'],
    active: true,
    galleryGuidelines: [
      { slot: 1, title: 'Main Product Image', hint: 'Primary 3/4 view of basin', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 2, title: 'Top View', hint: 'Overhead view showing bowl shape & tap deck', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 3, title: 'Drainage & Glaze Detail', hint: 'Close-up of waste hole, overflow & rim finish', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 4, title: 'Technical Drawing', hint: 'Cut-out & outer dimension drawing', ratio: '4:5', resolution: '1600 × 2000 px' },
    ],
    fields: [
      { id: 'basin_type', name: 'Basin Type', type: 'dropdown', options: ['Counter Top Basin', 'Art Basin', 'Undercounter Basin', 'Wall Hung Basin', 'Pedestal Basin', 'Wudu Basin'], order: 0, required: false },
      { id: 'material', name: 'Material', type: 'dropdown', options: ['Vitreous China Ceramic', 'Fine Fireclay', 'Stone / Marble Composite', 'Tempered Glass'], order: 1, required: false },
      { id: 'basin_depth', name: 'Basin Depth', type: 'number', unit: 'mm', order: 2, required: false },
      { id: 'tap_hole', name: 'Tap Hole', type: 'dropdown', options: ['No Tap Hole', 'Single Tap Hole', 'Three Tap Holes'], order: 3, required: false },
      { id: 'overflow', name: 'Overflow', type: 'boolean', order: 4, required: false },
      { id: 'installation_type', name: 'Installation Type', type: 'dropdown', options: ['Countertop', 'Undercounter', 'Wall Mounted', 'Semi-Recessed'], order: 5, required: false },
      { id: 'dimensions', name: 'Dimensions (L × W × H)', type: 'text', unit: 'mm', order: 6, required: false },
    ],
  },
  {
    categoryKey: 'faucet',
    categoryLabel: 'Faucet / Basin Mixer',
    matchKeywords: ['faucet', 'mixer', 'tap', 'basin mixer', 'bath mixer'],
    active: true,
    galleryGuidelines: [
      { slot: 1, title: 'Main Product Image', hint: 'Clean front-angle shot of faucet/mixer', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 2, title: 'Side Profile', hint: 'Side view showing spout reach & height', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 3, title: 'Water Flow / Finish Detail', hint: 'Aerator, handle, or PVD surface close-up', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 4, title: 'Technical Drawing', hint: 'Spout height, reach & mounting measurements', ratio: '4:5', resolution: '1600 × 2000 px' },
    ],
    fields: [
      { id: 'body_material', name: 'Body Material', type: 'dropdown', options: ['Solid Brass', '304 Stainless Steel', 'Zinc Alloy'], order: 0, required: false },
      { id: 'cartridge_type', name: 'Cartridge Type', type: 'dropdown', options: ['Ceramic Disc (Sedal)', 'Ceramic Disc (Standard)', 'Thermostatic'], order: 1, required: false },
      { id: 'surface_finish', name: 'Surface Finish', type: 'dropdown', options: ['Chrome', 'Matte Black', 'Brushed Gold (PVD)', 'Gunmetal Grey', 'Brushed Nickel'], order: 2, required: false },
      { id: 'water_pressure', name: 'Water Pressure', type: 'text', unit: 'Bar', order: 3, required: false },
      { id: 'mixer_type', name: 'Mixer Type', type: 'dropdown', options: ['Short Basin Mixer', 'Tall / Long Basin Mixer', 'Concealed Wall Mixer', 'Bath & Shower Mixer'], order: 4, required: false },
      { id: 'spout_height', name: 'Spout Height', type: 'number', unit: 'mm', order: 5, required: false },
      { id: 'installation_type', name: 'Installation Type', type: 'dropdown', options: ['Deck Mounted', 'Wall Mounted (Concealed)', 'Floor Standing'], order: 6, required: false },
    ],
  },
  {
    categoryKey: 'shower',
    categoryLabel: 'Shower System',
    matchKeywords: ['shower', 'hand shower', 'rain shower', 'shower system', 'geyser', 'water heater'],
    active: true,
    galleryGuidelines: [
      { slot: 1, title: 'Main Product Image', hint: 'Full vertical view of shower set', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 2, title: 'Alternative Angle', hint: 'Wall-installed or angled profile view', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 3, title: 'Controls / Spray Detail', hint: 'Close-up of diverter, rain head, or digital panel', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 4, title: 'Technical Drawing', hint: 'Pipe spacing & height diagram', ratio: '4:5', resolution: '1600 × 2000 px' },
    ],
    fields: [
      { id: 'spray_modes', name: 'Spray Modes', type: 'multiselect', options: ['Rainfall', 'Waterfall', 'Hand Shower', 'Body Jets', 'Bidet Spray'], order: 0, required: false },
      { id: 'shower_head_size', name: 'Shower Head Size', type: 'text', unit: 'mm', order: 1, required: false },
      { id: 'material', name: 'Material', type: 'dropdown', options: ['Solid Brass', '304 Stainless Steel', 'ABS + Brass'], order: 2, required: false },
      { id: 'water_pressure', name: 'Water Pressure', type: 'text', unit: 'Bar', order: 3, required: false },
      { id: 'finish', name: 'Finish', type: 'dropdown', options: ['Gunmetal Grey', 'Matte Black', 'Chrome', 'Brushed Gold'], order: 4, required: false },
    ],
  },
  {
    categoryKey: 'kitchen_sink',
    categoryLabel: 'Kitchen Sink',
    matchKeywords: ['sink', 'kitchen sink', 'kitchenware'],
    active: true,
    galleryGuidelines: [
      { slot: 1, title: 'Main Product Image', hint: 'Primary angle showing sink bowl & accessories', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 2, title: 'Top / Installed View', hint: 'Overhead view with waterfall/faucet setup', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 3, title: 'Material & Drain Detail', hint: 'Honeycomb nano coating, drain & cup washer detail', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 4, title: 'Technical Drawing', hint: 'Outer size, bowl depth & cutout dimensions', ratio: '4:5', resolution: '1600 × 2000 px' },
    ],
    fields: [
      { id: 'bowl_type', name: 'Bowl Type', type: 'dropdown', options: ['Single Bowl', 'Double Bowl', 'Workstation / Waterfall Sink'], order: 0, required: false },
      { id: 'steel_grade', name: 'Steel Grade', type: 'dropdown', options: ['304 Stainless Steel', 'Nano PVD 304 Stainless Steel', 'Granite Composite'], order: 1, required: false },
      { id: 'thickness', name: 'Thickness', type: 'text', unit: 'mm', order: 2, required: false },
      { id: 'bowl_depth', name: 'Bowl Depth', type: 'number', unit: 'mm', order: 3, required: false },
      { id: 'installation_type', name: 'Installation Type', type: 'dropdown', options: ['Top Mount', 'Undermount', 'Flush Mount'], order: 4, required: false },
      { id: 'dimensions', name: 'Dimensions (L × W × D)', type: 'text', unit: 'mm', order: 5, required: false },
    ],
  },
  {
    categoryKey: 'kitchen_burner',
    categoryLabel: 'Kitchen Burner / Hob',
    matchKeywords: ['burner', 'hob', 'gas stove', 'stove'],
    active: true,
    galleryGuidelines: [
      { slot: 1, title: 'Main Product Image', hint: 'Top-angle hero view of gas burner', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 2, title: 'Side / Flame View', hint: 'Installed countertop view with burners active', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 3, title: 'Burner & Knob Detail', hint: 'Close-up of brass burner cap, pan support & knobs', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 4, title: 'Technical Drawing', hint: 'Glass top & countertop cut-out dimensions', ratio: '4:5', resolution: '1600 × 2000 px' },
    ],
    fields: [
      { id: 'burner_count', name: 'Burner Count', type: 'dropdown', options: ['2 Burners', '3 Burners', '4 Burners', '5 Burners'], order: 0, required: false },
      { id: 'ignition_system', name: 'Ignition System', type: 'dropdown', options: ['Auto Pulse Ignition', 'Battery Auto Ignition', 'Manual'], order: 1, required: false },
      { id: 'gas_type', name: 'Gas Type', type: 'dropdown', options: ['LPG', 'NG (Natural Gas)', 'LPG / NG Convertible'], order: 2, required: false },
      { id: 'glass_thickness', name: 'Glass Thickness', type: 'number', unit: 'mm', order: 3, required: false },
      { id: 'body_material', name: 'Body Material', type: 'dropdown', options: ['Tempered Glass', 'Stainless Steel', 'Cast Iron Pan Support'], order: 4, required: false },
    ],
  },
  {
    categoryKey: 'kitchen_hood',
    categoryLabel: 'Kitchen Hood',
    matchKeywords: ['hood', 'chimney', 'range hood'],
    active: true,
    galleryGuidelines: [
      { slot: 1, title: 'Main Product Image', hint: 'Front studio view of kitchen chimney hood', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 2, title: 'Angle / Installed View', hint: 'Mounted above hob showing chimney profile', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 3, title: 'Touch / Filter Detail', hint: 'Gesture/touch control panel & baffle filter detail', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 4, title: 'Technical Drawing', hint: 'Hood width, duct size & mounting height diagram', ratio: '4:5', resolution: '1600 × 2000 px' },
    ],
    fields: [
      { id: 'suction_power', name: 'Suction Power', type: 'text', unit: 'm³/h', order: 0, required: false },
      { id: 'motor_type', name: 'Motor Type', type: 'dropdown', options: ['Brushless DC Inverter', 'Copper Sealed Motor', 'Auto-Clean Motor'], order: 1, required: false },
      { id: 'noise_level', name: 'Noise Level', type: 'text', unit: 'dB', order: 2, required: false },
      { id: 'filter_type', name: 'Filter Type', type: 'dropdown', options: ['Filterless (Auto-Clean)', 'Baffle Filter', 'Mesh Filter'], order: 3, required: false },
      { id: 'power_consumption', name: 'Power Consumption', type: 'text', unit: 'W', order: 4, required: false },
    ],
  },
  {
    categoryKey: 'mirror',
    categoryLabel: 'LED Mirror',
    matchKeywords: ['mirror', 'led mirror'],
    active: true,
    galleryGuidelines: [
      { slot: 1, title: 'Main Product Image', hint: 'Front lit view of LED mirror', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 2, title: 'Lighting Modes View', hint: 'Warm / Neutral / Cool backlit comparison', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 3, title: 'Touch Sensor / Anti-Fog', hint: 'Close-up of touch button & bevel edge', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 4, title: 'Technical Drawing', hint: 'Width, height & wall-bracket mounting diagram', ratio: '4:5', resolution: '1600 × 2000 px' },
    ],
    fields: [
      { id: 'mirror_type', name: 'Mirror Type', type: 'dropdown', options: ['Backlit LED', 'Front-Lit LED', 'Dual-Lit LED', 'Frameless Copper-Free'], order: 0, required: false },
      { id: 'led_lighting', name: 'LED Lighting', type: 'boolean', order: 1, required: false },
      { id: 'anti_fog', name: 'Anti-Fog / Defogger', type: 'boolean', order: 2, required: false },
      { id: 'touch_sensor', name: 'Touch Sensor', type: 'boolean', order: 3, required: false },
      { id: 'color_temp', name: 'Color Temperature', type: 'text', unit: 'K', order: 4, required: false },
      { id: 'dimensions', name: 'Dimensions (W × H)', type: 'text', unit: 'mm', order: 5, required: false },
    ],
  },
  {
    categoryKey: 'accessories',
    categoryLabel: 'Bathroom Accessories',
    matchKeywords: ['accessories', 'towel', 'soap', 'waste', 'dispenser', 'rack', 'holder'],
    active: true,
    galleryGuidelines: [
      { slot: 1, title: 'Main Product Image', hint: 'Clean studio view of accessory set/piece', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 2, title: 'Alternative Angle', hint: 'Side or wall-mounted angle', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 3, title: 'Finish & Hardware Detail', hint: 'Close-up of metal finish & concealed screws', ratio: '4:5', resolution: '1600 × 2000 px' },
      { slot: 4, title: 'Technical Drawing', hint: 'Exact mounting measurements', ratio: '4:5', resolution: '1600 × 2000 px' },
    ],
    fields: [
      { id: 'material', name: 'Material', type: 'dropdown', options: ['304 Stainless Steel', 'Solid Brass', 'Space Aluminum', 'Tempered Glass'], order: 0, required: false },
      { id: 'surface_finish', name: 'Surface Finish', type: 'dropdown', options: ['Matte Black', 'Brushed Gold', 'Chrome', 'Gunmetal Grey'], order: 1, required: false },
      { id: 'mounting_type', name: 'Mounting Type', type: 'dropdown', options: ['Wall Mounted (Concealed Screw)', 'Freestanding', 'Countertop'], order: 2, required: false },
      { id: 'dimensions', name: 'Dimensions', type: 'text', unit: 'mm', order: 3, required: false },
    ],
  },
];

export function resolveCategoryTemplate(
  category: string,
  subcategory?: string,
  dbTemplates: CategoryTemplateData[] = []
): CategoryTemplateData {
  const haystack = `${category || ''} ${subcategory || ''}`.toLowerCase().trim();
  const activeDb = dbTemplates.filter((t) => t.active !== false);
  const pool = activeDb.length > 0 ? [...activeDb, ...BUILTIN_CATEGORY_TEMPLATES] : BUILTIN_CATEGORY_TEMPLATES;

  for (const tpl of pool) {
    if (haystack && tpl.categoryKey.toLowerCase() === haystack) return tpl;
  }
  for (const tpl of pool) {
    if (tpl.matchKeywords.some((kw) => kw && haystack.includes(kw.toLowerCase()))) {
      return tpl;
    }
  }

  return {
    categoryKey: 'general',
    categoryLabel: category || 'General Product',
    matchKeywords: [],
    active: true,
    galleryGuidelines: DEFAULT_GALLERY_GUIDELINES,
    fields: [
      { id: 'material', name: 'Material', type: 'text', order: 0, required: false },
      { id: 'finish', name: 'Surface Finish', type: 'text', order: 1, required: false },
      { id: 'dimensions', name: 'Dimensions', type: 'text', unit: 'mm', order: 2, required: false },
      { id: 'warranty', name: 'Warranty', type: 'text', order: 3, required: false },
    ],
  };
}

export function defaultShowcaseBanner(): IShowcaseBanner {
  return {
    enabled: false,
    image: '',
    alt: '',
    subtitle: '',
    heading: '',
    description: '',
    showText: true,
    textPosition: 'left',
    mobileTextPosition: 'overlay-bottom',
    textAlign: 'left',
    textColor: '#ffffff',
    overlayEnabled: true,
    overlayOpacity: 55,
    ctaEnabled: false,
    ctaLabel: '',
    ctaUrl: '',
  };
}

export function defaultShowcaseColumn(): IShowcaseColumn {
  return {
    enabled: false,
    image: '',
    alt: '',
    subtitle: '',
    heading: '',
    description: '',
    featurePoints: [],
    textPlacement: 'below',
    textAlign: 'left',
  };
}

/**
 * Non-destructive read normalizer: maps legacy single-image products into Gallery Slot 01
 * without modifying MongoDB or inventing any fake fields.
 */
export function getProductDisplayTitle(product: {
  modelCode?: string | null;
  sku?: string | null;
  name?: string | null;
}): string {
  const model = product.modelCode?.trim();
  if (model) return model;

  const sku = product.sku?.trim();
  if (sku) return sku;

  const rawName = product.name?.trim() || '';
  if (!rawName) return '';

  // Extract product code from legacy descriptive titles when modelCode/sku are unset
  const matches = rawName.match(/\b[A-Z]{2,}(?:-[A-Z0-9]+)+\b/gi) || [];
  const withDigit = matches.find((m) => /\d/.test(m));
  if (withDigit) return withDigit.trim();

  return rawName;
}

export function getNormalizedGallerySlots(product: Partial<ProductRecord>): IGalleryImage[] {
  const existing = Array.isArray(product.galleryImages) ? product.galleryImages : [];
  const legacyUrls = Array.isArray(product.images) ? product.images.filter((u) => Boolean(u && u.trim())) : [];

  const slots: IGalleryImage[] = [1, 2, 3, 4].map((slotNum) => {
    const slot = slotNum as 1 | 2 | 3 | 4;
    const found = existing.find((g) => g.slot === slot);
    if (found && found.url) return { ...found, slot };
    const fallbackUrl = legacyUrls[slot - 1] || '';
    return {
      slot,
      url: fallbackUrl,
      alt: found?.alt || (fallbackUrl && product.name ? product.name : ''),
      width: found?.width,
      height: found?.height,
      fileSize: found?.fileSize,
    };
  });

  return slots;
}

export function syncLegacyImagesFromGallery(gallery: IGalleryImage[]): string[] {
  return [1, 2, 3, 4]
    .map((slot) => gallery.find((g) => g.slot === slot)?.url?.trim() || '')
    .filter(Boolean);
}

export function normalizeProductShowcase(showcase?: IProductShowcase): Required<IProductShowcase> {
  return {
    image05: { ...defaultShowcaseBanner(), ...(showcase?.image05 || {}) },
    image06: { ...defaultShowcaseColumn(), ...(showcase?.image06 || {}) },
    image07: { ...defaultShowcaseColumn(), ...(showcase?.image07 || {}) },
    image08: { ...defaultShowcaseBanner(), ...(showcase?.image08 || {}) },
  };
}

export interface ProductCompletionSummary {
  galleryCount: number;
  showcaseCount: number;
  totalImages: number;
  hasTechDrawing: boolean;
  hasKeyFeatures: boolean;
  hasSpecifications: boolean;
  hasSeo: boolean;
  percentage: number;
  status: 'Basic' | 'In Progress' | 'Complete';
  missingItems: string[];
}

export function computeProductCompletion(product: Partial<ProductRecord>): ProductCompletionSummary {
  const slots = getNormalizedGallerySlots(product);
  const galleryCount = slots.filter((s) => Boolean(s.url?.trim())).length;
  const hasTechDrawing = Boolean(slots[3]?.url?.trim());

  const sc = normalizeProductShowcase(product.showcase);
  const showcaseSlots = [sc.image05, sc.image06, sc.image07, sc.image08];
  const showcaseCount = showcaseSlots.filter((s) => Boolean(s.image?.trim())).length;
  const totalImages = galleryCount + showcaseCount;

  const hasShortDesc = Boolean(product.description?.trim());
  const hasDetailDesc = Boolean(product.descriptionDetail?.trim());
  const hasModelOrSku = Boolean(product.modelCode?.trim() || product.sku?.trim());
  const hasKeyFeatures = (product.keyFeatures || []).some((f) => f.enabled !== false && Boolean(f.title?.trim()));
  const hasSpecifications = (product.specifications || []).some(
    (s) => s.visible !== false && Boolean(s.name?.trim()) && Boolean(s.value?.trim())
  );
  const hasSeo = Boolean(product.seo?.title?.trim() || product.seo?.metaDescription?.trim());

  // Weighted completion checks across applicable product sections (10 criteria)
  const checks: { ok: boolean; label: string; weight: number }[] = [
    { ok: Boolean(product.name?.trim() && product.category?.trim()), label: 'Basic Info', weight: 10 },
    { ok: hasModelOrSku, label: 'Model / SKU', weight: 5 },
    { ok: hasShortDesc, label: 'Short Description', weight: 10 },
    { ok: hasDetailDesc, label: 'Detailed Description', weight: 5 },
    { ok: galleryCount >= 1, label: 'Main Product Image (01)', weight: 15 },
    { ok: galleryCount >= 3, label: 'Additional Gallery Images (02–03)', weight: 10 },
    { ok: hasTechDrawing, label: 'Technical Drawing (04)', weight: 10 },
    { ok: hasKeyFeatures, label: 'Key Features', weight: 10 },
    { ok: hasSpecifications, label: 'Technical Specifications', weight: 10 },
    { ok: showcaseCount >= 2, label: 'Showcase Images (05–08)', weight: 10 },
    { ok: hasSeo, label: 'SEO Metadata', weight: 5 },
  ];

  const earned = checks.reduce((sum, c) => sum + (c.ok ? c.weight : 0), 0);
  const percentage = Math.min(100, Math.round(earned));
  const missingItems = checks.filter((c) => !c.ok).map((c) => c.label);

  const status: 'Basic' | 'In Progress' | 'Complete' =
    percentage >= 85 ? 'Complete' : percentage >= 45 ? 'In Progress' : 'Basic';

  return {
    galleryCount,
    showcaseCount,
    totalImages,
    hasTechDrawing,
    hasKeyFeatures,
    hasSpecifications,
    hasSeo,
    percentage,
    status,
    missingItems,
  };
}

/**
 * Generate responsive, auto-optimized Cloudinary image URLs while preserving transparency & aspect ratio.
 */
export function optimizeImageUrl(
  url: string,
  opts: { width?: number; quality?: string } = {}
): string {
  if (!url) return '';
  if (!url.includes('res.cloudinary.com/') || !url.includes('/upload/')) return url;
  // Avoid double-transforming URLs that already have transformations
  const parts = url.split('/upload/');
  if (parts.length !== 2) return url;
  const transform = [
    'f_auto',
    opts.quality ? `q_${opts.quality}` : 'q_auto:good',
    opts.width ? `w_${opts.width},c_limit` : null,
  ]
    .filter(Boolean)
    .join(',');
  return `${parts[0]}/upload/${transform}/${parts[1]}`;
}
