import { getProductDisplayTitle } from '@/lib/product-system';

export interface CategoryDoc {
  _id: string;
  name: string;
  slug: string;
  parentCategory?: string;
  menuSection?: string;
  showInMenu?: boolean;
  featuredInMenu?: boolean;
  menuImage?: string;
  heroImage?: string;
  showOnHomepage?: boolean;
  matchAliases?: string[];
  image?: string;
  description?: string;
  order?: number;
  active?: boolean;
}

export interface ProductLite {
  _id: string;
  name: string;
  modelCode?: string;
  sku?: string;
  category: string;
  subcategory?: string;
  images?: string[];
  price?: number;
  newArrival?: boolean;
  featuredInNewArrivals?: boolean;
  inStock?: boolean;
  createdAt?: string | Date;
}

export interface MegaMenuSubItem {
  _id: string;
  name: string;
  slug: string;
  href?: string;
  image: string;
  description: string;
}

export interface MegaMenuColumn {
  _id: string;
  name: string;
  slug: string;
  href?: string;
  image: string;
  description: string;
  subcategories: MegaMenuSubItem[];
}

export interface MegaMenuFeaturedItem {
  _id: string;
  name: string;
  slug: string;
  href?: string;
  eyebrow?: string;
  image: string;
  description: string;
}

export interface MegaMenuSectionData {
  section: 'new-arrivals' | 'bathware' | 'kitchenware' | 'tiles';
  label: string;
  viewAllHref: string;
  featured: MegaMenuFeaturedItem[];
  columns: MegaMenuColumn[];
}

export const MENU_SECTIONS: { section: 'bathware' | 'kitchenware' | 'tiles'; label: string; viewAllHref: string }[] = [
  { section: 'bathware', label: 'Bathware', viewAllHref: '/category/bathware' },
  { section: 'kitchenware', label: 'Kitchenware', viewAllHref: '/category/kitchenware' },
  { section: 'tiles', label: 'Tiles', viewAllHref: '/category/tiles' },
];

export function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function normKey(str?: string): string {
  return (str || '').trim().toLowerCase();
}

