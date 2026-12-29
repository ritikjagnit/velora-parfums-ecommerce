-- Development Seed Data for VELORA Parfums (Luxury Perfumes & Artisanal Attars)

INSERT INTO roles (name) VALUES ('ROLE_USER'), ('ROLE_ADMIN');

-- Password for both dev accounts is: Velora@2026 (BCrypt encoded)
INSERT INTO users (full_name, email, phone, password_hash, is_active, is_age_verified)
VALUES
('VELORA Admin', 'admin@velora.in', '9800000001', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', TRUE, TRUE),
('Ananya Sharma', 'demo@velora.in', '9800000002', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', TRUE, TRUE);

INSERT INTO user_roles (user_id, role_id) VALUES
(1, 1),
(1, 2),
(2, 1);

INSERT INTO categories (name, slug, description, image_url, display_order, is_active) VALUES
('Extrait de Parfum', 'extrait-de-parfum', 'High-concentration 30% parfum extraits crafted for 12+ hour sillage and depth.', 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80', 1, TRUE),
('Oud & Amber', 'oud-amber', 'Smoky agarwood, warm resinous amber, and spiced leather accords for evening wear.', 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80', 2, TRUE),
('Floral & Rose', 'floral-rose', 'Velvety Damask rose, night-blooming jasmine, and soft white musk.', 'https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=900&q=80', 3, TRUE),
('Citrus & Fresh', 'citrus-fresh', 'Crisp Calabrian bergamot, neroli blossom, and cedarwood for effortless daytime wear.', 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=900&q=80', 4, TRUE),
('Artisanal Attars', 'artisanal-attars', 'Alcohol-free, concentrated botanical perfume oils aged in small batches.', 'https://images.unsplash.com/photo-1615634260167-c8cdede054de?auto=format&fit=crop&w=900&q=80', 5, TRUE),
('Discovery Sets', 'discovery-sets', 'Curated miniature tasting flights and luxury gift boxes for exploring the collection.', 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=900&q=80', 6, TRUE);

INSERT INTO products (category_id, name, slug, short_tagline, description, price, discounted_price, stock_quantity, pack_size, variants_json, specifications_json, is_active, is_featured) VALUES
(1, 'VELORA Noir Oud Extrait', 'velora-noir-oud-extrait', 'Smoky agarwood, saffron & warm Madagascar vanilla', 'Our signature 30% concentration Extrait de Parfum. Opens with Kashmiri saffron and pink pepper, settling into rich Cambodian oud and creamy amber resin.', 3499.00, 2899.00, 85, '50ml', '["50ml","100ml"]', '{"Concentration":"Extrait de Parfum (30%)","Top Notes":"Kashmiri Saffron, Pink Pepper","Heart Notes":"Cambodian Oud, Damask Rose","Base Notes":"Ambergris, Madagascar Vanilla","Longevity":"12+ Hours"}', TRUE, TRUE),
(1, 'VELORA Velvet Santal', 'velora-velvet-santal', 'Creamy Mysore sandalwood, cardamom & iris', 'An intimate skin-scent built around aged sandalwood, crushed green cardamom, and powdery Florentine iris.', 3199.00, 2699.00, 72, '50ml', '["50ml","100ml"]', '{"Concentration":"Extrait de Parfum (28%)","Top Notes":"Green Cardamom, Violet Leaf","Heart Notes":"Florentine Iris, Cedarwood","Base Notes":"Mysore Sandalwood, White Musk","Longevity":"10–12 Hours"}', TRUE, TRUE),
(2, 'VELORA Amber Reserve', 'velora-amber-reserve', 'Spiced labdanum, tonka bean & dark patchouli', 'Rich, golden warmth bottled for late evenings. Blends toasted tonka bean with smoky benzoin and smooth leather.', 2999.00, 2499.00, 90, '50ml', '["50ml","100ml"]', '{"Concentration":"Eau de Parfum Intense (24%)","Top Notes":"Nutmeg, Blood Orange","Heart Notes":"Labdanum, Cinnamon Bark","Base Notes":"Tonka Bean, Dark Patchouli","Longevity":"10+ Hours"}', TRUE, TRUE),
(3, 'VELORA Rose de Nuit', 'velora-rose-de-nuit', 'Midnight Damask rose, peony & cashmere wood', 'A modern, non-sweet floral wrapped in velvety cashmere wood and dark plum.', 2799.00, 2299.00, 68, '50ml', '["50ml","100ml"]', '{"Concentration":"Eau de Parfum (22%)","Top Notes":"Blackcurrant, Bergamot","Heart Notes":"Damask Rose, Peony","Base Notes":"Cashmere Wood, Clean Musk","Longevity":"8–10 Hours"}', TRUE, TRUE),
(4, 'VELORA Neroli Riviera', 'velora-neroli-riviera', 'Sunlit neroli, Calabrian bergamot & vetiver', 'Crisp, radiant citrus aromatics balanced by earthy Haitian vetiver for humid afternoons.', 2499.00, 1999.00, 110, '50ml', '["50ml","100ml"]', '{"Concentration":"Eau de Parfum (20%)","Top Notes":"Calabrian Bergamot, Mandarin","Heart Notes":"Neroli, Petitgrain","Base Notes":"Haitian Vetiver, White Cedar","Longevity":"6–8 Hours"}', TRUE, FALSE),
(5, 'VELORA Royal Saffron Attar', 'velora-royal-saffron-attar', '100% alcohol-free pure botanical attar oil', 'Traditionally crafted in small batches using pure sandalwood oil infused with saffron threads and rose otto.', 1899.00, 1599.00, 60, '12ml Roll-On', '["12ml Roll-On","24ml Decanter"]', '{"Type":"Alcohol-Free Pure Attar Oil","Top Notes":"Pure Saffron, Nutmeg","Heart Notes":"Rose Otto, Jasmine Sambac","Base Notes":"Aged Sandalwood Oil","Longevity":"14+ Hours on Skin"}', TRUE, TRUE),
(5, 'VELORA Musk & Oud Attar', 'velora-musk-oud-attar', 'Deep, long-lasting oil blend for layering', 'A sensual, skin-hugging attar ideal for wearing solo or layering beneath any Extrait de Parfum.', 1799.00, 1499.00, 75, '12ml Roll-On', '["12ml Roll-On","24ml Decanter"]', '{"Type":"Alcohol-Free Pure Attar Oil","Top Notes":"Warm Spices","Heart Notes":"White Musk, Amber","Base Notes":"Resinous Oud","Longevity":"12–16 Hours"}', TRUE, FALSE),
(6, 'VELORA Atelier Discovery Set', 'velora-atelier-discovery-set', 'Curated 6 × 5ml tasting flight across our signature scents', 'Experience Noir Oud, Velvet Santal, Amber Reserve, Rose de Nuit, Neroli Riviera, and Royal Saffron in one keepsake linen drawer box.', 1699.00, 1399.00, 55, '6 × 5ml Set', '["6 × 5ml Set","12 × 5ml Collector Set"]', '{"Contents":"6 Signature 5ml Glass Atomizers","Packaging":"Keepsake Linen Gift Box","Bonus":"₹500 Voucher Toward Full Bottle","Alcohol-Free Attar":"Included"}', TRUE, TRUE),
(6, 'VELORA Reserve Gift Coffret', 'velora-reserve-gift-coffret', 'Full-size 50ml Extrait + 12ml Attar layering duo', 'Our signature gifting coffret pairing Noir Oud Extrait with Musk & Oud Attar in a ribbon-tied keepsake box.', 4499.00, 3799.00, 38, 'Gift Coffret', '["Gift Coffret"]', '{"Contents":"1x 50ml Extrait + 1x 12ml Pure Attar","Packaging":"Luxury Velvet-Lined Gift Box","Gift Card":"Complimentary Handwritten Note"}', TRUE, TRUE);

INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
(1, 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1000&q=85', 'VELORA Noir Oud Extrait Bottle', TRUE, 1),
(1, 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1000&q=85', 'VELORA Noir Oud Detail', FALSE, 2),
(2, 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1000&q=85', 'VELORA Velvet Santal', TRUE, 1),
(2, 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1000&q=85', 'VELORA Velvet Santal Box', FALSE, 2),
(3, 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=1000&q=85', 'VELORA Amber Reserve', TRUE, 1),
(3, 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1000&q=85', 'VELORA Amber Reserve Packaging', FALSE, 2),
(4, 'https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=1000&q=85', 'VELORA Rose de Nuit', TRUE, 1),
(4, 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=1000&q=85', 'VELORA Rose de Nuit Detail', FALSE, 2),
(5, 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=1000&q=85', 'VELORA Neroli Riviera', TRUE, 1),
(6, 'https://images.unsplash.com/photo-1615634260167-c8cdede054de?auto=format&fit=crop&w=1000&q=85', 'VELORA Royal Saffron Attar', TRUE, 1),
(7, 'https://images.unsplash.com/photo-1615634260167-c8cdede054de?auto=format&fit=crop&w=1000&q=85', 'VELORA Musk & Oud Attar', TRUE, 1),
(8, 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=1000&q=85', 'VELORA Atelier Discovery Set', TRUE, 1),
(8, 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1000&q=85', 'VELORA Discovery Set Open', FALSE, 2),
(9, 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1000&q=85', 'VELORA Reserve Gift Coffret', TRUE, 1);

INSERT INTO coupons (code, discount_type, discount_value, min_order_amount, max_discount_amount, usage_limit, is_active) VALUES
('VELORA10', 'PERCENTAGE', 10.00, 999.00, 500.00, 1000, TRUE),
('FIRST15', 'PERCENTAGE', 15.00, 1499.00, 750.00, 500, TRUE),
('SCENT250', 'FLAT', 250.00, 1999.00, 250.00, 500, TRUE);

INSERT INTO banners (title, subtitle, image_url, cta_text, cta_link, placement, is_active, display_order) VALUES
('Scent, Elevated.', 'Small-batch Extrait de Parfum & artisanal attars crafted for lasting presence.', 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1600&q=85', 'Explore Collection', '/shop', 'HERO', TRUE, 1);
