import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Product } from '@/lib/models/Product';
import { Category } from '@/lib/models/Category';
import {
  buildProductOrClausesForNodes,
  findCategoryBySlugOrName,
  getDescendantCategories,
  makeFlexibleRegex,
  MENU_SECTIONS,
  normKey,
  type CategoryDoc,
} from '@/lib/category-hierarchy';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const category    = searchParams.get('category');
    const subcategory = searchParams.get('subcategory');
    const featured    = searchParams.get('featured');
    const newArrival  = searchParams.get('newArrival');

    const andConditions: Record<string, unknown>[] = [];

    if (featured === 'true')  andConditions.push({ featured: true });
    if (newArrival === 'true') andConditions.push({ newArrival: true });

    if (category) {
      const allCats = (await Category.find({ active: true }).lean()) as unknown as CategoryDoc[];
      const catKey = normKey(decodeURIComponent(category));

      // Check if requesting an entire top-level mega menu section (e.g. bathware, kitchenware, tiles)
      const matchedSection = MENU_SECTIONS.find((s) => s.section === catKey);
      const matchedCategory = findCategoryBySlugOrName(allCats, category);

      if (matchedSection && !matchedCategory) {
        const sectionNodes = allCats.filter((c) => normKey(c.menuSection) === matchedSection.section);
        const clauses = buildProductOrClausesForNodes(sectionNodes, [matchedSection.label, matchedSection.section]);
        if (clauses.length > 0) {
          andConditions.push({ $or: clauses });
        } else {
          andConditions.push({ category: { $regex: makeFlexibleRegex(category) } });
        }
      } else if (matchedCategory) {
        const descendants = getDescendantCategories(allCats, matchedCategory);
        const nodes = [matchedCategory, ...descendants];
        const extra = matchedSection ? [matchedSection.label, matchedSection.section] : [];
        const clauses = buildProductOrClausesForNodes(nodes, extra);
        if (clauses.length > 0) {
          andConditions.push({ $or: clauses });
        }
      } else {
        andConditions.push({
          $or: [
            { category: { $regex: makeFlexibleRegex(category) } },
            { subcategory: { $regex: makeFlexibleRegex(category) } },
          ],
        });
      }
    }

    if (subcategory) {
      const allCats = (await Category.find({ active: true }).lean()) as unknown as CategoryDoc[];
      const matchedSub = findCategoryBySlugOrName(allCats, subcategory);
      if (matchedSub) {
        const clauses = buildProductOrClausesForNodes([matchedSub]);
        if (clauses.length > 0) {
          andConditions.push({ $or: clauses });
        }
      } else {
        andConditions.push({
          $or: [
            { subcategory: { $regex: makeFlexibleRegex(subcategory) } },
            { category: { $regex: makeFlexibleRegex(subcategory) } },
          ],
        });
      }
    }

    const query =
      andConditions.length === 0
        ? {}
        : andConditions.length === 1
          ? andConditions[0]
          : { $and: andConditions };

    const products = await Product.find(query).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, data: products });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to fetch products' }, { status: 500 });
  }
}
