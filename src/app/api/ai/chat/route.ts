import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const { message, history = [] } = await req.json();
    if (!message) return NextResponse.json({ error: 'No message' }, { status: 400 });

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const { data: settingsRow } = await supabase.from('website_settings').select('brand_name, ai_enabled, free_shipping_threshold, default_shipping_amount, cod_enabled').eq('id', 1).single();
    const settings = settingsRow as any;

    if (settings && settings.ai_enabled === false) {
      return NextResponse.json({ response: 'AI assistant is currently disabled. Please contact our support team.' });
    }

    // Fetch KB
    const { data: kb } = await supabase.from('ai_knowledge_base').select('*').eq('is_active', true).order('priority', { ascending: false });
    const { data: products } = await supabase.from('products').select('id, name, slug, price, short_description, colors, sizes, avg_rating').eq('is_active', true).limit(50);

    const queryLower = message.toLowerCase();

    // Intent matching
    let response = '';
    let matchedId: string | null = null;

    // 1. Try KB match (keyword-based scoring)
    let bestMatch: any = null;
    let bestScore = 0;
    for (const entry of (kb as any[]) || []) {
      let score = 0;
      const keywords: string[] = entry.keywords || [];
      for (const k of keywords) if (queryLower.includes(k.toLowerCase())) score += 2;
      if (entry.intent && queryLower.includes(entry.intent)) score += 3;
      if (entry.question && queryLower.includes(entry.question.toLowerCase().slice(0, 20))) score += 5;
      if (score > bestScore) { bestScore = score; bestMatch = entry; }
    }

    if (bestScore >= 2 && bestMatch) {
      response = bestMatch.answer;
      matchedId = bestMatch.id;
    }

    // 2. Order tracking
    if (!response && (queryLower.includes('track') || queryLower.includes('order status') || queryLower.includes('where is my'))) {
      if (user) {
        const { data: orders } = await supabase.from('orders').select('order_number, status, total, created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(3);
        if (orders && orders.length > 0) {
          response = `Here are your recent orders:\n${orders.map((o: any) => `• ${o.order_number} — ${o.status} — ₹${o.total}`).join('\n')}\n\nClick on any order from your account dashboard for full tracking details.`;
        } else {
          response = `You don't have any orders yet. Visit our shop to find something you love.`;
        }
      } else {
        response = `To track your order, please sign in to your account. If you just placed an order, you'll receive a tracking link via email and SMS once it ships.`;
      }
    }

    // 3. Product recommendation
    if (!response && (queryLower.includes('recommend') || queryLower.includes('suggest') || queryLower.includes('best') || queryLower.includes('popular'))) {
      const featured = (products || []).slice(0, 3);
      if (featured.length > 0) {
        response = `Here are some of our most popular pieces:\n${featured.map((p: any) => `• ${p.name} — ₹${p.price}${p.short_description ? ` — ${p.short_description}` : ''}`).join('\n')}\n\nBrowse our full collection for more.`;
      } else {
        response = `Our collection is being updated. Check back soon.`;
      }
    }

    // 4. Product search
    if (!response && (queryLower.includes('find') || queryLower.includes('looking for') || queryLower.includes('search') || queryLower.includes('show me'))) {
      const keywords = queryLower.split(/\s+/).filter((w: string) => w.length > 3);
      const matched = (products || []).filter((p: any) => keywords.some((k: string) => p.name.toLowerCase().includes(k)));
      if (matched.length > 0) {
        response = `I found these for you:\n${matched.slice(0, 5).map((p: any) => `• ${p.name} — ₹${p.price}`).join('\n')}\n\nUse our search bar at the top for more options.`;
      }
    }

    // 5. Sizing
    if (!response && (queryLower.includes('size') || queryLower.includes('fit') || queryLower.includes('measurement'))) {
      response = `Sizing guidance:\n\n• XS: Chest 36" | Length 26"\n• S: Chest 38" | Length 27"\n• M: Chest 40" | Length 28"\n• L: Chest 42" | Length 29"\n• XL: Chest 44" | Length 30"\n• XXL: Chest 46" | Length 31"\n\nFor jackets, we recommend your usual size for a tailored fit, or one size up for a relaxed fit. Each product page has a detailed size chart.`;
    }

    // 6. Shipping/payment defaults
    if (!response && (queryLower.includes('cod') || queryLower.includes('cash on delivery'))) {
      response = settings?.cod_enabled ? `Yes, Cash on Delivery is available! You can select COD at checkout.` : `Sorry, COD is currently unavailable. We accept UPI, cards, and net banking via Razorpay.`;
    }
    if (!response && (queryLower.includes('shipping') || queryLower.includes('delivery time'))) {
      response = `Standard delivery takes 3-7 business days across India. Free shipping on orders above ₹${settings?.free_shipping_threshold || 999}. Express delivery available at checkout for select pin codes.`;
    }

    // 7. Fallback
    if (!response) {
      response = `I can help with:\n• Product recommendations and finding items\n• Sizing and fit guidance\n• Shipping and delivery info\n• Returns and refunds\n• Tracking your order\n• Payment methods\n\nTry asking something like "What is your return policy?" or "Recommend a jacket" — or contact our team directly via WhatsApp for personalized help.`;
    }

    // Log
    await supabase.from('ai_chat_logs').insert({
      user_id: user?.id || null,
      session_id: req.headers.get('x-session-id') || null,
      user_message: message,
      ai_response: response,
      matched_kb_id: matchedId,
    });

    return NextResponse.json({ response });
  } catch (err: any) {
    console.error('AI chat error:', err);
    return NextResponse.json({ response: 'I am having trouble right now. Please try again or contact support.' });
  }
}