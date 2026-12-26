/**
 * The shop's connection to Shopify.
 *
 * Shopify keeps the products, prices, stock and orders. This site shows them, and the buyer pays on
 * Shopify's own checkout page, through Shopify Payments.
 *
 * While `domain` or `token` is empty, the shop is a preview: it shows the drawings and sample prices
 * from src/shop/catalog.ts, and checkout stays closed.
 *
 * To connect it, in the Shopify admin:
 *   1. Sales channels > add "Headless" (free) > Create storefront.
 *   2. Storefront API > copy the PUBLIC access token into `token` below.
 *      Never paste the private token here: this file is public, like everything on the site.
 *   3. Settings > Domains > copy the address that ends in .myshopify.com into `domain`.
 *   4. Give each product the handle the site expects (Products > the product > Search engine
 *      listing > URL handle): `keychain` and `archive-book`, and make sure the product is
 *      available on the Headless channel.
 * Then push, and the shop goes live with her real photos, prices and stock.
 */
export const SHOPIFY = {
  /** For example 'maison-portrait.myshopify.com', without https:// */
  domain: '',
  /** The public Storefront API access token from the Headless channel. */
  token: '',
  /** Storefront API version. Shopify supports each one for at least a year; 2026-10 runs to October 2027. */
  version: '2026-10',
  /** Prices are shown, and delivery is worked out, for this country. */
  country: 'AE',
};

export const shopConnected = () => SHOPIFY.domain.trim() !== '' && SHOPIFY.token.trim() !== '';

/**
 * Coming soon, at the owner's request: the shop shows its products with no prices, says "Coming soon",
 * and nothing can go in the bag (the bag button is hidden). Set to true when she is ready to sell.
 */
export const SHOP_OPEN = false;
