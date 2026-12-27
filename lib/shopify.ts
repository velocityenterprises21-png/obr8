import 'server-only';
import * as demo from './demo';
import * as q from './queries';
import type {
  Cart, Collection, FitIndicator, Image, Money, NavLink, Product, ProductOption,
  ProductSummary, Review, SizeChart, Variant,
} from './types';

const API_VERSION = '2026-04';
const REVALIDATE_SECONDS = 3600; // safety net; webhooks refresh sooner

export const TAGS = { products: 'products', collections: 'collections' } as const;

const domain = (process.env.SHOPIFY_STORE_DOMAIN ?? '').trim().replace(/\/+$/, '');
const token = (process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN ?? '').trim();

/** With no Shopify credentials at all, the site runs on the sample catalog. */
export const isDemo = !domain && !token;

export class ShopifyError extends Error {
  constructor(message: string, readonly accessDenied = false) {
    super(message);
    this.name = 'ShopifyError';
  }
}

type FetchOptions = {
  variables?: Record<string, unknown>;
  tags?: string[];
  /** Shopper's IP. Only sent with a private token, so Shopify can rate-limit per shopper. */
  buyerIp?: string | null;
};

export async function shopifyFetch<T>(query: string, { variables, tags, buyerIp }: FetchOptions = {}): Promise<T> {
  if (!domain || !token) {
    throw new ShopifyError('Set both SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_ACCESS_TOKEN.');
  }
  const base = /^https?:\/\//.test(domain) ? domain : `https://${domain}`;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token.startsWith('shpat_')) {
    headers['Shopify-Storefront-Private-Token'] = token;
    if (buyerIp) headers['Shopify-Storefront-Buyer-IP'] = buyerIp;
  } else {
    headers['X-Shopify-Storefront-Access-Token'] = token;
  }

  const request = () => fetch(`${base}/api/${API_VERSION}/graphql.json`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(10_000),
    ...(tags ? { next: { revalidate: REVALIDATE_SECONDS, tags } } : { cache: 'no-store' as const }),
  });
  // Catalog reads are retried through short outages. Cart changes never are,
  // because a repeated "add" could put the item in the bag twice.
  const retryDelays = tags ? [400, 1200] : [];
  let res: Response;
  for (;;) {
    const delay = retryDelays.shift();
    try {
      res = await request();
      if (delay === undefined || (res.status < 500 && res.status !== 429)) break;
    } catch (error) {
      if (delay === undefined) throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
  if (!res.ok) throw new ShopifyError(`Shopify responded with HTTP ${res.status}.`);

  const json = (await res.json()) as {
    data?: T;
    errors?: { message: string; extensions?: { code?: string } }[];
  };
  if (json.errors?.length) {
    throw new ShopifyError(
      json.errors.map((e) => e.message).join('; '),
      json.errors.some((e) => e.extensions?.code === 'ACCESS_DENIED'),
    );
  }
  if (!json.data) throw new ShopifyError('Shopify returned no data.');
  return json.data;
}

/**
 * Runs a query that reads stock levels. If the token lacks the inventory
 * permission, runs it again without them so the shop keeps working.
 */
async function withInventory<T>(build: (inventory: boolean) => string, options: FetchOptions): Promise<T> {
  try {
    return await shopifyFetch<T>(build(true), options);
  } catch (error) {
    if (!(error instanceof ShopifyError) || !error.accessDenied) throw error;
    console.warn('[shopify] No access to inventory. Enable unauthenticated_read_product_inventory in the Headless channel.');
    return shopifyFetch<T>(build(false), options);
  }
}

/* ------------------------------------------------------------------ */
/* Raw API shapes and mapping                                           */
/* ------------------------------------------------------------------ */

type Nodes<T> = { nodes: T[] };
type Page<T> = Nodes<T> & { pageInfo: { hasNextPage: boolean; endCursor: string | null } };
type Meta = { value: string } | null;
type RawOptions = { name: string; optionValues: { name: string; swatch: { color: string | null } | null }[] }[];
type Selected = { name: string; value: string }[];

type RawSummary = {
  id: string; handle: string; title: string; createdAt: string; availableForSale: boolean;
  priceRange: { minVariantPrice: Money; maxVariantPrice: Money };
  featuredImage: Image | null; fit: Meta; options: RawOptions;
  variants: Nodes<{ availableForSale: boolean; selectedOptions: Selected }>;
};

type RawReview = {
  id?: string;
  fields?: { key: string; value: string | null; reference: { image?: Image | null } | null }[];
};

type RawProduct = Omit<RawSummary, 'variants'> & {
  description: string; descriptionHtml: string; productType: string; images: Nodes<Image>;
  variants: Nodes<{
    id: string; title: string; availableForSale: boolean; quantityAvailable?: number | null;
    price: Money; compareAtPrice: Money | null; selectedOptions: Selected; image: Image | null;
  }>;
  fitIndicator: Meta; details: Meta; care: Meta; sizeChart: Meta;
  reviews: { references: Nodes<RawReview> | null } | null;
};

type RawCart = {
  id: string; checkoutUrl: string; totalQuantity: number; cost: { subtotalAmount: Money };
  lines: Nodes<{
    id: string; quantity: number; cost: { totalAmount: Money };
    merchandise: {
      id: string; quantityAvailable?: number | null; selectedOptions: Selected; image: Image | null;
      product: { title: string; handle: string; featuredImage: Image | null };
    };
  }>;
};

const toRecord = (options: Selected) => Object.fromEntries(options.map((o) => [o.name, o.value]));

/** Shopify gives single-variant products a dummy "Title: Default Title" option. */
const mapOptions = (options: RawOptions): ProductOption[] =>
  options
    .filter((o) => !(o.optionValues.length === 1 && o.optionValues[0].name === 'Default Title'))
    .map((o) => ({
      name: o.name,
      values: o.optionValues.map((v) => ({ name: v.name, swatch: v.swatch?.color ?? null })),
    }));

const mapSummary = (p: RawSummary): ProductSummary => ({
  id: p.id,
  handle: p.handle,
  title: p.title,
  createdAt: p.createdAt,
  availableForSale: p.availableForSale,
  price: p.priceRange.minVariantPrice,
  hasPriceRange: p.priceRange.minVariantPrice.amount !== p.priceRange.maxVariantPrice.amount,
  image: p.featuredImage,
  fit: p.fit?.value ?? null,
  options: mapOptions(p.options),
  variants: p.variants.nodes.map((v) => ({
    availableForSale: v.availableForSale,
    options: toRecord(v.selectedOptions),
  })),
});

function mapFitIndicator(value: string | undefined): FitIndicator | null {
  const v = value?.toLowerCase() ?? '';
  if (v.includes('small')) return 'Runs small';
  if (v.includes('large')) return 'Runs large';
  if (v.includes('true')) return 'True to size';
  return null;
}

function mapSizeChart(value: string | undefined): SizeChart | null {
  if (!value) return null;
  try {
    const chart = JSON.parse(value);
    if (!Array.isArray(chart.columns) || !Array.isArray(chart.rows) || !chart.rows.every(Array.isArray)) return null;
    return {
      unit: chart.unit === 'cm' || chart.unit === 'in' ? chart.unit : null,
      columns: chart.columns.map(String),
      rows: chart.rows.map((r: unknown[]) => r.map(String)),
    };
  } catch {
    return null;
  }
}

function mapReview(raw: RawReview): Review | null {
  if (!raw.id || !raw.fields) return null;
  const field = (key: string) => raw.fields?.find((f) => f.key === key);
  const value = (key: string) => field(key)?.value || null;
  // A Shopify "rating" field is JSON ({"value":"5.0",...}); an integer field is plain.
  const ratingText = value('rating') ?? '';
  const rating = Number(ratingText.match(/"value"\s*:\s*"?([\d.]+)/)?.[1] ?? ratingText);
  const body = value('body');
  if (!body || !(rating >= 1 && rating <= 5)) return null;
  return {
    id: raw.id,
    author: value('author') ?? 'Verified customer',
    rating,
    body,
    date: value('date'),
    size: value('size'),
    photo: field('photo')?.reference?.image ?? null,
  };
}

function mapProduct(p: RawProduct): Product {
  const variants: Variant[] = p.variants.nodes.map((v) => ({
    id: v.id,
    title: v.title,
    availableForSale: v.availableForSale,
    quantity: v.quantityAvailable ?? null,
    price: v.price,
    compareAtPrice: v.compareAtPrice,
    options: toRecord(v.selectedOptions),
    image: v.image,
  }));
  return {
    ...mapSummary(p),
    description: p.description,
    descriptionHtml: p.descriptionHtml,
    productType: p.productType,
    images: p.images.nodes,
    variants,
    fitIndicator: mapFitIndicator(p.fitIndicator?.value),
    details: p.details?.value ?? null,
    care: p.care?.value ?? null,
    sizeChart: mapSizeChart(p.sizeChart?.value),
    reviews: (p.reviews?.references?.nodes ?? []).map(mapReview).filter((r): r is Review => r !== null),
  };
}

const mapCart = (c: RawCart): Cart => ({
  id: c.id,
  checkoutUrl: c.checkoutUrl,
  totalQuantity: c.totalQuantity,
  subtotal: c.cost.subtotalAmount,
  lines: c.lines.nodes.map((l) => {
    const stock = l.merchandise.quantityAvailable;
    return {
      id: l.id,
      quantity: l.quantity,
      variantId: l.merchandise.id,
      title: l.merchandise.product.title,
      handle: l.merchandise.product.handle,
      options: l.merchandise.selectedOptions.map((o) => o.value).filter((v) => v !== 'Default Title'),
      // Zero or less on a line that is still in the cart means it sells on backorder.
      maxQuantity: stock && stock > 0 ? stock : null,
      image: l.merchandise.image ?? l.merchandise.product.featuredImage,
      total: l.cost.totalAmount,
    };
  }),
});

/* ------------------------------------------------------------------ */
/* Catalog                                                              */
/* ------------------------------------------------------------------ */

const PAGE_SIZE = 100;
const MAX_PAGES = 10;

export async function getProducts({
  limit, sort = 'BEST_SELLING',
}: { limit?: number; sort?: 'BEST_SELLING' | 'CREATED_AT' } = {}): Promise<ProductSummary[]> {
  if (isDemo) return demo.getProducts(sort).slice(0, limit);
  const out: ProductSummary[] = [];
  let after: string | null = null;
  for (let page = 0; page < (limit ? 1 : MAX_PAGES); page++) {
    const data: { products: Page<RawSummary> } = await shopifyFetch(q.PRODUCTS_QUERY, {
      variables: { first: Math.min(limit ?? PAGE_SIZE, PAGE_SIZE), after, sortKey: sort, reverse: sort === 'CREATED_AT' },
      tags: [TAGS.products],
    });
    out.push(...data.products.nodes.map(mapSummary));
    if (!data.products.pageInfo.hasNextPage) break;
    after = data.products.pageInfo.endCursor;
  }
  return out;
}

/** Products come back in best-selling order. The handle "all" is the whole catalog. */
export async function getCollection(handle: string): Promise<Collection | null> {
  if (handle === 'all') {
    return { handle, title: 'Shop all', description: '', products: await getProducts() };
  }
  if (isDemo) return demo.getCollection(handle);
  let collection: Collection | null = null;
  let after: string | null = null;
  for (let page = 0; page < MAX_PAGES; page++) {
    const data: {
      collection: { handle: string; title: string; description: string; products: Page<RawSummary> } | null;
    } = await shopifyFetch(q.COLLECTION_QUERY, {
      variables: { handle, first: PAGE_SIZE, after },
      tags: [TAGS.collections, TAGS.products],
    });
    if (!data.collection) return null;
    const { products, ...rest } = data.collection;
    collection ??= { ...rest, products: [] };
    collection.products.push(...products.nodes.map(mapSummary));
    if (!products.pageInfo.hasNextPage) break;
    after = products.pageInfo.endCursor;
  }
  return collection;
}

export async function getProduct(handle: string): Promise<Product | null> {
  if (isDemo) return demo.getProduct(handle);
  const data = await withInventory<{ product: RawProduct | null }>(q.productQuery, {
    variables: { handle },
    tags: [TAGS.products],
  });
  return data.product ? mapProduct(data.product) : null;
}

export async function getRecommendations(handle: string): Promise<ProductSummary[]> {
  if (isDemo) return demo.getProducts('BEST_SELLING').filter((p) => p.handle !== handle).slice(0, 8);
  const data = await shopifyFetch<{ productRecommendations: RawSummary[] | null }>(q.RECOMMENDATIONS_QUERY, {
    variables: { handle },
    tags: [TAGS.products],
  });
  const related = (data.productRecommendations ?? []).map(mapSummary);
  // New stores have no recommendation data yet, so fall back to best sellers.
  const list = related.length ? related : await getProducts({ limit: 9 });
  return list.filter((p) => p.handle !== handle).slice(0, 8);
}

type HandleNode = { handle: string; updatedAt: string };

export async function getProductHandles(): Promise<HandleNode[]> {
  if (isDemo) return demo.getProducts('CREATED_AT').map((p) => ({ handle: p.handle, updatedAt: p.createdAt }));
  const out: HandleNode[] = [];
  let after: string | null = null;
  for (let page = 0; page < MAX_PAGES; page++) {
    const data: { products: Page<HandleNode> } = await shopifyFetch(q.PRODUCT_HANDLES_QUERY, {
      variables: { after },
      tags: [TAGS.products],
    });
    out.push(...data.products.nodes);
    if (!data.products.pageInfo.hasNextPage) break;
    after = data.products.pageInfo.endCursor;
  }
  return out;
}

export async function getCollectionHandles(): Promise<HandleNode[]> {
  if (isDemo) return demo.collectionHandles;
  const data = await shopifyFetch<{ collections: Nodes<HandleNode> }>(q.COLLECTION_HANDLES_QUERY, {
    tags: [TAGS.collections],
  });
  return data.collections.nodes;
}

const FALLBACK_NAV: NavLink[] = [{ title: 'Shop all', href: '/collections/all' }];

/** Top navigation, from the Shopify menu with the handle "main-menu". */
export async function getNavigation(): Promise<NavLink[]> {
  if (isDemo) return demo.navigation;
  try {
    const data = await shopifyFetch<{ menu: { items: { title: string; url: string | null }[] } | null }>(q.MENU_QUERY, {
      variables: { handle: 'main-menu' },
      tags: [TAGS.collections],
    });
    const links = (data.menu?.items ?? []).flatMap(({ title, url }) => {
      if (!url) return [];
      const path = new URL(url, 'https://shop.invalid').pathname.replace(/^\/pages\/(about|contact|faq)$/, '/$1');
      return /^\/(collections\/[^/]+|products\/[^/]+|about|contact|faq)$/.test(path) ? [{ title, href: path }] : [];
    });
    return links.length ? links.slice(0, 6) : FALLBACK_NAV;
  } catch (error) {
    console.error('[shopify] Could not load the menu:', error);
    return FALLBACK_NAV;
  }
}

/* ------------------------------------------------------------------ */
/* Stock lookups for back-in-stock emails (never cached)                */
/* ------------------------------------------------------------------ */

export type VariantStatus = { id: string; availableForSale: boolean; title: string; handle: string; options: string[] };

export async function getVariantStatuses(ids: string[]): Promise<VariantStatus[]> {
  if (isDemo) return demo.getVariantStatuses(ids);
  type Node = {
    id?: string; availableForSale: boolean; selectedOptions: Selected; product: { title: string; handle: string };
  } | null;
  const out: VariantStatus[] = [];
  for (let i = 0; i < ids.length; i += 100) {
    const data = await shopifyFetch<{ nodes: Node[] }>(q.VARIANT_AVAILABILITY_QUERY, {
      variables: { ids: ids.slice(i, i + 100) },
    });
    for (const node of data.nodes) {
      if (!node?.id) continue;
      out.push({
        id: node.id,
        availableForSale: node.availableForSale,
        title: node.product.title,
        handle: node.product.handle,
        options: node.selectedOptions.map((o) => o.value).filter((v) => v !== 'Default Title'),
      });
    }
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Cart                                                                 */
/* ------------------------------------------------------------------ */

export type CartResult = { cart: Cart | null; message: string | null };
type RawResult = {
  result: { cart: RawCart | null; userErrors: { message: string }[]; warnings: { message: string }[] };
};

async function mutateCart(
  build: (inventory: boolean) => string, variables: Record<string, unknown>, buyerIp: string | null,
): Promise<CartResult> {
  const { result } = await withInventory<RawResult>(build, { variables, buyerIp });
  return {
    cart: result.cart && mapCart(result.cart),
    message: result.userErrors[0]?.message ?? result.warnings[0]?.message ?? null,
  };
}

export async function getCart(cartId: string, buyerIp: string | null): Promise<Cart | null> {
  if (isDemo) return demo.getCart(cartId);
  const data = await withInventory<{ cart: RawCart | null }>(q.cartQuery, { variables: { cartId }, buyerIp });
  return data.cart && mapCart(data.cart);
}

export async function addToCart(
  cartId: string | null, variantId: string, quantity: number, buyerIp: string | null,
): Promise<CartResult> {
  if (isDemo) return demo.changeCart(cartId, variantId, quantity, 'add');
  const lines = [{ merchandiseId: variantId, quantity }];
  if (cartId) {
    const result = await mutateCart(q.cartAdd, { cartId, lines }, buyerIp);
    if (result.cart) return result;
    // The saved cart has expired or was checked out: start a new one.
  }
  return mutateCart(q.cartCreate, { lines }, buyerIp);
}

export async function updateCartLine(
  cartId: string, lineId: string, quantity: number, buyerIp: string | null,
): Promise<CartResult> {
  if (isDemo) return demo.changeCart(cartId, lineId, quantity, 'set');
  return quantity > 0
    ? mutateCart(q.cartUpdate, { cartId, lines: [{ id: lineId, quantity }] }, buyerIp)
    : mutateCart(q.cartRemove, { cartId, lineIds: [lineId] }, buyerIp);
}
