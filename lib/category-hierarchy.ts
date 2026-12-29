export interface CategoryDoc {
  _id: string;
  name: string;
  slug: string;
  parentCategory?: string;
  menuSection?: string;
  showInMenu?: boolean;
  featuredInMenu?: boolean;
  menuImage?: string;
  showOnHomepage?: boolean;
  matchAliases?: string[];
  image?: string;
  description?: string;
  order?: number;
  active?: boolean;
}

export interface MegaMenuSubItem {
  _id: string;
  name: string;
  slug: string;
  image: string;
  description: string;
}

export interface MegaMenuColumn {
  _id: string;
  name: string;
  slug: string;
  image: string;
  description: string;
  subcategories: MegaMenuSubItem[];
}

export interface MegaMenuFeaturedItem {
  _id: string;
  name: string;
  slug: string;
  image: string;
  description: string;
}

export interface MegaMenuSectionData {
  section: 'bathware' | 'kitchenware' | 'tiles';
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
 * Build the structured Mega Menu payload for bathware, kitchenware, and tiles.
 */
export function buildMegaMenuData(categories: CategoryDoc[]): Record<string, MegaMenuSectionData> {
  const activeMenuCats = categories
    .filter((c) => c.active !== false && c.showInMenu !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.name.localeCompare(b.name));

  const result: Record<string, MegaMenuSectionData> = {};

  for (const sec of MENU_SECTIONS) {
    const sectionCats = activeMenuCats.filter(
      (c) => normKey(c.menuSection) === sec.section
    );

    // Top-level columns within this menu section: categories whose parentCategory is empty
    // or whose parentCategory equals the section name itself (e.g. "Bathware")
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
          image: s.menuImage || s.image || '',
          description: s.description || '',
        }));

      return {
        _id: String(col._id),
        name: col.name.trim(),
        slug: col.slug,
        image: col.menuImage || col.image || '',
        description: col.description || '',
        subcategories: subs,
      };
    });

    // Featured left-hand showcase images (up to 2)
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

  return result;
}
