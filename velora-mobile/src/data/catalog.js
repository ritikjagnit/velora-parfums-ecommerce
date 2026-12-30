export const FALLBACK_CATEGORIES = [
  {
    id: 1,
    name: 'Extrait de Parfum',
    slug: 'extrait-de-parfum',
    description: 'High-concentration 30% parfum extraits crafted for 12+ hour sillage.',
    imageUrl: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 2,
    name: 'Oud & Amber',
    slug: 'oud-amber',
    description: 'Smoky agarwood, warm resinous amber, and spiced leather accords.',
    imageUrl: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 3,
    name: 'Floral & Rose',
    slug: 'floral-rose',
    description: 'Velvety Damask rose, night-blooming jasmine, and soft white musk.',
    imageUrl: 'https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 4,
    name: 'Citrus & Fresh',
    slug: 'citrus-fresh',
    description: 'Crisp Calabrian bergamot, neroli blossom, and cedarwood.',
    imageUrl: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 5,
    name: 'Artisanal Attars',
    slug: 'artisanal-attars',
    description: 'Alcohol-free, concentrated botanical perfume oils.',
    imageUrl: 'https://images.unsplash.com/photo-1615634260167-c8cdede054de?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 6,
    name: 'Discovery Sets',
    slug: 'discovery-sets',
    description: 'Curated miniature tasting flights and luxury gift boxes.',
    imageUrl: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=900&q=80',
  },
];

