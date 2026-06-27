import { getSettings } from '@/lib/actions';

export const metadata = { title: 'Privacy Policy' };

export default async function PrivacyPage() {
  const settings = await getSettings();
  return (
    <div className="container mx-auto px-4 md:px-8 lg:px-16 py-16 max-w-3xl">
      <h1 className="font-display text-5xl md:text-6xl mb-12">Privacy Policy</h1>
      <div className="prose prose-lg max-w-none" dangerouslySetInnerHTML={{ __html: settings?.privacy_policy || '<p>Coming soon.</p>' }} />
    </div>
  );
}