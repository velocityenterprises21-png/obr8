import type { Cart, Collection, FitIndicator, Image, NavLink, Product, ProductSummary, Review } from './types';

/**
 * Sample catalog, used only while no Shopify credentials are set, so the site
 * can be run and reviewed before the store is connected. Nothing here loads
 * once SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_ACCESS_TOKEN exist.
 */
const CURRENCY = 'USD';
const SWATCHES: Record<string, string> = {
  Black: '#222223', White: '#F0F0EE', Ash: '#B0B0B0', Bone: '#DED8CB', Olive: '#5C5C3E',
};

type Seed = {
  handle: string; art: string; title: string; type: string; price: number; colors: string[]; sizes: string[];
  fit: string; fitIndicator: FitIndicator; created: string; description: string; details: string; care: string;
  /** Stock per color, in the order of `sizes`. */
  stock: number[][];
  reviews?: number;
};

const SIZES = ['S', 'M', 'L', 'XL'];
const COTTON_CARE = 'Machine wash cold, inside out\nWash with similar colors\nHang dry\nDo not iron the print';

const seeds: Seed[] = [
  {
    handle: 'foundation-tee', art: 'tee', title: 'Foundation Tee', type: 'T-Shirts', price: 55,
    colors: ['Black', 'White', 'Ash'], sizes: SIZES, fit: 'Oversized', fitIndicator: 'Runs large', created: '2026-09-02',
    description: 'A heavyweight tee with a dropped shoulder and a tight neck rib.',
    details: 'Heavyweight cotton jersey\nDropped shoulder\nRibbed collar\nScreen-printed logo', care: COTTON_CARE,
    stock: [[12, 3, 0, 24], [18, 22, 9, 0], [0, 0, 0, 0]], reviews: 3,
  },
  {
    handle: 'riser-hoodie', art: 'hood', title: 'Riser Hoodie', type: 'Hoodies', price: 128,
    colors: ['Black', 'Ash', 'Olive'], sizes: SIZES, fit: 'Regular', fitIndicator: 'True to size', created: '2026-11-20',
    description: 'Brushed-back fleece, a structured hood and a deep front pocket.',
    details: 'Brushed-back fleece\nDouble-layer hood\nKangaroo pocket\nRibbed cuffs and hem', care: COTTON_CARE,
    stock: [[8, 14, 2, 6], [15, 1, 11, 20], [30, 30, 30, 0]], reviews: 2,
  },
  {
    handle: 'site-cargo-pant', art: 'pant', title: 'Site Cargo Pant', type: 'Pants', price: 145,
    colors: ['Black', 'Olive'], sizes: SIZES, fit: 'Relaxed', fitIndicator: 'True to size', created: '2026-12-01',
    description: 'A tapered cargo with flat side pockets and an elasticated waist.',
    details: 'Cotton ripstop\nElasticated waist with drawcord\nTwo cargo pockets\nTapered leg', care: 'Machine wash cold\nTumble dry low\nWarm iron if needed',
    stock: [[4, 16, 25, 7], [0, 5, 12, 18]],
  },
  {
    handle: 'column-long-sleeve', art: 'long', title: 'Column Long Sleeve', type: 'Long Sleeve Tops', price: 72,
    colors: ['Bone', 'Black'], sizes: SIZES, fit: 'Regular', fitIndicator: 'Runs small', created: '2026-10-14',
    description: 'A clean long sleeve with a close cuff that layers under everything.',
    details: 'Midweight cotton jersey\nRibbed cuffs\nTaped shoulder seams', care: COTTON_CARE,
    stock: [[20, 18, 6, 11], [9, 21, 17, 3]],
  },
  {
    handle: 'grade-fleece-short', art: 'short', title: 'Grade Fleece Short', type: 'Shorts', price: 68,
    colors: ['Ash', 'Black'], sizes: SIZES, fit: 'Relaxed', fitIndicator: 'True to size', created: '2026-08-11',
    description: 'Loopback fleece shorts cut to sit just above the knee.',
    details: 'Loopback fleece\nElasticated waist with drawcord\nSide pockets', care: COTTON_CARE,
    stock: [[13, 26, 19, 8], [16, 0, 10, 22]],
  },
  {
    handle: 'crown-bucket-hat', art: 'cap', title: 'Crown Bucket Hat', type: 'Headwear', price: 42,
    colors: ['Black', 'Bone'], sizes: ['One size'], fit: 'Regular', fitIndicator: 'True to size', created: '2026-12-10',
    description: 'A six-panel bucket hat with a short, stiff brim.',
    details: 'Cotton twill\nSix-panel crown\nEmbroidered logo', care: 'Spot clean only',
    stock: [[34], [6]],
  },
];

const money = (n: number) => ({ amount: n.toFixed(2), currencyCode: CURRENCY });

const image = (seed: Seed, color: string, view: string): Image => ({
  url: `/demo/${seed.art}-${color.toLowerCase()}-${view}.jpg`,
  altText: `${seed.title}, ${color}, ${view}`,
  width: 1200,
  height: 1500,
});

const REVIEW_TEXT = [
  'Sample review. Photo reviews you add in Shopify replace this text.',
  'Sample review with no photo attached. Reviews with and without photos sit side by side.',
  'Sample review. The size the customer bought is shown under their name.',
];