export const FALLBACK_PRODUCTS = [
  {
    id: 1,
    categoryName: 'Extrait de Parfum',
    categorySlug: 'extrait-de-parfum',
    name: 'VELORA Noir Oud Extrait',
    slug: 'velora-noir-oud-extrait',
    shortTagline: 'Smoky agarwood, saffron & warm Madagascar vanilla',
    description:
      'Our signature 30% concentration Extrait de Parfum. Opens with Kashmiri saffron and pink pepper, settling into rich Cambodian oud and creamy amber resin.',
    price: 3499,
    discountedPrice: 2899,
    stockQuantity: 85,
    packSize: '50ml',
    variantsJson: '["50ml","100ml"]',
    specificationsJson:
      '{"Concentration":"Extrait de Parfum (30%)","Top Notes":"Kashmiri Saffron, Pink Pepper","Heart Notes":"Cambodian Oud, Damask Rose","Base Notes":"Ambergris, Madagascar Vanilla","Longevity":"12+ Hours"}',
    isFeatured: true,
    images: [
      { imageUrl: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1000&q=85', isPrimary: true },
    ],
  },
  {
    id: 2,
    categoryName: 'Extrait de Parfum',
    categorySlug: 'extrait-de-parfum',
    name: 'VELORA Velvet Santal',
    slug: 'velora-velvet-santal',
    shortTagline: 'Creamy Mysore sandalwood, cardamom & iris',
    description:
      'An intimate skin-scent built around aged sandalwood, crushed green cardamom, and powdery Florentine iris.',
    price: 3199,
    discountedPrice: 2699,
    stockQuantity: 72,
    packSize: '50ml',
    variantsJson: '["50ml","100ml"]',
    specificationsJson:
      '{"Concentration":"Extrait de Parfum (28%)","Top Notes":"Green Cardamom, Violet Leaf","Heart Notes":"Florentine Iris, Cedarwood","Base Notes":"Mysore Sandalwood, White Musk","Longevity":"10–12 Hours"}',
    isFeatured: true,
    images: [
      { imageUrl: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1000&q=85', isPrimary: true },
    ],
  },
  {
    id: 3,
    categoryName: 'Oud & Amber',
    categorySlug: 'oud-amber',
    name: 'VELORA Amber Reserve',
    slug: 'velora-amber-reserve',
    shortTagline: 'Spiced labdanum, tonka bean & dark patchouli',
    description:
      'Rich, golden warmth bottled for late evenings. Blends toasted tonka bean with smoky benzoin and smooth leather.',
    price: 2999,
    discountedPrice: 2499,
    stockQuantity: 90,
    packSize: '50ml',
    variantsJson: '["50ml","100ml"]',
    specificationsJson:
      '{"Concentration":"Eau de Parfum Intense (24%)","Top Notes":"Nutmeg, Blood Orange","Heart Notes":"Labdanum, Cinnamon Bark","Base Notes":"Tonka Bean, Dark Patchouli","Longevity":"10+ Hours"}',
    isFeatured: true,
    images: [
      { imageUrl: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=1000&q=85', isPrimary: true },
    ],
  },
  {
    id: 4,
    categoryName: 'Floral & Rose',
    categorySlug: 'floral-rose',
    name: 'VELORA Rose de Nuit',
    slug: 'velora-rose-de-nuit',
    shortTagline: 'Midnight Damask rose, peony & cashmere wood',
    description:
      'A modern, non-sweet floral wrapped in velvety cashmere wood and dark plum.',
    price: 2799,
    discountedPrice: 2299,
    stockQuantity: 68,
    packSize: '50ml',
    variantsJson: '["50ml","100ml"]',
    specificationsJson:
      '{"Concentration":"Eau de Parfum (22%)","Top Notes":"Blackcurrant, Bergamot","Heart Notes":"Damask Rose, Peony","Base Notes":"Cashmere Wood, Clean Musk","Longevity":"8–10 Hours"}',
    isFeatured: true,
    images: [
      { imageUrl: 'https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=1000&q=85', isPrimary: true },
    ],
  },
  {
    id: 5,
    categoryName: 'Citrus & Fresh',
    categorySlug: 'citrus-fresh',
    name: 'VELORA Neroli Riviera',
    slug: 'velora-neroli-riviera',
    shortTagline: 'Sunlit neroli, Calabrian bergamot & vetiver',
    description:
      'Crisp, radiant citrus aromatics balanced by earthy Haitian vetiver for humid afternoons.',
    price: 2499,
    discountedPrice: 1999,
    stockQuantity: 110,
    packSize: '50ml',
    variantsJson: '["50ml","100ml"]',
    specificationsJson:
      '{"Concentration":"Eau de Parfum (20%)","Top Notes":"Calabrian Bergamot, Mandarin","Heart Notes":"Neroli, Petitgrain","Base Notes":"Haitian Vetiver, White Cedar","Longevity":"6–8 Hours"}',
    isFeatured: false,
    images: [
      { imageUrl: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=1000&q=85', isPrimary: true },
    ],
  },
  {
    id: 6,
    categoryName: 'Artisanal Attars',
    categorySlug: 'artisanal-attars',
    name: 'VELORA Royal Saffron Attar',
    slug: 'velora-royal-saffron-attar',
    shortTagline: '100% alcohol-free pure botanical attar oil',
    description:
      'Traditionally crafted in small batches using pure sandalwood oil infused with saffron threads and rose otto.',
    price: 1899,
    discountedPrice: 1599,
    stockQuantity: 60,
    packSize: '12ml Roll-On',
    variantsJson: '["12ml Roll-On","24ml Decanter"]',
    specificationsJson:
      '{"Type":"Alcohol-Free Pure Attar Oil","Top Notes":"Pure Saffron, Nutmeg","Heart Notes":"Rose Otto, Jasmine Sambac","Base Notes":"Aged Sandalwood Oil","Longevity":"14+ Hours on Skin"}',
    isFeatured: true,
    images: [
      { imageUrl: 'https://images.unsplash.com/photo-1615634260167-c8cdede054de?auto=format&fit=crop&w=1000&q=85', isPrimary: true },
    ],
  },
  {
    id: 8,
    categoryName: 'Discovery Sets',
    categorySlug: 'discovery-sets',
    name: 'VELORA Atelier Discovery Set',
    slug: 'velora-atelier-discovery-set',
    shortTagline: 'Curated 6 × 5ml tasting flight across our signature scents',
    description:
      'Experience Noir Oud, Velvet Santal, Amber Reserve, Rose de Nuit, Neroli Riviera, and Royal Saffron in one keepsake linen drawer box.',
    price: 1699,
    discountedPrice: 1399,
    stockQuantity: 55,
    packSize: '6 × 5ml Set',
    variantsJson: '["6 × 5ml Set","12 × 5ml Collector Set"]',
    specificationsJson:
      '{"Contents":"6 Signature 5ml Glass Atomizers","Packaging":"Keepsake Linen Gift Box","Bonus":"₹500 Voucher Toward Full Bottle","Alcohol-Free Attar":"Included"}',
    isFeatured: true,
    images: [
      { imageUrl: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=1000&q=85', isPrimary: true },
    ],
  },
];
