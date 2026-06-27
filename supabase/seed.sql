-- =============================================================================
-- SEED DATA — Quick start data so the app is browsable on first run.
-- =============================================================================

-- Categories
INSERT INTO public.categories (id, name, slug, description, image_url, banner_url, display_order, is_active, is_featured) VALUES
('a1111111-1111-1111-1111-111111111111', 'Jackets', 'jackets', 'Premium crafted jackets for every season.', 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800', 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=1600', 1, true, true),
('a2222222-2222-2222-2222-222222222222', 'Hoodies', 'hoodies', 'Luxury hoodies engineered for comfort.', 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800', 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=1600', 2, true, true),
('a3333333-3333-3333-3333-333333333333', 'T-Shirts', 't-shirts', 'Essential tees in premium fabrics.', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800', 'https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=1600', 3, true, false),
('a4444444-4444-4444-4444-444444444444', 'Shirts', 'shirts', 'Refined shirts for the modern wardrobe.', 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800', 'https://images.unsplash.com/photo-1564859228273-274232fdb516?w=1600', 4, true, false),
('a5555555-5555-5555-5555-555555555555', 'Oversized Tees', 'oversized-tees', 'Statement oversized tees.', 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800', 'https://images.unsplash.com/photo-1622445275463-afa2ab738c34?w=1600', 5, true, true),
('a6666666-6666-6666-6666-666666666666', 'Cargo Pants', 'cargo-pants', 'Modern cargo silhouettes.', 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800', 'https://images.unsplash.com/photo-1517438476312-10d79c077509?w=1600', 6, true, false),
('a7777777-7777-7777-7777-777777777777', 'Jeans', 'jeans', 'Premium denim essentials.', 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=800', 'https://images.unsplash.com/photo-1604176354204-9268737828e4?w=1600', 7, true, false),
('a8888888-8888-8888-8888-888888888888', 'Sneakers', 'sneakers', 'Designer sneakers and footwear.', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800', 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=1600', 8, true, true),
('a9999999-9999-9999-9999-999999999999', 'Accessories', 'accessories', 'Finishing touches, perfectly crafted.', 'https://images.unsplash.com/photo-1611923134239-b9be5816e23d?w=800', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=1600', 9, true, false)
ON CONFLICT (slug) DO NOTHING;

-- Collections
INSERT INTO public.collections (id, name, slug, description, image_url, banner_url, collection_type, season, year, is_active, is_featured, display_order) VALUES
('b1111111-1111-1111-1111-111111111111', 'Winter Edit 2026', 'winter-edit-2026', 'Curated pieces for the modern winter wardrobe.', 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200', 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=2000', 'seasonal', 'Winter', 2026, true, true, 1),
('b2222222-2222-2222-2222-222222222222', 'New Arrivals', 'new-arrivals', 'Just dropped — discover the latest additions.', 'https://images.unsplash.com/photo-1551232864-3f0890e580d9?w=1200', 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=2000', 'new_arrival', 'All-Season', 2026, true, true, 2),
('b3333333-3333-3333-3333-333333333333', 'Best Sellers', 'best-sellers', 'The pieces our community loves most.', 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1200', 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=2000', 'best_seller', 'All-Season', 2026, true, true, 3),
('b4444444-4444-4444-4444-444444444444', 'Trending Now', 'trending-now', 'What is hot right now.', 'https://images.unsplash.com/photo-1485518882345-15568b007407?w=1200', 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=2000', 'trending', 'All-Season', 2026, true, true, 4)
ON CONFLICT (slug) DO NOTHING;

-- Sample Products (Jackets)
INSERT INTO public.products (id, name, slug, sku, short_description, description, price, compare_at_price, currency, images, category_id, brand, material, sizes, colors, is_active, is_featured, is_new_arrival, is_best_seller, is_trending, total_stock) VALUES
('c1111111-1111-1111-1111-111111111111', 'Midnight Wool Overcoat', 'midnight-wool-overcoat', 'TRZ-JKT-001', 'Tailored wool overcoat with a refined silhouette.', 'Crafted from premium Italian wool, the Midnight Overcoat delivers timeless elegance with modern proportions. Fully lined with satin, featuring a notched lapel and double-breasted closure.', 12999.00, 15999.00, 'INR', ARRAY['https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1000','https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=1000','https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=1000'], 'a1111111-1111-1111-1111-111111111111', 'Truizo', 'Italian Wool, Satin Lining', ARRAY['S','M','L','XL','XXL'], '[{"name":"Midnight Black","hex":"#0a0a0a"},{"name":"Camel","hex":"#a67c52"},{"name":"Charcoal","hex":"#36454f"}]'::jsonb, true, true, true, true, true, 50),
('c2222222-2222-2222-2222-222222222222', 'Heritage Bomber Jacket', 'heritage-bomber-jacket', 'TRZ-JKT-002', 'Modern bomber with vintage roots.', 'Inspired by aviation heritage, refined for the city. Premium leather sleeves, ribbed cuffs, and our signature gold hardware.', 8999.00, 11999.00, 'INR', ARRAY['https://images.unsplash.com/photo-1551028719-00167b16eac5?w=1000','https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=1000'], 'a1111111-1111-1111-1111-111111111111', 'Truizo', 'Premium Leather', ARRAY['S','M','L','XL'], '[{"name":"Espresso","hex":"#3b2417"},{"name":"Onyx","hex":"#0a0a0a"}]'::jsonb, true, true, false, true, false, 35),
('c3333333-3333-3333-3333-333333333333', 'Monsoon Field Jacket', 'monsoon-field-jacket', 'TRZ-JKT-003', 'Water-resistant field jacket for all weather.', 'Technical fabric with sealed seams, designed to perform in any condition. Adjustable hood, multiple utility pockets.', 7499.00, 9499.00, 'INR', ARRAY['https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=1000','https://images.unsplash.com/photo-1551028719-00167b16eac5?w=1000'], 'a1111111-1111-1111-1111-111111111111', 'Truizo', 'Recycled Technical Fabric', ARRAY['S','M','L','XL','XXL'], '[{"name":"Olive","hex":"#556b2f"},{"name":"Stone","hex":"#928e85"}]'::jsonb, true, false, true, false, true, 42),
('c4444444-4444-4444-4444-444444444444', 'Atelier Trench Coat', 'atelier-trench-coat', 'TRZ-JKT-004', 'The definitive trench, reimagined.', 'Hand-finished trench in heavyweight cotton gabardine. Belted waist, storm flap, and our signature check lining.', 14999.00, 18999.00, 'INR', ARRAY['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=1000','https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1000'], 'a1111111-1111-1111-1111-111111111111', 'Truizo', 'Cotton Gabardine', ARRAY['S','M','L','XL'], '[{"name":"Classic Beige","hex":"#c2b280"},{"name":"Navy","hex":"#1a2238"}]'::jsonb, true, true, false, true, false, 28)
ON CONFLICT (slug) DO NOTHING;

-- Product collection links
INSERT INTO public.product_collections (product_id, collection_id) VALUES
('c1111111-1111-1111-1111-111111111111', 'b1111111-1111-1111-1111-111111111111'),
('c1111111-1111-1111-1111-111111111111', 'b2222222-2222-2222-2222-222222222222'),
('c1111111-1111-1111-1111-111111111111', 'b3333333-3333-3333-3333-333333333333'),
('c2222222-2222-2222-2222-222222222222', 'b3333333-3333-3333-3333-333333333333'),
('c3333333-3333-3333-3333-333333333333', 'b4444444-4444-4444-4444-444444444444'),
('c4444444-4444-4444-4444-444444444444', 'b1111111-1111-1111-1111-111111111111'),
('c4444444-4444-4444-4444-444444444444', 'b3333333-3333-3333-3333-333333333333')
ON CONFLICT DO NOTHING;

-- Product variants (size × color)
INSERT INTO public.product_variants (product_id, size, color_name, color_hex, stock_quantity, sku) VALUES
('c1111111-1111-1111-1111-111111111111', 'S', 'Midnight Black', '#0a0a0a', 5, 'TRZ-JKT-001-S-BLK'),
('c1111111-1111-1111-1111-111111111111', 'M', 'Midnight Black', '#0a0a0a', 8, 'TRZ-JKT-001-M-BLK'),
('c1111111-1111-1111-1111-111111111111', 'L', 'Midnight Black', '#0a0a0a', 7, 'TRZ-JKT-001-L-BLK'),
('c1111111-1111-1111-1111-111111111111', 'XL', 'Midnight Black', '#0a0a0a', 5, 'TRZ-JKT-001-XL-BLK'),
('c1111111-1111-1111-1111-111111111111', 'S', 'Camel', '#a67c52', 4, 'TRZ-JKT-001-S-CML'),
('c1111111-1111-1111-1111-111111111111', 'M', 'Camel', '#a67c52', 6, 'TRZ-JKT-001-M-CML'),
('c1111111-1111-1111-1111-111111111111', 'L', 'Camel', '#a67c52', 5, 'TRZ-JKT-001-L-CML'),
('c1111111-1111-1111-1111-111111111111', 'S', 'Charcoal', '#36454f', 3, 'TRZ-JKT-001-S-CHR'),
('c1111111-1111-1111-1111-111111111111', 'M', 'Charcoal', '#36454f', 4, 'TRZ-JKT-001-M-CHR'),
('c1111111-1111-1111-1111-111111111111', 'L', 'Charcoal', '#36454f', 3, 'TRZ-JKT-001-L-CHR')
ON CONFLICT DO NOTHING;

-- Sample coupons
INSERT INTO public.coupons (code, name, description, discount_type, discount_value, min_order_amount, max_discount_amount, usage_limit, usage_per_user, is_active, expires_at) VALUES
('WELCOME10', 'Welcome 10% Off', 'Get 10% off your first order', 'percentage', 10, 999, 2000, 1000, 1, true, NOW() + INTERVAL '90 days'),
('FLAT500', 'Flat ₹500 Off', 'Flat ₹500 off on orders above ₹2999', 'fixed_amount', 500, 2999, NULL, 500, 2, true, NOW() + INTERVAL '60 days')
ON CONFLICT (code) DO NOTHING;

-- FAQ
INSERT INTO public.faq_categories (id, name, slug, display_order) VALUES
('d1111111-1111-1111-1111-111111111111', 'Orders & Shipping', 'orders-shipping', 1),
('d2222222-2222-2222-2222-222222222222', 'Returns & Refunds', 'returns-refunds', 2),
('d3333333-3333-3333-3333-333333333333', 'Products & Sizing', 'products-sizing', 3),
('d4444444-4444-4444-4444-444444444444', 'Account & Payment', 'account-payment', 4)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.faq (category_id, question, answer, display_order) VALUES
('d1111111-1111-1111-1111-111111111111', 'How long does shipping take?', 'Standard delivery takes 3-7 business days across India. Express delivery is available at checkout for select pin codes.', 1),
('d1111111-1111-1111-1111-111111111111', 'Do you offer free shipping?', 'Yes — free shipping on all orders above ₹999.', 2),
('d2222222-2222-2222-2222-222222222222', 'What is your return policy?', 'We accept returns within 14 days of delivery. Items must be unused with original tags attached.', 1),
('d2222222-2222-2222-2222-222222222222', 'When will I receive my refund?', 'Refunds are processed within 5-7 business days after we receive and inspect the returned item.', 2),
('d3333333-3333-3333-3333-333333333333', 'How do I find my size?', 'Please refer to our detailed size chart on each product page. If you are between sizes, we recommend sizing up.', 1),
('d4444444-4444-4444-4444-444444444444', 'What payment methods do you accept?', 'We accept UPI, Google Pay, PhonePe, Paytm, all major credit/debit cards, net banking, and cash on delivery.', 1)
ON CONFLICT DO NOTHING;

-- AI Knowledge Base
INSERT INTO public.ai_knowledge_base (title, question, answer, category, keywords, intent) VALUES
('Shipping Policy', 'How long does shipping take?', 'Standard shipping within India takes 3-7 business days. Express shipping is available at checkout for select pin codes.', 'shipping', ARRAY['shipping','delivery','time'], 'shipping'),
('Return Policy', 'What is your return policy?', 'We offer a 14-day return policy from the date of delivery. Items must be unused, unworn, and have all original tags attached.', 'returns', ARRAY['return','refund','exchange'], 'returns'),
('Size Guide', 'How do I choose my size?', 'Please refer to the size chart on each product page. Measure your chest, shoulders, and length and compare with the chart. For jackets, we recommend ordering your usual size for a tailored fit or one size up for a relaxed fit.', 'sizing', ARRAY['size','fit','measurement'], 'sizing'),
('Payment Methods', 'What payment methods are accepted?', 'We accept UPI, Google Pay, PhonePe, Paytm, all major credit cards, debit cards, net banking, and cash on delivery.', 'payment', ARRAY['payment','upi','gpay','cod'], 'payment'),
('Order Tracking', 'How do I track my order?', 'Once your order is shipped, you will receive a tracking link via SMS and email. You can also track your order from your account dashboard.', 'orders', ARRAY['track','order','status'], 'orders'),
('Contact Support', 'How can I contact customer support?', 'You can reach us via WhatsApp at +91 98765 43210, email at support@truizo.com, or use the contact form on our website. We respond within 24 hours.', 'support', ARRAY['contact','support','help','email'], 'support')
ON CONFLICT DO NOTHING;

-- Default policies (rich text)
UPDATE public.website_settings SET
  shipping_policy = '<h2>Shipping Policy</h2><p>We offer reliable, insured shipping across India.</p><h3>Delivery Times</h3><ul><li>Standard Delivery: 3-7 business days</li><li>Express Delivery: 1-3 business days (select pin codes)</li></ul><h3>Shipping Charges</h3><p>Free shipping on orders above ₹999. Below that, a flat ₹99 applies.</p><h3>Order Tracking</h3><p>All orders include end-to-end tracking. A tracking link is sent via SMS and email once your order is dispatched.</p>',
  return_policy = '<h2>Return Policy</h2><p>We want you to love every piece. If something is not right, return it within 14 days.</p><h3>Eligibility</h3><ul><li>Item must be unused, unworn, with all original tags</li><li>Original packaging must be intact</li><li>Sale items are final sale</li></ul><h3>How to Return</h3><p>Initiate a return from your account dashboard or contact our support team.</p>',
  refund_policy = '<h2>Refund Policy</h2><p>Refunds are issued within 5-7 business days after we receive and inspect your return.</p><h3>Refund Method</h3><p>Refunds are credited to the original payment method (UPI, card, etc.).</p>',
  terms_conditions = '<h2>Terms & Conditions</h2><p>By using our website, you agree to the following terms. Truizo reserves the right to update these terms at any time.</p><h3>Orders</h3><p>All orders are subject to availability. We reserve the right to cancel any order for any reason, with a full refund.</p>',
  privacy_policy = '<h2>Privacy Policy</h2><p>We respect your privacy. Your information is used solely to process orders and improve your experience.</p><h3>Information We Collect</h3><ul><li>Account information (name, email, phone)</li><li>Shipping and billing addresses</li><li>Order history and preferences</li></ul><h3>Data Security</h3><p>All data is encrypted and stored securely via Supabase with industry-leading security.</p>'
WHERE id = 1;

-- Seed home page content
UPDATE public.website_settings SET
  home_hero = '[
    {"id":1,"title":"Winter Edit 2026","subtitle":"Tailored for the Modern Indian","description":"Discover the new collection — premium jackets, refined silhouettes, and pieces built to last.","image":"https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=2000","cta_text":"Shop Collection","cta_link":"/collections/winter-edit-2026","alignment":"left","is_active":true},
    {"id":2,"title":"Crafted in India","subtitle":"Heritage Meets Modern","description":"Small-batch production, premium materials, refined details.","image":"https://images.unsplash.com/photo-1483985988355-763728e1935b?w=2000","cta_text":"Discover Truizo","cta_link":"/about","alignment":"center","is_active":true},
    {"id":3,"title":"New Arrivals","subtitle":"Just Dropped","description":"Limited quantities. Shop the latest before they sell out.","image":"https://images.unsplash.com/photo-1551232864-3f0890e580d9?w=2000","cta_text":"Shop New","cta_link":"/collections/new-arrivals","alignment":"left","is_active":true}
  ]'::jsonb,
  home_brand_story = '{"title":"The Truizo Story","subtitle":"Crafted in India, Designed for the World","description":"Born in India, Truizo reimagines luxury menswear with a sharp eye for detail and a deep respect for craft. Every piece is built to last — premium materials, considered construction, and a timeless point of view. We believe in fewer, better pieces.","image":"https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1600","image_alt":"Truizo Atelier","stats":[{"label":"Pieces Crafted","value":"12,000+"},{"label":"Happy Customers","value":"8,500+"},{"label":"Cities","value":"120+"}]}'::jsonb,
  home_newsletter = '{"title":"Join the Truizo Inner Circle","subtitle":"Be the first to know","description":"Subscribe for early access, exclusive offers, and stories from the atelier.","placeholder_email":"your@email.com","button_text":"Subscribe","discount_offer":"Get 10% off your first order","success_message":"Welcome to the inner circle.","background_color":"#0a0a0a"}'::jsonb,
  home_contact = '{"title":"Get in Touch","subtitle":"We are here for you","address":"Truizo Atelier, Bandra West, Mumbai 400050","phone":"+91 98765 43210","email":"hello@truizo.com","hours":"Mon-Sat, 10am-8pm IST"}'::jsonb,
  about_page = '{"title":"About Truizo","subtitle":"Crafted for the Few","description":"Truizo is a modern luxury menswear brand born in India. We focus on premium jackets, considered essentials, and timeless design.","image":"https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600","sections":[{"heading":"Our Mission","content":"To create refined menswear that lasts a lifetime — premium fabrics, considered construction, and timeless silhouettes."},{"heading":"Crafted with Care","content":"Each piece passes through the hands of master artisans. Small batch production, never mass manufactured."}]}'::jsonb,
  contact_page = '{"title":"Contact Us","subtitle":"We would love to hear from you","description":"Reach out for any questions, custom orders, or just to say hello.","email":"hello@truizo.com","phone":"+91 98765 43210","address":"Truizo Atelier, Bandra West, Mumbai 400050","working_hours":"Mon-Sat, 10am-8pm IST","map_embed":"https://maps.google.com/?q=Bandra+West+Mumbai"}'::jsonb,
  ai_welcome_message = 'Hi! I''m the Truizo Assistant. I can help with sizing, shipping, returns, product recommendations, and more. What can I help you with today?',
  brand_name = 'Truizo',
  brand_tagline = 'Crafted for the Few',
  default_shipping_amount = 99,
  free_shipping_threshold = 999
WHERE id = 1;

-- DONE.
