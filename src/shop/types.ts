// The shop's products, the same shape whether they come from Shopify or from the preview catalog.

/** A drawing that stands in for a product photo. */
export type ArtKind = 'keychain' | 'book';

export interface Money { amount: number; currency: string }
export interface Img { url: string; alt: string; w: number; h: number }
export interface OptionValue { name: string; swatch: string | null }
export interface ProductOption { name: string; values: OptionValue[] }
export interface Detail { label: string; value: string }

export interface Variant {
  /** Shopify's variant id (gid://shopify/ProductVariant/...), or sample:... in the preview. */
  id: string;
  title: string;
  available: boolean;
  price: Money;
  compareAt: Money | null;
  /** Option name to value, such as { Frame: 'Gold' }. */
  options: Record<string, string>;
  image: Img | null;
}

export interface ShopProduct {
  handle: string;
  name: string;
  /** One short line under the name. */
  line: string;
  about: string[];
  details: Detail[];
  images: Img[];
  /** Only the choices a buyer makes. A product with one version has none. */
  options: ProductOption[];
  variants: Variant[];
  /** The drawing shown when the product has no photos yet. */
  art: ArtKind | null;
  /** True for the preview catalog: sample drawings, prices and colours. */
  sample: boolean;
}