function build(seed: Seed): Product {
  const variants = seed.colors.flatMap((color, c) =>
    seed.sizes.map((size, s) => ({
      id: `demo:${seed.handle}:${c}:${s}`,
      title: `${color} / ${size}`,
      availableForSale: seed.stock[c][s] > 0,
      quantity: seed.stock[c][s],
      price: money(seed.price),
      compareAtPrice: null,
      options: { Color: color, Size: size },
      image: image(seed, color, 'front'),
    })),
  );
  const reviews: Review[] = REVIEW_TEXT.slice(0, seed.reviews ?? 0).map((body, i) => ({
    id: `${seed.handle}-review-${i}`,
    author: `Sample customer ${i + 1}`,
    rating: i === 2 ? 4 : 5,
    body,
    date: `2026-11-${10 + i}`,
    size: SIZES[i],
    photo: i === 1 ? null : image(seed, seed.colors[i % seed.colors.length], i ? 'detail' : 'back'),
  }));
  return {
    id: `demo:${seed.handle}`,
    handle: seed.handle,
    title: seed.title,
    createdAt: `${seed.created}T00:00:00Z`,
    availableForSale: variants.some((v) => v.availableForSale),
    price: money(seed.price),
    hasPriceRange: false,
    image: image(seed, seed.colors[0], 'front'),
    fit: seed.fit,
    options: [
      { name: 'Color', values: seed.colors.map((name) => ({ name, swatch: SWATCHES[name] })) },
      { name: 'Size', values: seed.sizes.map((name) => ({ name, swatch: null })) },
    ],
    variants,
    description: seed.description,
    descriptionHtml: `<p>${seed.description}</p>`,
    productType: seed.type,
    images: seed.colors.flatMap((c) => ['front', 'back', 'detail'].map((v) => image(seed, c, v))),
    fitIndicator: seed.fitIndicator,
    details: seed.details,
    care: seed.care,
    sizeChart: null,
    reviews,
  };
}

const products = seeds.map(build);

export function getProducts(sort: 'BEST_SELLING' | 'CREATED_AT'): ProductSummary[] {
  return sort === 'BEST_SELLING'
    ? products
    : [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export const getProduct = (handle: string) => products.find((p) => p.handle === handle) ?? null;

const collections: Record<string, { title: string; types: string[] }> = {
  tops: { title: 'Tops', types: ['T-Shirts', 'Hoodies', 'Long Sleeve Tops'] },
  bottoms: { title: 'Bottoms', types: ['Pants', 'Shorts'] },
  headwear: { title: 'Headwear', types: ['Headwear'] },
};

export function getCollection(handle: string): Collection | null {
  const match = Object.hasOwn(collections, handle) ? collections[handle] : null;
  return match && {
    handle, title: match.title, description: '', products: products.filter((p) => match.types.includes(p.productType)),
  };
}

export const collectionHandles = Object.keys(collections).map((handle) => ({ handle, updatedAt: '2026-12-01T00:00:00Z' }));

export const navigation: NavLink[] = [
  { title: 'Shop all', href: '/collections/all' },
  { title: 'Tops', href: '/collections/tops' },
  { title: 'Bottoms', href: '/collections/bottoms' },
  { title: 'Headwear', href: '/collections/headwear' },
];

export const getVariantStatuses = (ids: string[]) =>
  products.flatMap((p) =>
    p.variants.filter((v) => ids.includes(v.id)).map((v) => ({
      id: v.id, availableForSale: v.availableForSale, title: p.title, handle: p.handle, options: Object.values(v.options),
    })),
  );

/* The sample cart is stored in its own id, so it needs no server memory. */
type DemoLines = Record<string, number>;

const encode = (lines: DemoLines) => Buffer.from(JSON.stringify(lines)).toString('base64url');

function decode(cartId: string | null): DemoLines {
  try {
    return cartId ? JSON.parse(Buffer.from(cartId, 'base64url').toString()) : {};
  } catch {
    return {};
  }
}

export function getCart(cartId: string): Cart {
  const lines = Object.entries(decode(cartId)).flatMap(([variantId, quantity]) => {
    const product = products.find((p) => p.variants.some((v) => v.id === variantId));
    const variant = product?.variants.find((v) => v.id === variantId);
    if (!product || !variant) return [];
    return [{
      id: variantId, quantity, variantId, title: product.title, handle: product.handle,
      options: Object.values(variant.options), maxQuantity: variant.quantity, image: variant.image,
      total: money(Number(variant.price.amount) * quantity),
    }];
  });
  return {
    id: cartId,
    checkoutUrl: null,
    totalQuantity: lines.reduce((n, l) => n + l.quantity, 0),
    subtotal: money(lines.reduce((n, l) => n + Number(l.total.amount), 0)),
    lines,
  };
}

export function changeCart(cartId: string | null, variantId: string, quantity: number, mode: 'add' | 'set') {
  const lines = decode(cartId);
  const stock = products.flatMap((p) => p.variants).find((v) => v.id === variantId)?.quantity ?? 0;
  const wanted = mode === 'add' ? (lines[variantId] ?? 0) + quantity : quantity;
  const next = Math.min(wanted, stock);
  if (next > 0) lines[variantId] = next;
  else delete lines[variantId];
  return { cart: getCart(encode(lines)), message: next < wanted ? `Only ${stock} available.` : null };
}
