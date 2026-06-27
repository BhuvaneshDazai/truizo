import { getSettings } from '@/lib/actions';

export const metadata = { title: 'Shipping Policy' };

export default async function ShippingPage() {
  const settings = await getSettings();
  return (
    <div className="container mx-auto px-4 md:px-8 lg:px-16 py-16 max-w-3xl">
      <h1 className="font-display text-5xl md:text-6xl mb-12">Shipping Policy</h1>
      <div className="prose prose-lg max-w-none" dangerouslySetInnerHTML={{ __html: settings?.shipping_policy || '<p>Coming soon.</p>' }} />
    </div>
  );
}