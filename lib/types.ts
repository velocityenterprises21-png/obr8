export type Money = { amount: string; currencyCode: string };

export type Image = { url: string; altText: string | null; width: number; height: number };

export type OptionValue = { name: string; swatch: string | null };

export type ProductOption = { name: string; values: OptionValue[] };

export type Variant = {
  id: string;
  title: string;
  availableForSale: boolean;
  /** null when the token cannot read inventory or the item is not tracked */
  quantity: number | null;
  price: Money;
  compareAtPrice: Money | null;
  options: Record<string, string>;
  image: Image | null;
};

export type ProductSummary = {
  id: string;
  handle: string;
  title: string;
  createdAt: string;
  availableForSale: boolean;
  price: Money;
  hasPriceRange: boolean;
  image: Image | null;
  fit: string | null;
  options: ProductOption[];
  variants: Pick<Variant, 'availableForSale' | 'options'>[];
};

export type FitIndicator = 'Runs small' | 'True to size' | 'Runs large';

export type Review = {
  id: string;
  author: string;
  rating: number;
  body: string;
  date: string | null;
  size: string | null;
  photo: Image | null;
};

export type SizeChart = { unit: 'cm' | 'in' | null; columns: string[]; rows: string[][] };

export type Product = Omit<ProductSummary, 'variants'> & {
  description: string;
  descriptionHtml: string;
  productType: string;
  images: Image[];
  variants: Variant[];
  fitIndicator: FitIndicator | null;
  details: string | null;
  care: string | null;
  sizeChart: SizeChart | null;
  reviews: Review[];
};

export type Collection = {
  handle: string;
  title: string;
  description: string;
  products: ProductSummary[];
};

export type CartLine = {
  id: string;
  quantity: number;
  variantId: string;
  title: string;
  handle: string;
  options: string[];
  maxQuantity: number | null;
  image: Image | null;
  total: Money;
};

export type Cart = {
  id: string;
  checkoutUrl: string | null;
  totalQuantity: number;
  subtotal: Money;
  lines: CartLine[];
};

export type NavLink = { title: string; href: string };
