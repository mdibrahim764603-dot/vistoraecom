export interface CategoryHeroCover {
  image: string;
  alt: string;
  mobilePosition: string;
}

/**
 * Explicit route-keyed hero cover banners (1359x340, 4:1) for the 24 VISTORA collection pages.
 * Scoped strictly to collection hero banners; does not alter category card or mega-menu images.
 */
const HERO_COVER_BY_EXACT_SLUG: Record<string, CategoryHeroCover> = {
  bathware: {
    image: '/category-covers/v1/01-bathware.webp',
    alt: 'White commode and floating vanity in a stone bathroom',
    mobilePosition: '70% 50%',
  },
  commode: {
    image: '/category-covers/v1/02-commode.webp',
    alt: 'White commode against dark wood slats',
    mobilePosition: '74% 50%',
  },
  'ONE-PIECE-COMMODE': {
    image: '/category-covers/v1/03-one-piece-commode.webp',
    alt: 'One-piece white commode in angled sunlight',
    mobilePosition: '73% 50%',
  },
  'sqating-pan': {
    image: '/category-covers/v1/04-sqating-pan.webp',
    alt: 'White ceramic squatting pan set into a dark tiled floor',
    mobilePosition: '75% 50%',
  },
  'urinal-(manual-&-sensor)': {
    image: '/category-covers/v1/05-urinal.webp',
    alt: 'Wall-mounted white urinal against dark stone',
    mobilePosition: '71% 50%',
  },
  'wudu-basin': {
    image: '/category-covers/v1/06-wudu-basin.webp',
    alt: 'White ablution basin with lower foot wash station',
    mobilePosition: '73% 50%',
  },
  BASIN: {
    image: '/category-covers/v1/07-basin.webp',
    alt: 'Textured white vessel basin on a dark stone counter',
    mobilePosition: '74% 50%',
  },
  'counter-top-basin': {
    image: '/category-covers/v1/08-counter-top-basin.webp',
    alt: 'Black countertop basin with gold detailing',
    mobilePosition: '76% 50%',
  },
  'wall-hung-basin': {
    image: '/category-covers/v1/09-wall-hung-basin.webp',
    alt: 'White square basin mounted on a tiled wall',
    mobilePosition: '74% 50%',
  },
  'BASIN-MIXER': {
    image: '/category-covers/v1/10-basin-mixer.webp',
    alt: 'Chrome single-lever mixer running over a white basin',
    mobilePosition: '75% 50%',
  },
  'shower-faucet': {
    image: '/category-covers/v1/11-shower-faucet.webp',
    alt: 'Gold shower fittings against green marble',
    mobilePosition: '72% 50%',
  },
  'SHOWER-SYSTEM': {
    image: '/category-covers/v1/12-shower-system.webp',
    alt: 'Black overhead shower set on pale stone',
    mobilePosition: '74% 50%',
  },
  showers: {
    image: '/category-covers/v1/13-showers.webp',
    alt: 'Round chrome overhead shower spraying water',
    mobilePosition: '73% 50%',
  },
  faucets: {
    image: '/category-covers/v1/14-faucets.webp',
    alt: 'Wall-mounted chrome tap above a rectangular basin',
    mobilePosition: '75% 50%',
  },
  'mirror-accessories': {
    image: '/category-covers/v1/15-mirror-accessories.webp',
    alt: 'Backlit organic mirror and vanity accessories',
    mobilePosition: '72% 50%',
  },
  mirror: {
    image: '/category-covers/v1/16-mirror.webp',
    alt: 'Sculpted vertical mirror with warm backlighting',
    mobilePosition: '74% 50%',
  },
  kitchenware: {
    image: '/category-covers/v1/17-kitchenware.webp',
    alt: 'Modern kitchen with black hob and extractor',
    mobilePosition: '73% 50%',
  },
  HOOD: {
    image: '/category-covers/v1/18-hood.webp',
    alt: 'Black extractor hood over a stone backsplash',
    mobilePosition: '73% 50%',
  },
  SINK: {
    image: '/category-covers/v1/19-sink.webp',
    alt: 'Kitchen workstation sink with tall arched faucet',
    mobilePosition: '71% 50%',
  },
  ' BURNER': {
    image: '/category-covers/v1/20-burner.webp',
    alt: 'Black glass two-burner gas hob with gold rings',
    mobilePosition: '75% 50%',
  },
  'water-heater-(geysers)': {
    image: '/category-covers/v1/21-water-heater.webp',
    alt: 'White horizontal water heater on a tiled wall',
    mobilePosition: '72% 50%',
  },
  'undercounter-basin': {
    image: '/category-covers/v1/22-undercounter-basin.webp',
    alt: 'Rectangular basin recessed under a stone counter',
    mobilePosition: '74% 50%',
  },
  'bathroom-accessories': {
    image: '/category-covers/v1/23-bathroom-accessories.webp',
    alt: 'Towel rail and soap dispenser on dark stone',
    mobilePosition: '72% 50%',
  },
  tiles: {
    image: '/category-covers/v1/24-tiles.webp',
    alt: 'Stone wall and floor tile detail in angled sunlight',
    mobilePosition: '73% 50%',
  },
};

const HERO_COVER_BY_NORMALIZED_SLUG: Record<string, CategoryHeroCover> = Object.fromEntries(
  Object.entries(HERO_COVER_BY_EXACT_SLUG).map(([key, value]) => [key.trim().toLowerCase(), value])
);

/**
 * Look up the dedicated hero banner for a category route.
 * Compares decoded slug first (preserving exact capitalization, ampersands, and leading spaces),
 * then falls back to trimmed lowercase lookup without conflating distinct routes.
 */
export function getCategoryHeroCover(decodedSlug?: string): CategoryHeroCover | null {
  if (!decodedSlug) return null;
  if (HERO_COVER_BY_EXACT_SLUG[decodedSlug]) {
    return HERO_COVER_BY_EXACT_SLUG[decodedSlug];
  }
  const normalized = decodedSlug.trim().toLowerCase();
  return HERO_COVER_BY_NORMALIZED_SLUG[normalized] ?? null;
}
