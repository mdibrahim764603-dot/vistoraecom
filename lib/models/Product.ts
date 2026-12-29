import mongoose, { Schema, Document } from 'mongoose';

export interface IGalleryImage {
  slot: 1 | 2 | 3 | 4;
  url: string;
  alt?: string;
  width?: number;
  height?: number;
  fileSize?: number;
}

export interface IKeyFeature {
  id: string;
  title: string;
  description?: string;
  icon?: string;
  order: number;
  enabled: boolean;
}

export interface IProductSpecification {
  id: string;
  name: string;
  value: string;
  unit?: string;
  order: number;
  visible: boolean;
}

export interface IShowcaseBanner {
  enabled: boolean;
  image: string;
  alt?: string;
  subtitle?: string;
  heading?: string;
  description?: string;
  showText?: boolean;
  textPosition?: 'left' | 'center' | 'right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
  mobileTextPosition?: 'below' | 'overlay-center' | 'overlay-bottom';
  textAlign?: 'left' | 'center' | 'right';
  textColor?: string;
  overlayEnabled?: boolean;
  overlayOpacity?: number;
  ctaEnabled?: boolean;
  ctaLabel?: string;
  ctaUrl?: string;
}

export interface IShowcaseFeaturePoint {
  id: string;
  text: string;
  icon?: string;
}

export interface IShowcaseColumn {
  enabled: boolean;
  image: string;
  alt?: string;
  subtitle?: string;
  heading?: string;
  description?: string;
  featurePoints?: IShowcaseFeaturePoint[];
  textPlacement?: 'below' | 'overlay';
  textAlign?: 'left' | 'center' | 'right';
}

export interface IProductShowcase {
  image05?: IShowcaseBanner;
  image06?: IShowcaseColumn;
  image07?: IShowcaseColumn;
  image08?: IShowcaseBanner;
}

export interface IProductSeo {
  title?: string;
  metaDescription?: string;
  slug?: string;
  focusKeyword?: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
}

export interface IRelatedProductsConfig {
  enabled?: boolean;
  autoRecommend?: boolean;
  productIds?: string[];
}

export interface IProductDetailNotes {
  flush?: string;
  finish?: string;
  fit?: string;
}

export interface IProduct extends Document {
  name: string;
  modelCode?: string;
  sku?: string;
  brand?: string;
  slug?: string;
  description: string;
  descriptionDetail: string;
  descriptionImage: string;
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
  offers: { icon: string; label: string }[];
  keyFeatures?: IKeyFeature[];
  specifications?: IProductSpecification[];
  detailNotes?: IProductDetailNotes;
  showcase?: IProductShowcase;
  seo?: IProductSeo;
  relatedConfig?: IRelatedProductsConfig;
  createdAt: Date;
}

const GalleryImageSchema = new Schema<IGalleryImage>(
  {
    slot: { type: Number, required: true, min: 1, max: 4 },
    url: { type: String, default: '' },
    alt: { type: String, default: '' },
    width: { type: Number },
    height: { type: Number },
    fileSize: { type: Number },
  },
  { _id: false }
);

const KeyFeatureSchema = new Schema<IKeyFeature>(
  {
    id: { type: String, required: true },
    title: { type: String, default: '' },
    description: { type: String, default: '' },
    icon: { type: String, default: 'Check' },
    order: { type: Number, default: 0 },
    enabled: { type: Boolean, default: true },
  },
  { _id: false }
);

const SpecificationSchema = new Schema<IProductSpecification>(
  {
    id: { type: String, required: true },
    name: { type: String, default: '' },
    value: { type: String, default: '' },
    unit: { type: String, default: '' },
    order: { type: Number, default: 0 },
    visible: { type: Boolean, default: true },
  },
  { _id: false }
);

