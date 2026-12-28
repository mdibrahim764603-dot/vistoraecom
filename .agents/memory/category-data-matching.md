---
name: Category data matching
description: Category relationships and product subcategory values may use IDs or slugs instead of visible labels.
---

Category filter code should not assume that stored category values match the labels shown to users. Existing records can identify a parent category by its ID and a product subcategory by its slug, while the UI displays names.

**Why:** Comparing only visible names can make valid subcategories disappear or return no matching products.

**How to apply:** When building category filters, inspect current API data and accept the category ID, slug, or name for parent matching; match product subcategories by both child slug and display name.