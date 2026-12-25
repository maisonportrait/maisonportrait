// Talking to Shopify's Storefront API: read the products, and open a checkout for the bag.
// https://shopify.dev/docs/api/storefront
import { SHOPIFY } from '../config/shop';
import { KNOWN } from './catalog';
import type { Img, Money, ShopProduct } from './types';

async function ask<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const res = await fetch(`https://${SHOPIFY.domain.trim()}/api/${SHOPIFY.version}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': SHOPIFY.token.trim() },
    body: JSON.stringify({ query, variables: { country: SHOPIFY.country, ...variables } }),
  });
  if (!res.ok) throw new Error(`Shopify answered ${res.status}`);
  const json = (await res.json()) as { data?: T; errors?: { message: string }[] };
  if (json.errors?.length) throw new Error(json.errors[0].message);
  if (!json.data) throw new Error('Shopify sent nothing back');
  return json.data;
}

// ---------- products ----------

const PRODUCT = `
  fragment Product on Product {
    handle title description
    images(first: 10) { nodes { url altText width height } }
    options { name optionValues { name swatch { color } } }
    variants(first: 50) {
      nodes {
        id title availableForSale
        image { url altText width height }
        price { amount currencyCode }
        compareAtPrice { amount currencyCode }
        selectedOptions { name value }
      }
    }
  }`;

interface RawMoney { amount: string; currencyCode: string }
interface RawImage { url: string; altText: string | null; width: number | null; height: number | null }
interface RawProduct {
  handle: string;
  title: string;
  description: string;
  images: { nodes: RawImage[] };
  options: { name: string; optionValues: { name: string; swatch: { color: string | null } | null }[] }[];
  variants: {
    nodes: {
      id: string; title: string; availableForSale: boolean; image: RawImage | null;
      price: RawMoney; compareAtPrice: RawMoney | null; selectedOptions: { name: string; value: string }[];
    }[];
  };
}

const money = (m: RawMoney): Money => ({ amount: Number(m.amount), currency: m.currencyCode });
const img = (i: RawImage, fallback: string): Img => ({ url: i.url, alt: i.altText || fallback, w: i.width ?? 1000, h: i.height ?? 1000 });

/** Shopify's product, with the site's own short line and details for the products it knows. */
function toProduct(p: RawProduct): ShopProduct {
  const known = KNOWN.get(p.handle);
  const about = p.description.split(/\n\s*\n|\n/).map((s) => s.trim()).filter(Boolean);
  // A product with one version has a single "Title" option. The buyer has nothing to choose there.
  const options = p.options
    .filter((o) => o.optionValues.length > 1 || (o.name !== 'Title' && o.optionValues[0]?.name !== 'Default Title'))
    .map((o) => ({ name: o.name, values: o.optionValues.map((v) => ({ name: v.name, swatch: v.swatch?.color ?? null })) }));
  return {
    handle: p.handle,
    name: p.title,
    line: known?.line ?? '',
    about: about.length ? about : known?.about ?? [],
    details: known?.details ?? [],
    images: p.images.nodes.map((i) => img(i, p.title)),
    options,
    variants: p.variants.nodes.map((v) => ({
      id: v.id,
      title: v.title,
      available: v.availableForSale,
      price: money(v.price),
      compareAt: v.compareAtPrice && Number(v.compareAtPrice.amount) > Number(v.price.amount) ? money(v.compareAtPrice) : null,
      options: Object.fromEntries(v.selectedOptions.map((o) => [o.name, o.value])),
      image: v.image ? img(v.image, p.title) : null,
    })),
    art: known?.art ?? null,
    sample: false,
  };
}

/** Every product on the Headless channel. The ones the site knows come first, in its order. */
export async function fetchProducts(): Promise<ShopProduct[]> {
  const data = await ask<{ products: { nodes: RawProduct[] } }>(`${PRODUCT}
    query Products($country: CountryCode) @inContext(country: $country) {
      products(first: 24) { nodes { ...Product } }
    }`);
  const order = [...KNOWN.keys()];
  const rank = (h: string) => (order.includes(h) ? order.indexOf(h) : order.length);
  return data.products.nodes.map(toProduct).sort((a, b) => rank(a.handle) - rank(b.handle));
}

// ---------- checkout ----------

const CART_KEY = 'mp-cart';

/**
 * Makes a Shopify cart from the bag and returns the address of Shopify's checkout page. The cart's id
 * is kept, so that when the buyer comes back after paying, the site can see the order went through.
 */
export async function openCheckout(lines: { id: string; qty: number }[]): Promise<string> {
  const data = await ask<{
    cartCreate: { cart: { id: string; checkoutUrl: string } | null; userErrors: { message: string }[] };
  }>(`
    mutation Checkout($lines: [CartLineInput!]!, $country: CountryCode) @inContext(country: $country) {
      cartCreate(input: { lines: $lines, buyerIdentity: { countryCode: $country } }) {
        cart { id checkoutUrl }
        userErrors { message }
      }
    }`, { lines: lines.map((l) => ({ merchandiseId: l.id, quantity: l.qty })) });
  const { cart, userErrors } = data.cartCreate;
  if (userErrors.length || !cart) throw new Error(userErrors[0]?.message ?? 'Checkout could not be opened');
  try { localStorage.setItem(CART_KEY, cart.id); } catch { /* private mode: nothing to remember */ }
  return cart.checkoutUrl;
}

/**
 * True when the last checkout was paid. Shopify stops returning a cart once its order is placed;
 * it also forgets a cart left alone for about ten days, which is a fine time to empty the bag too.
 */
export async function lastCheckoutDone(): Promise<boolean> {
  let id: string | null = null;
  try { id = localStorage.getItem(CART_KEY); } catch { return false; }
  if (!id) return false;
  const data = await ask<{ cart: { id: string } | null }>(`
    query Cart($id: ID!, $country: CountryCode) @inContext(country: $country) { cart(id: $id) { id } }`, { id });
  if (data.cart) return false;
  try { localStorage.removeItem(CART_KEY); } catch { /* nothing to forget */ }
  return true;
}