const ShowcaseBannerSchema = new Schema<IShowcaseBanner>(
  {
    enabled: { type: Boolean, default: false },
    image: { type: String, default: '' },
    alt: { type: String, default: '' },
    subtitle: { type: String, default: '' },
    heading: { type: String, default: '' },
    description: { type: String, default: '' },
    showText: { type: Boolean, default: true },
    textPosition: { type: String, default: 'left' },
    mobileTextPosition: { type: String, default: 'overlay-bottom' },
    textAlign: { type: String, default: 'left' },
    textColor: { type: String, default: '#ffffff' },
    overlayEnabled: { type: Boolean, default: true },
    overlayOpacity: { type: Number, default: 55 },
    ctaEnabled: { type: Boolean, default: false },
    ctaLabel: { type: String, default: '' },
    ctaUrl: { type: String, default: '' },
  },
  { _id: false }
);

const ShowcaseFeaturePointSchema = new Schema<IShowcaseFeaturePoint>(
  {
    id: { type: String, required: true },
    text: { type: String, default: '' },
    icon: { type: String, default: 'Check' },
  },
  { _id: false }
);

const ShowcaseColumnSchema = new Schema<IShowcaseColumn>(
  {
    enabled: { type: Boolean, default: false },
    image: { type: String, default: '' },
    alt: { type: String, default: '' },
    subtitle: { type: String, default: '' },
    heading: { type: String, default: '' },
    description: { type: String, default: '' },
    featurePoints: { type: [ShowcaseFeaturePointSchema], default: [] },
    textPlacement: { type: String, default: 'below' },
    textAlign: { type: String, default: 'left' },
  },
  { _id: false }
);

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true },
    modelCode: { type: String, default: '' },
    sku: { type: String, default: '' },
    brand: { type: String, default: 'VISTORA' },
    slug: { type: String, default: '' },
    description: { type: String, default: '' },
    descriptionDetail: { type: String, default: '' },
    descriptionImage: { type: String, default: '' },
    price: { type: Number, required: true },
    originalPrice: { type: Number },
    images: [{ type: String }],
    galleryImages: { type: [GalleryImageSchema], default: undefined },
    category: { type: String, required: true },
    subcategory: { type: String, default: '' },
    colors: { type: [String], default: [] },
    finishes: { type: [String], default: [] },
    badge: { type: String },
    featured: { type: Boolean, default: false },
    newArrival: { type: Boolean, default: false },
    featuredInNewArrivals: { type: Boolean, default: false },
    inStock: { type: Boolean, default: true },
    visibility: { type: String, enum: ['public', 'hidden'], default: 'public' },
    publishStatus: { type: String, enum: ['published', 'draft'], default: 'published' },
    offers: [{ icon: { type: String }, label: { type: String } }],
    keyFeatures: { type: [KeyFeatureSchema], default: [] },
    specifications: { type: [SpecificationSchema], default: [] },
    detailNotes: {
      flush: { type: String, default: '' },
      finish: { type: String, default: '' },
      fit: { type: String, default: '' },
    },
    showcase: {
      image05: { type: ShowcaseBannerSchema, default: undefined },
      image06: { type: ShowcaseColumnSchema, default: undefined },
      image07: { type: ShowcaseColumnSchema, default: undefined },
      image08: { type: ShowcaseBannerSchema, default: undefined },
    },
    seo: {
      title: { type: String, default: '' },
      metaDescription: { type: String, default: '' },
      slug: { type: String, default: '' },
      focusKeyword: { type: String, default: '' },
      canonicalUrl: { type: String, default: '' },
      ogTitle: { type: String, default: '' },
      ogDescription: { type: String, default: '' },
      ogImage: { type: String, default: '' },
    },
    relatedConfig: {
      enabled: { type: Boolean, default: true },
      autoRecommend: { type: Boolean, default: true },
      productIds: { type: [String], default: [] },
    },
  },
  { timestamps: true }
);

export const Product =
  mongoose.models.Product ?? mongoose.model<IProduct>('Product', ProductSchema);
