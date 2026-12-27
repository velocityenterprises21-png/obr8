import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CollectionView } from '@/components/CollectionView';
import { getCollection, getCollectionHandles } from '@/lib/shopify';
import { site } from '@/lib/site';

export const revalidate = 3600;

type Props = { params: Promise<{ handle: string }> };

export async function generateStaticParams() {
  return [{ handle: 'all' }, ...(await getCollectionHandles()).slice(0, 50).map(({ handle }) => ({ handle }))];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const collection = await getCollection((await params).handle);
  if (!collection) notFound();
  return {
    title: collection.title,
    description: collection.description || `Shop ${collection.title.toLowerCase()} from ${site.name}.`,
    alternates: { canonical: `/collections/${collection.handle}` },
  };
}

export default async function CollectionPage({ params }: Props) {
  const collection = await getCollection((await params).handle);
  if (!collection) notFound();
  return <CollectionView key={collection.handle} {...collection} />;
}
