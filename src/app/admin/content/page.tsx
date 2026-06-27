'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { createClient } from '@/lib/supabase/client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import toast from 'react-hot-toast';

export default function AdminContent() {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    createClient().from('website_settings').select('*').eq('id', 1).single().then(({ data }) => { setSettings(data || {}); setLoading(false); });
  }, []);

  const save = async () => {
    setSaving(true);
    const { error } = await createClient().from('website_settings').update(settings).eq('id', 1);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success('Content saved');
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin" /></div>;

  const update = (k: string, v: any) => setSettings({ ...settings, [k]: v });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="font-display text-4xl mb-2">Content Editor</h1><p className="text-muted-foreground">Edit homepage sections, about, contact, and policy pages</p></div>
        <Button onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save All'}</Button>
      </div>

      <Tabs defaultValue="about" className="bg-background border">
        <TabsList className="w-full justify-start border-b rounded-none p-0 bg-transparent overflow-x-auto">
          <TabsTrigger value="about" className="rounded-none border-b-2 data-[state=active]:border-primary">About Page</TabsTrigger>
          <TabsTrigger value="contact" className="rounded-none border-b-2 data-[state=active]:border-primary">Contact Page</TabsTrigger>
          <TabsTrigger value="brand-story" className="rounded-none border-b-2 data-[state=active]:border-primary">Brand Story</TabsTrigger>
          <TabsTrigger value="newsletter" className="rounded-none border-b-2 data-[state=active]:border-primary">Newsletter</TabsTrigger>
          <TabsTrigger value="shipping" className="rounded-none border-b-2 data-[state=active]:border-primary">Shipping</TabsTrigger>
          <TabsTrigger value="return" className="rounded-none border-b-2 data-[state=active]:border-primary">Returns</TabsTrigger>
          <TabsTrigger value="refund" className="rounded-none border-b-2 data-[state=active]:border-primary">Refunds</TabsTrigger>
          <TabsTrigger value="terms" className="rounded-none border-b-2 data-[state=active]:border-primary">Terms</TabsTrigger>
          <TabsTrigger value="privacy" className="rounded-none border-b-2 data-[state=active]:border-primary">Privacy</TabsTrigger>
        </TabsList>

        <TabsContent value="about" className="p-8 space-y-4">
          <p className="text-xs text-muted-foreground">Edit About page content. Stored as JSON.</p>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-xs uppercase tracking-widest mb-1 block">Title</label><input className="input-boxed" value={settings.about_page?.title || ''} onChange={e => update('about_page', { ...settings.about_page, title: e.target.value })} /></div>
            <div><label className="text-xs uppercase tracking-widest mb-1 block">Subtitle</label><input className="input-boxed" value={settings.about_page?.subtitle || ''} onChange={e => update('about_page', { ...settings.about_page, subtitle: e.target.value })} /></div>
          </div>
          <div><label className="text-xs uppercase tracking-widest mb-1 block">Hero Image URL</label><input className="input-boxed" value={settings.about_page?.image || ''} onChange={e => update('about_page', { ...settings.about_page, image: e.target.value })} /></div>
          <div><label className="text-xs uppercase tracking-widest mb-1 block">Description</label><Textarea rows={3} value={settings.about_page?.description || ''} onChange={e => update('about_page', { ...settings.about_page, description: e.target.value })} /></div>
          <div><label className="text-xs uppercase tracking-widest mb-1 block">Sections (JSON: array of {`{heading, content}`})</label><Textarea rows={8} value={JSON.stringify(settings.about_page?.sections || [], null, 2)} onChange={e => { try { update('about_page', { ...settings.about_page, sections: JSON.parse(e.target.value) }); } catch {} }} /></div>
        </TabsContent>

        <TabsContent value="contact" className="p-8 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-xs uppercase tracking-widest mb-1 block">Title</label><input className="input-boxed" value={settings.contact_page?.title || ''} onChange={e => update('contact_page', { ...settings.contact_page, title: e.target.value })} /></div>
            <div><label className="text-xs uppercase tracking-widest mb-1 block">Subtitle</label><input className="input-boxed" value={settings.contact_page?.subtitle || ''} onChange={e => update('contact_page', { ...settings.contact_page, subtitle: e.target.value })} /></div>
          </div>
          <div><label className="text-xs uppercase tracking-widest mb-1 block">Description</label><Textarea rows={3} value={settings.contact_page?.description || ''} onChange={e => update('contact_page', { ...settings.contact_page, description: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-xs uppercase tracking-widest mb-1 block">Email</label><input className="input-boxed" value={settings.contact_page?.email || ''} onChange={e => update('contact_page', { ...settings.contact_page, email: e.target.value })} /></div>
            <div><label className="text-xs uppercase tracking-widest mb-1 block">Phone</label><input className="input-boxed" value={settings.contact_page?.phone || ''} onChange={e => update('contact_page', { ...settings.contact_page, phone: e.target.value })} /></div>
          </div>
          <div><label className="text-xs uppercase tracking-widest mb-1 block">Address</label><Textarea rows={2} value={settings.contact_page?.address || ''} onChange={e => update('contact_page', { ...settings.contact_page, address: e.target.value })} /></div>
          <div><label className="text-xs uppercase tracking-widest mb-1 block">Working Hours</label><input className="input-boxed" value={settings.contact_page?.working_hours || ''} onChange={e => update('contact_page', { ...settings.contact_page, working_hours: e.target.value })} /></div>
          <div><label className="text-xs uppercase tracking-widest mb-1 block">Map Embed URL</label><input className="input-boxed" value={settings.contact_page?.map_embed || ''} onChange={e => update('contact_page', { ...settings.contact_page, map_embed: e.target.value })} /></div>
        </TabsContent>

        <TabsContent value="brand-story" className="p-8 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-xs uppercase tracking-widest mb-1 block">Title</label><input className="input-boxed" value={settings.home_brand_story?.title || ''} onChange={e => update('home_brand_story', { ...settings.home_brand_story, title: e.target.value })} /></div>
            <div><label className="text-xs uppercase tracking-widest mb-1 block">Subtitle</label><input className="input-boxed" value={settings.home_brand_story?.subtitle || ''} onChange={e => update('home_brand_story', { ...settings.home_brand_story, subtitle: e.target.value })} /></div>
          </div>
          <div><label className="text-xs uppercase tracking-widest mb-1 block">Description</label><Textarea rows={4} value={settings.home_brand_story?.description || ''} onChange={e => update('home_brand_story', { ...settings.home_brand_story, description: e.target.value })} /></div>
          <div><label className="text-xs uppercase tracking-widest mb-1 block">Image URL</label><input className="input-boxed" value={settings.home_brand_story?.image || ''} onChange={e => update('home_brand_story', { ...settings.home_brand_story, image: e.target.value })} /></div>
        </TabsContent>

        <TabsContent value="newsletter" className="p-8 space-y-4">
          <div><label className="text-xs uppercase tracking-widest mb-1 block">Title</label><input className="input-boxed" value={settings.home_newsletter?.title || ''} onChange={e => update('home_newsletter', { ...settings.home_newsletter, title: e.target.value })} /></div>
          <div><label className="text-xs uppercase tracking-widest mb-1 block">Subtitle</label><input className="input-boxed" value={settings.home_newsletter?.subtitle || ''} onChange={e => update('home_newsletter', { ...settings.home_newsletter, subtitle: e.target.value })} /></div>
          <div><label className="text-xs uppercase tracking-widest mb-1 block">Description</label><Textarea rows={2} value={settings.home_newsletter?.description || ''} onChange={e => update('home_newsletter', { ...settings.home_newsletter, description: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-xs uppercase tracking-widest mb-1 block">Button Text</label><input className="input-boxed" value={settings.home_newsletter?.button_text || ''} onChange={e => update('home_newsletter', { ...settings.home_newsletter, button_text: e.target.value })} /></div>
            <div><label className="text-xs uppercase tracking-widest mb-1 block">Discount Offer</label><input className="input-boxed" value={settings.home_newsletter?.discount_offer || ''} onChange={e => update('home_newsletter', { ...settings.home_newsletter, discount_offer: e.target.value })} /></div>
          </div>
        </TabsContent>

        <TabsContent value="shipping" className="p-8"><label className="text-xs uppercase tracking-widest mb-1 block">Shipping Policy (HTML allowed)</label><Textarea rows={20} value={settings.shipping_policy || ''} onChange={e => update('shipping_policy', e.target.value)} /></TabsContent>
        <TabsContent value="return" className="p-8"><label className="text-xs uppercase tracking-widest mb-1 block">Return Policy</label><Textarea rows={20} value={settings.return_policy || ''} onChange={e => update('return_policy', e.target.value)} /></TabsContent>
        <TabsContent value="refund" className="p-8"><label className="text-xs uppercase tracking-widest mb-1 block">Refund Policy</label><Textarea rows={20} value={settings.refund_policy || ''} onChange={e => update('refund_policy', e.target.value)} /></TabsContent>
        <TabsContent value="terms" className="p-8"><label className="text-xs uppercase tracking-widest mb-1 block">Terms & Conditions</label><Textarea rows={20} value={settings.terms_conditions || ''} onChange={e => update('terms_conditions', e.target.value)} /></TabsContent>
        <TabsContent value="privacy" className="p-8"><label className="text-xs uppercase tracking-widest mb-1 block">Privacy Policy</label><Textarea rows={20} value={settings.privacy_policy || ''} onChange={e => update('privacy_policy', e.target.value)} /></TabsContent>
      </Tabs>
    </div>
  );
}