export function slugifyCategory(str: string): string {
  return str
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function makeFlexibleRegex(term: string): RegExp {
  return new RegExp(`^\\s*${escapeRegex(term.trim())}\\s*$`, 'i');
}

/**
 * Find a category by slug or name (case-insensitive, whitespace-tolerant).
 */
export function findCategoryBySlugOrName(
  categories: CategoryDoc[],
  slugOrName: string
): CategoryDoc | null {
  const target = normKey(decodeURIComponent(slugOrName));
  if (!target) return null;

  return (
    categories.find((c) => normKey(c.slug) === target) ??
    categories.find((c) => normKey(c.name) === target) ??
    categories.find((c) => slugifyCategory(c.slug) === slugifyCategory(target)) ??
    categories.find((c) => slugifyCategory(c.name) === slugifyCategory(target)) ??
    null
  );
}

/**
 * Return all descendants of a category (recursive, cycle-safe).
 */
export function getDescendantCategories(
  categories: CategoryDoc[],
  parent: CategoryDoc
): CategoryDoc[] {
  const visited = new Set<string>([String(parent._id)]);
  const result: CategoryDoc[] = [];
  const queue: CategoryDoc[] = [parent];

  while (queue.length > 0) {
    const current = queue.shift()!;
    const curName = normKey(current.name);
    const curSlug = normKey(current.slug);

    for (const c of categories) {
      const id = String(c._id);
      if (visited.has(id)) continue;
      const pKey = normKey(c.parentCategory);
      if (pKey && (pKey === curName || pKey === curSlug)) {
        visited.add(id);
        result.push(c);
        queue.push(c);
      }
    }
  }
  return result;
}

/**
 * Check in-memory whether a product matches a given category node (consistent with MongoDB filtering).
 */
export function productMatchesCategoryNode(product: ProductLite, node: CategoryDoc): boolean {
  const pCat  = normKey(product.category);
  const pSub  = normKey(product.subcategory);
  const pName = normKey(product.name);

  const nName = normKey(node.name);
  const nSlug = normKey(node.slug);

  if (pCat === nName || pSub === nName) return true;
  if (nSlug && (pCat === nSlug || pSub === nSlug)) return true;

  if (Array.isArray(node.matchAliases)) {
    for (const rawAlias of node.matchAliases) {
      const alias = (rawAlias || '').trim();
      if (!alias) continue;
      if (alias.startsWith('name:')) {
        if (pName === normKey(alias.slice(5))) return true;
      } else {
        const aKey = normKey(alias);
        if (pCat === aKey || pSub === aKey) return true;
      }
    }
  }

  return false;
}

/**
 * Build MongoDB $or filter clauses matching products belonging to a set of category nodes.
 */
export function buildProductOrClausesForNodes(
  nodes: CategoryDoc[],
  extraCategoryTerms: string[] = []
): Record<string, unknown>[] {
  const clauses: Record<string, unknown>[] = [];
  const seen = new Set<string>();

  const addRegexMatch = (field: 'category' | 'subcategory' | 'name', term: string) => {
    const cleaned = term.trim();
    if (!cleaned) return;
    const key = `${field}:${cleaned.toLowerCase()}`;
    if (seen.has(key)) return;
    seen.add(key);
    clauses.push({ [field]: { $regex: makeFlexibleRegex(cleaned) } });
  };

  for (const term of extraCategoryTerms) {
    addRegexMatch('category', term);
    addRegexMatch('subcategory', term);
  }

  for (const node of nodes) {
    addRegexMatch('category', node.name);
    addRegexMatch('subcategory', node.name);
    if (node.slug && normKey(node.slug) !== normKey(node.name)) {
      addRegexMatch('category', node.slug);
      addRegexMatch('subcategory', node.slug);
    }
    if (Array.isArray(node.matchAliases)) {
      for (const alias of node.matchAliases) {
        if (!alias?.trim()) continue;
        if (alias.startsWith('name:')) {
          addRegexMatch('name', alias.slice(5));
        } else {
          addRegexMatch('category', alias);
          addRegexMatch('subcategory', alias);
        }
      }
    }
  }

  return clauses;
}

/**
 * Build the structured Mega Menu payload for New Arrivals, Bathware, Kitchenware, and Tiles.
 */
export function buildMegaMenuData(
  categories: CategoryDoc[],
  newArrivalProducts: ProductLite[] = []
): Record<string, MegaMenuSectionData> {
  const activeMenuCats = categories
    .filter((c) => c.active !== false && c.showInMenu !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.name.localeCompare(b.name));

  const result: Record<string, MegaMenuSectionData> = {};

  for (const sec of MENU_SECTIONS) {
    const sectionCats = activeMenuCats.filter(
      (c) => normKey(c.menuSection) === sec.section
    );

    const topLevel = sectionCats.filter((c) => {
      const p = normKey(c.parentCategory);
      return !p || p === sec.section;
    });

    const columns: MegaMenuColumn[] = topLevel.map((col) => {
      const colName = normKey(col.name);
      const colSlug = normKey(col.slug);
      const subs = sectionCats
        .filter((c) => {
          if (String(c._id) === String(col._id)) return false;
          const p = normKey(c.parentCategory);
          return p === colName || p === colSlug;
        })
        .map((s) => ({
          _id: String(s._id),
          name: s.name.trim(),
          slug: s.slug,
          href: `/category/${encodeURIComponent(s.slug)}`,
          image: s.menuImage || s.image || '',
          description: s.description || '',
        }));

      return {
        _id: String(col._id),
        name: col.name.trim(),
        slug: col.slug,
        href: `/category/${encodeURIComponent(col.slug)}`,
        image: col.menuImage || col.image || '',
        description: col.description || '',
        subcategories: subs,
      };
    });

    const explicitFeatured = sectionCats
      .filter((c) => c.featuredInMenu && (c.menuImage || c.image))
      .slice(0, 2);

    const featuredSource =
      explicitFeatured.length > 0
        ? explicitFeatured
        : sectionCats.filter((c) => Boolean(c.menuImage || c.image)).slice(0, 2);

    const featured: MegaMenuFeaturedItem[] = featuredSource.map((f) => ({
      _id: String(f._id),
      name: f.name.trim(),
      slug: f.slug,
      href: `/category/${encodeURIComponent(f.slug)}`,
      eyebrow: 'Featured',
      image: f.menuImage || f.image || '',
      description: f.description || '',
    }));

    result[sec.section] = {
      section: sec.section,
      label: sec.label,
      viewAllHref: sec.viewAllHref,
      featured,
      columns,
    };
  }

  // Build New Arrivals Mega Menu dynamically from active New Arrival products
  const activeNewArrivals = newArrivalProducts.filter((p) => p.newArrival === true);
  const allActiveCats = categories
    .filter((c) => c.active !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.name.localeCompare(b.name));

  // Featured product images: prioritize admin-selected featuredInNewArrivals, then latest published New Arrivals
  const withImage = activeNewArrivals.filter((p) => Boolean(p.images?.[0]));
  const manuallyFeatured = withImage.filter((p) => p.featuredInNewArrivals === true);
  const remainingLatest = withImage.filter((p) => p.featuredInNewArrivals !== true);
  const featuredProducts = [...manuallyFeatured, ...remainingLatest].slice(0, 2);

  const newArrivalsFeatured: MegaMenuFeaturedItem[] = featuredProducts.map((p) => ({
    _id: String(p._id),
    name: getProductDisplayTitle(p),
    slug: String(p._id),
    href: `/products/${encodeURIComponent(String(p._id))}`,
    eyebrow: 'New Arrival',
    image: p.images?.[0] || '',
    description: p.category || '',
  }));

  const newArrivalsColumns: MegaMenuColumn[] = [];

  for (const sec of MENU_SECTIONS) {
    const sectionCats = allActiveCats.filter((c) => normKey(c.menuSection) === sec.section);

    // Subcategories under this section that have at least 1 New Arrival product
    const matchingSubItems: MegaMenuSubItem[] = [];
    const seenSubIds = new Set<string>();

    for (const cat of sectionCats) {
      // Check direct product match on this category
      const hasDirectMatch = activeNewArrivals.some((p) => productMatchesCategoryNode(p, cat));
      if (hasDirectMatch && !seenSubIds.has(String(cat._id))) {
        seenSubIds.add(String(cat._id));
        matchingSubItems.push({
          _id: String(cat._id),
          name: cat.name.trim(),
          slug: cat.slug,
          href: `/category/${encodeURIComponent(cat.slug)}?newArrival=true`,
          image: cat.menuImage || cat.image || '',
          description: cat.description || '',
        });
      }
    }

    // Also check if any New Arrival product belongs directly to the section (e.g. category: "Bathware")
    const hasSectionDirectProduct = activeNewArrivals.some(
      (p) => normKey(p.category) === sec.section || normKey(p.category) === normKey(sec.label)
    );

    if (matchingSubItems.length > 0 || hasSectionDirectProduct) {
      newArrivalsColumns.push({
        _id: `na-${sec.section}`,
        name: sec.label,
        slug: sec.section,
        href: `/category/${sec.section}?newArrival=true`,
        image: '',
        description: `Latest ${sec.label.toLowerCase()} additions`,
        subcategories: matchingSubItems,
      });
    }
  }

  result['new-arrivals'] = {
    section: 'new-arrivals',
    label: 'New Arrivals',
    viewAllHref: '/products?newArrival=true',
    featured: newArrivalsFeatured,
    columns: newArrivalsColumns,
  };

  return result;
}
