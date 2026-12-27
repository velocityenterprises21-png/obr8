import Image from 'next/image';
import Link from 'next/link';
import { formatMoney } from '@/lib/format';
import type { ProductSummary } from '@/lib/types';

export function ProductCard({ product, sizes, priority }: { product: ProductSummary; sizes: string; priority?: boolean }) {
  return (
    <Link href={`/products/${product.handle}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-surface">
        {product.image && (
          <Image
            src={product.image.url}
            alt={product.image.altText ?? product.title}
            fill
            sizes={sizes}
            priority={priority}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        )}
      </div>
      <h3 className="mt-4 text-sm font-semibold uppercase">{product.title}</h3>
      <p className="mt-1 text-sm tabular-nums">
        {product.hasPriceRange && 'From '}{formatMoney(product.price)}
      </p>
    </Link>
  );
}
