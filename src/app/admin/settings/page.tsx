'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function AdminSettings() {
  const router = useRouter();
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    createClient().from('website_settings').select('*').eq('id', 1).single().then(({ data }) => {
      setSettings(data || {});
      setLoading(false);
    });
  }, []);

  const save = async () => {
    setSaving(true);
    const { error } = await createClient().from('website_settings').update(settings).eq('id', 1);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success('Settings saved');
    router.refresh();
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin" /></div>;

  const update = (key: string, value: any) => setSettings({ ...settings, [key]: value });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="font-display text-4xl mb-2">Website Settings</h1><p className="text-muted-foreground">Control everything that appears on your store</p></div>
        <Button onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</Button>
      </div>

      <Tabs defaultValue="branding" className="bg-background border">
        <TabsList className="w-full justify-start border-b rounded-none p-0 bg-transparent overflow-x-auto">
          <TabsTrigger value="branding" className="rounded-none border-b-2 data-[state=active]:border-primary">Branding</TabsTrigger>
          <TabsTrigger value="contact" className="rounded-none border-b-2 data-[state=active]:border-primary">Contact</TabsTrigger>
          <TabsTrigger value="social" className="rounded-none border-b-2 data-[state=active]:border-primary">Social</TabsTrigger>
          <TabsTrigger value="shipping" className="rounded-none border-b-2 data-[state=active]:border-primary">Shipping</TabsTrigger>
          <TabsTrigger value="ai" className="rounded-none border-b-2 data-[state=active]:border-primary">AI</TabsTrigger>
          <TabsTrigger value="seo" className="rounded-none border-b-2 data-[state=active]:border-primary">SEO</TabsTrigger>
        </TabsList>

        {/* ============== BRANDING ============== */}
        <TabsContent value="branding" className="p-8 space-y-6">
          <div>
            <h2 className="font-display text-xl mb-1">Brand Identity</h2>
            <p className="text-sm text-muted-foreground">The name, logo and visual identity shown across the entire storefront.</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs uppercase tracking-widest mb-1 block">Website Name *</label>
              <Input value={settings.brand_name || ''} onChange={e => update('brand_name', e.target.value)} placeholder="Your Brand" />
              <p className="text-[10px] text-muted-foreground mt-1">Used in header, footer, AI assistant, SEO title template, emails.</p>
            </div>
            <div>
              <label className="text-xs uppercase tracking-widest mb-1 block">Tagline</label>
              <Input value={settings.brand_tagline || ''} onChange={e => update('brand_tagline', e.target.value)} placeholder="Crafted for the Few" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs uppercase tracking-widest mb-1 block">Header Logo URL</label>
              <Input value={settings.brand_logo || ''} onChange={e => update('brand_logo', e.target.value)} placeholder="https://.../logo.svg" />
              <p className="text-[10px] text-muted-foreground mt-1">If empty, header shows the brand name as text.</p>
              {settings.brand_logo && <img src={settings.brand_logo} alt="Logo preview" className="mt-2 h-12 object-contain border bg-secondary p-2" />}
            </div>
            <div>
              <label className="text-xs uppercase tracking-widest mb-1 block">Footer Logo URL</label>
              <Input value={settings.brand_footer_logo || ''} onChange={e => update('brand_footer_logo', e.target.value)} placeholder="https://.../footer-logo.svg" />
              <p className="text-[10px] text-muted-foreground mt-1">Optional — falls back to brand name in footer if empty.</p>
              {settings.brand_footer_logo && <img src={settings.brand_footer_logo} alt="Footer logo preview" className="mt-2 h-12 object-contain border bg-secondary p-2" />}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs uppercase tracking-widest mb-1 block">Favicon URL</label>
              <Input value={settings.brand_favicon || ''} onChange={e => update('brand_favicon', e.target.value)} placeholder="https://.../favicon.ico" />
              <p className="text-[10px] text-muted-foreground mt-1">Browser tab icon. Recommended: 32×32 .ico or .png</p>
            </div>
            <div>
              <label className="text-xs uppercase tracking-widest mb-1 block">Theme Color</label>
              <Input type="color" value={settings.theme_color || '#0a0a0a'} onChange={e => update('theme_color', e.target.value)} />
              <p className="text-[10px] text-muted-foreground mt-1">Used for browser chrome on mobile (address bar).</p>
            </div>
          </div>

          <div>
            <label className="text-xs uppercase tracking-widest mb-1 block">Copyright Text (footer)</label>
            <Input value={settings.brand_copyright_text || ''} onChange={e => update('brand_copyright_text', e.target.value)} placeholder="© 2026 Your Brand. All rights reserved." />
            <p className="text-[10px] text-muted-foreground mt-1">Leave blank to auto-generate from brand name + current year.</p>
          </div>

          <div className="border-t pt-6">
            <h2 className="font-display text-xl mb-1">SEO & Metadata</h2>
            <p className="text-sm text-muted-foreground">Default values used in browser tabs, search engines, and social shares.</p>
          </div>

          <div>
            <label className="text-xs uppercase tracking-widest mb-1 block">SEO Title (default browser tab title)</label>
            <Input value={settings.default_seo_title || ''} onChange={e => update('default_seo_title', e.target.value)} placeholder="Your Brand — Premium Fashion" />
          </div>
          <div>
            <label className="text-xs uppercase tracking-widest mb-1 block">SEO Description</label>
            <Textarea rows={3} value={settings.default_seo_description || ''} onChange={e => update('default_seo_description', e.target.value)} placeholder="Default meta description shown in search results." />
          </div>
          <div>
            <label className="text-xs uppercase tracking-widest mb-1 block">SEO Keywords (comma-separated)</label>
            <Input value={(settings.seo_keywords || []).join(', ')} onChange={e => update('seo_keywords', e.target.value.split(',').map((k: string) => k.trim()).filter(Boolean))} placeholder="premium fashion, jackets, hoodies" />
          </div>

          <div className="border-t pt-6">
            <h2 className="font-display text-xl mb-1">Open Graph & Social Sharing</h2>
            <p className="text-sm text-muted-foreground">How links look when shared on Facebook, LinkedIn, WhatsApp, Twitter.</p>
          </div>

          <div>
            <label className="text-xs uppercase tracking-widest mb-1 block">OG Image URL</label>
            <Input value={settings.og_image || ''} onChange={e => update('og_image', e.target.value)} placeholder="https://.../og.jpg" />
            <p className="text-[10px] text-muted-foreground mt-1">Recommended: 1200×630px JPG/PNG. Used for all social shares if set.</p>
            {settings.og_image && <img src={settings.og_image} alt="OG preview" className="mt-2 max-w-xs border bg-secondary" />}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs uppercase tracking-widest mb-1 block">OG Title</label>
              <Input value={settings.og_title || ''} onChange={e => update('og_title', e.target.value)} placeholder="Falls back to SEO title" />
            </div>
            <div>
              <label className="text-xs uppercase tracking-widest mb-1 block">OG Description</label>
              <Input value={settings.og_description || ''} onChange={e => update('og_description', e.target.value)} placeholder="Falls back to SEO description" />
            </div>
          </div>
          <div>
            <label className="text-xs uppercase tracking-widest mb-1 block">Twitter Handle (e.g. @yourbrand)</label>
            <Input value={settings.twitter_handle || ''} onChange={e => update('twitter_handle', e.target.value)} placeholder="@yourbrand" />
          </div>
        </TabsContent>

        {/* ============== CONTACT ============== */}
        <TabsContent value="contact" className="p-8 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-xs uppercase tracking-widest mb-1 block">Business Name</label><Input value={settings.business_name || ''} onChange={e => update('business_name', e.target.value)} /></div>
            <div><label className="text-xs uppercase tracking-widest mb-1 block">Working Hours</label><Input value={settings.working_hours || ''} onChange={e => update('working_hours', e.target.value)} placeholder="Mon-Sat, 10am-8pm" /></div>
            <div><label className="text-xs uppercase tracking-widest mb-1 block">Email (Primary)</label><Input type="email" value={settings.email_primary || ''} onChange={e => update('email_primary', e.target.value)} /></div>
            <div><label className="text-xs uppercase tracking-widest mb-1 block">Email (Support)</label><Input type="email" value={settings.email_support || ''} onChange={e => update('email_support', e.target.value)} /></div>
            <div><label className="text-xs uppercase tracking-widest mb-1 block">Phone</label><Input value={settings.phone_primary || ''} onChange={e => update('phone_primary', e.target.value)} /></div>
            <div><label className="text-xs uppercase tracking-widest mb-1 block">WhatsApp Number</label><Input value={settings.whatsapp_number || ''} onChange={e => update('whatsapp_number', e.target.value)} placeholder="919876543210" /></div>
          </div>
          <div><label className="text-xs uppercase tracking-widest mb-1 block">Business Address</label><Textarea rows={3} value={settings.business_address || ''} onChange={e => update('business_address', e.target.value)} /></div>
        </TabsContent>

        {/* ============== SOCIAL ============== */}
        <TabsContent value="social" className="p-8 space-y-4">
          {['instagram', 'facebook', 'twitter', 'youtube', 'pinterest', 'linkedin'].map(p => (
            <div key={p}><label className="text-xs uppercase tracking-widest mb-1 block capitalize">{p}</label><Input value={settings[`social_${p}`] || ''} onChange={e => update(`social_${p}`, e.target.value)} placeholder={`https://${p}.com/...`} /></div>
          ))}
          <div>
            <label className="text-xs uppercase tracking-widest mb-1 block">Instagram Handle (display only)</label>
            <Input value={settings.brand_instagram_handle || ''} onChange={e => update('brand_instagram_handle', e.target.value)} placeholder="@yourbrand" />
            <p className="text-[10px] text-muted-foreground mt-1">Shown on the homepage Instagram section.</p>
          </div>
        </TabsContent>

        {/* ============== SHIPPING ============== */}
        <TabsContent value="shipping" className="p-8 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-xs uppercase tracking-widest mb-1 block">Free Shipping Threshold (₹)</label><Input type="number" value={settings.free_shipping_threshold || 999} onChange={e => update('free_shipping_threshold', parseFloat(e.target.value))} /></div>
            <div><label className="text-xs uppercase tracking-widest mb-1 block">Default Shipping Amount (₹)</label><Input type="number" value={settings.default_shipping_amount || 99} onChange={e => update('default_shipping_amount', parseFloat(e.target.value))} /></div>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={settings.cod_enabled !== false} onChange={e => update('cod_enabled', e.target.checked)} /> Enable Cash on Delivery</label>
        </TabsContent>

        {/* ============== AI ============== */}
        <TabsContent value="ai" className="p-8 space-y-4">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={settings.ai_enabled !== false} onChange={e => update('ai_enabled', e.target.checked)} /> Enable AI Assistant on store</label>
          <div><label className="text-xs uppercase tracking-widest mb-1 block">Assistant Name</label><Input value={settings.ai_name || ''} onChange={e => update('ai_name', e.target.value)} placeholder="Your Brand Assistant" /></div>
          <div><label className="text-xs uppercase tracking-widest mb-1 block">Welcome Message</label><Textarea rows={3} value={settings.ai_welcome_message || ''} onChange={e => update('ai_welcome_message', e.target.value)} /></div>
          <a href="/admin/ai" className="text-sm text-primary underline">Manage AI Knowledge Base →</a>
        </TabsContent>

        {/* ============== SEO ============== */}
        <TabsContent value="seo" className="p-8 space-y-4">
          <p className="text-sm text-muted-foreground">All SEO & Open Graph defaults are configured under the <strong>Branding</strong> tab.</p>
        </TabsContent>
      </Tabs>
    </div>
  );
}