export interface SeedVariant {
  id: string;
  sku: string;
  colorName: string;
  colorHex: string;
  size: string;
  stock: number;
  priceKobo: number;
}

export interface SeedImage {
  id: string;
  url: string;
  alt: string;
  isPrimary: boolean;
  order: number;
}

export interface SeedProduct {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: 'Tailoring' | 'Outerwear' | 'Footwear' | 'Essentials' | 'Accessories';
  description: string;
  fabricDetails: string[];
  careInstructions: string[];
  basePriceKobo: number;
  isAvailable: boolean;
  isFeatured: boolean;
  isNewArrival: boolean;
  isCustomizable: boolean;
  images: SeedImage[];
  variants: SeedVariant[];
}

export const CATALOG_SEED_PRODUCTS: SeedProduct[] = [
  {
    id: 'prod-001',
    slug: 'atelier-double-breasted-linen-blazer',
    name: 'Atelier Double-Breasted Linen Blazer',
    subtitle: 'Unstructured tailoring in natural Normandy flax',
    category: 'Tailoring',
    description:
      'Crafted from high-density, breathable raw linen woven with subtle slub texture. Features natural horn buttons, unstructured soft shoulders, and clean interior French seams designed for warm-climate comfort and architectural drape.',
    fabricDetails: [
      '100% Organic Normandy Flax Linen',
      'Unlined body for maximum breathability',
      'Hand-sewn horn buttons with cross-stitch',
      'Dual rear vents and interior welt breast pocket'
    ],
    careInstructions: [
      'Dry clean gently or cool hand wash with enzyme-free detergent',
      'Steam press on reverse side',
      'Store on wide-shoulder contoured wooden hanger'
    ],
    basePriceKobo: 7800000,
    isAvailable: true,
    isFeatured: true,
    isNewArrival: true,
    isCustomizable: false,
    images: [
      {
        id: 'img-1-1',
        url: '/media/product_blazer_1794392884561.jpg',
        alt: 'Atelier Double-Breasted Linen Blazer in Warm Ivory',
        isPrimary: true,
        order: 1
      },
      {
        id: 'img-1-2',
        url: '/media/editorial_tailoring_campaign_1796122519653.jpg',
        alt: 'Atelier Linen Blazer worn in sunlit Lagos concrete gallery',
        isPrimary: false,
        order: 2
      },
      {
        id: 'img-1-3',
        url: '/media/hero_campaign_1794392882734.jpg',
        alt: 'Atelier Linen Blazer editorial study',
        isPrimary: false,
        order: 3
      }
    ],
    variants: [
      { id: 'var-1-s-ivory', sku: 'DW-BLZ-IVR-S', colorName: 'Warm Ivory', colorHex: '#F5F1E8', size: 'S', stock: 4, priceKobo: 7800000 },
      { id: 'var-1-m-ivory', sku: 'DW-BLZ-IVR-M', colorName: 'Warm Ivory', colorHex: '#F5F1E8', size: 'M', stock: 2, priceKobo: 7800000 },
      { id: 'var-1-l-ivory', sku: 'DW-BLZ-IVR-L', colorName: 'Warm Ivory', colorHex: '#F5F1E8', size: 'L', stock: 0, priceKobo: 7800000 },
      { id: 'var-1-xl-ivory', sku: 'DW-BLZ-IVR-XL', colorName: 'Warm Ivory', colorHex: '#F5F1E8', size: 'XL', stock: 3, priceKobo: 7800000 },
      { id: 'var-1-m-black', sku: 'DW-BLZ-BLK-M', colorName: 'Ink Black', colorHex: '#181716', size: 'M', stock: 5, priceKobo: 7800000 },
      { id: 'var-1-l-black', sku: 'DW-BLZ-BLK-L', colorName: 'Ink Black', colorHex: '#181716', size: 'L', stock: 3, priceKobo: 7800000 }
    ]
  },
  {
    id: 'prod-002',
    slug: 'pleated-wide-leg-wool-trousers',
    name: 'Pleated Wide-Leg Wool-Blend Trousers',
    subtitle: 'Relaxed fluid drape with deep front forward pleats',
    category: 'Tailoring',
    description:
      'Engineered with double forward knife pleats and an extended waistband tab. The high-twist wool and tropical viscose blend creates an effortless drape that retains sharp center creases through all-day wear.',
    fabricDetails: [
      '55% High-Twist Merino Wool, 45% Tropical Viscose',
      'Extended tab waist closure with hidden interior anchor button',
      'Deep quarter-top side pockets and rear welt pockets',
      'Unfinished hem length for custom tailoring'
    ],
    careInstructions: [
      'Specialist dry clean only',
      'Warm iron with damp pressing cloth'
    ],
    basePriceKobo: 5200000,
    isAvailable: true,
    isFeatured: true,
    isNewArrival: false,
    isCustomizable: false,
    images: [
      {
        id: 'img-2-1',
        url: '/media/product_trousers_1794392884149.jpg',
        alt: 'Pleated Wide-Leg Trousers in Muted Olive',
        isPrimary: true,
        order: 1
      },
      {
        id: 'img-2-2',
        url: '/media/editorial_tailoring_campaign_1796122519653.jpg',
        alt: 'Pleated Wide-Leg Trousers in Deep Charcoal styled with linen blazer',
        isPrimary: false,
        order: 2
      },
      {
        id: 'img-2-3',
        url: '/media/look_editorial_1794392882898.jpg',
        alt: 'Pleated Wide-Leg Trousers styled in full ensemble',
        isPrimary: false,
        order: 3
      }
    ],
    variants: [
      { id: 'var-2-30-olive', sku: 'DW-TRS-OLV-30', colorName: 'Muted Olive', colorHex: '#525B40', size: '30', stock: 6, priceKobo: 5200000 },
      { id: 'var-2-32-olive', sku: 'DW-TRS-OLV-32', colorName: 'Muted Olive', colorHex: '#525B40', size: '32', stock: 4, priceKobo: 5200000 },
      { id: 'var-2-34-olive', sku: 'DW-TRS-OLV-34', colorName: 'Muted Olive', colorHex: '#525B40', size: '34', stock: 5, priceKobo: 5200000 },
      { id: 'var-2-36-olive', sku: 'DW-TRS-OLV-36', colorName: 'Muted Olive', colorHex: '#525B40', size: '36', stock: 1, priceKobo: 5200000 },
      { id: 'var-2-32-charcoal', sku: 'DW-TRS-CHR-32', colorName: 'Deep Charcoal', colorHex: '#282726', size: '32', stock: 4, priceKobo: 5200000 },
      { id: 'var-2-34-charcoal', sku: 'DW-TRS-CHR-34', colorName: 'Deep Charcoal', colorHex: '#282726', size: '34', stock: 3, priceKobo: 5200000 }
    ]
  },
  {
    id: 'prod-003',
    slug: 'heritage-trench-utility-overcoat',
    name: 'Heritage Trench Utility Overcoat',
    subtitle: 'Signature oversized silhouette with self-fabric belt',
    category: 'Outerwear',
    description:
      'The crown outerwear piece of the Diran Wears core wardrobe. Cut with storm flap details, raglan shoulder construction for fluid movement, and an optional cinching tie belt. Water-repellent cotton gabardine finish.',
    fabricDetails: [
      '100% Compact Cotton Gabardine (380 GSM)',
      'Water-repellent fluorine-free finish',
      'Horn button cuff straps and storm collar buckle',
      'Dual deep welt cargo pockets'
    ],
    careInstructions: [
      'Wipe clean with cool damp sponge',
      'Dry clean when necessary'
    ],
    basePriceKobo: 14500000,
    isAvailable: true,
    isFeatured: true,
    isNewArrival: true,
    isCustomizable: false,
    images: [
      {
        id: 'img-3-1',
        url: '/media/look_editorial_1794392882898.jpg',
        alt: 'Heritage Trench Utility Overcoat in Muted Olive',
        isPrimary: true,
        order: 1
      }
    ],
    variants: [
      { id: 'var-3-s-olive', sku: 'DW-TRN-OLV-S', colorName: 'Muted Olive', colorHex: '#525B40', size: 'S', stock: 3, priceKobo: 14500000 },
      { id: 'var-3-m-olive', sku: 'DW-TRN-OLV-M', colorName: 'Muted Olive', colorHex: '#525B40', size: 'M', stock: 2, priceKobo: 14500000 },
      { id: 'var-3-l-olive', sku: 'DW-TRN-OLV-L', colorName: 'Muted Olive', colorHex: '#525B40', size: 'L', stock: 2, priceKobo: 14500000 }
    ]
  },
  {
    id: 'prod-004',
    slug: 'polished-calfskin-penny-loafer',
    name: 'Polished Calfskin Penny Loafer',
    subtitle: 'Hand-lasted Goodyear welted footwear with leather sole',
    category: 'Footwear',
    description:
      'Sculpted from full-grain French calfskin with a luminous micro-polish finish. Built on an almond-toe heritage last with stacked leather heels and hand-stitched apron detailing.',
    fabricDetails: [
      '100% Full-Grain Box Calf Leather',
      'Full calfskin glove lining and cushioned leather footbed',
      'Goodyear welted construction for lifelong resoling',
      'Beveled hand-burnished sole edges'
    ],
    careInstructions: [
      'Clean with horsehair brush and neutral beeswax polish',
      'Always insert cedar shoe trees after wear'
    ],
    basePriceKobo: 8800000,
    isAvailable: true,
    isFeatured: true,
    isNewArrival: false,
    isCustomizable: false,
    images: [
      {
        id: 'img-4-1',
        url: '/media/product_loafers_1794392884524.jpg',
        alt: 'Polished Calfskin Penny Loafer in Ink Black',
        isPrimary: true,
        order: 1
      }
    ],
    variants: [
      { id: 'var-4-41-black', sku: 'DW-LFR-BLK-41', colorName: 'Ink Black', colorHex: '#121110', size: 'EU 41', stock: 3, priceKobo: 8800000 },
      { id: 'var-4-42-black', sku: 'DW-LFR-BLK-42', colorName: 'Ink Black', colorHex: '#121110', size: 'EU 42', stock: 4, priceKobo: 8800000 },
      { id: 'var-4-43-black', sku: 'DW-LFR-BLK-43', colorName: 'Ink Black', colorHex: '#121110', size: 'EU 43', stock: 2, priceKobo: 8800000 },
      { id: 'var-4-44-black', sku: 'DW-LFR-BLK-44', colorName: 'Ink Black', colorHex: '#121110', size: 'EU 44', stock: 1, priceKobo: 8800000 }
    ]
  },
  {
    id: 'prod-005',
    slug: 'mercerized-heavyweight-essential-tee',
    name: 'Mercerized Heavyweight Essential Tee',
    subtitle: '260 GSM organic long-staple cotton · Personalizable in Atelier',
    category: 'Essentials',
    description:
      'The foundational layer of the Diran Wears wardrobe. Double mercerized for a crisp matte finish and architectural boxy drape. Available with bespoke atelier monogram or back statement personalization.',
    fabricDetails: [
      '100% Mercerized Long-Staple Cotton (260 GSM)',
      'High-rib bound crew collar that retains structure',
      'Relaxed dropped shoulder and straight hem',
      'Eligible for custom embroidery & atelier print'
    ],
    careInstructions: [
      'Machine wash cold on gentle cycle inside out',
      'Line dry in shade, warm steam on reverse'
    ],
    basePriceKobo: 2600000,
    isAvailable: true,
    isFeatured: true,
    isNewArrival: true,
    isCustomizable: true,
    images: [
      {
        id: 'img-5-1',
        url: '/media/product_tee_ivory_1796122517236.jpg',
        alt: 'Mercerized Heavyweight Essential Tee on travertine stone',
        isPrimary: true,
        order: 1
      },
      {
        id: 'img-5-2',
        url: '/media/hero_campaign_1794392882734.jpg',
        alt: 'Mercerized Essential Tee layered under tailoring',
        isPrimary: false,
        order: 2
      }
    ],
    variants: [
      { id: 'var-5-s-white', sku: 'DW-TEE-WHT-S', colorName: 'Chalk White', colorHex: '#F6F4EF', size: 'S', stock: 12, priceKobo: 2600000 },
      { id: 'var-5-m-white', sku: 'DW-TEE-WHT-M', colorName: 'Chalk White', colorHex: '#F6F4EF', size: 'M', stock: 8, priceKobo: 2600000 },
      { id: 'var-5-l-white', sku: 'DW-TEE-WHT-L', colorName: 'Chalk White', colorHex: '#F6F4EF', size: 'L', stock: 10, priceKobo: 2600000 },
      { id: 'var-5-xl-white', sku: 'DW-TEE-WHT-XL', colorName: 'Chalk White', colorHex: '#F6F4EF', size: 'XL', stock: 5, priceKobo: 2600000 },
      { id: 'var-5-m-olive', sku: 'DW-TEE-OLV-M', colorName: 'Muted Olive', colorHex: '#525B40', size: 'M', stock: 6, priceKobo: 2600000 },
      { id: 'var-5-l-olive', sku: 'DW-TEE-OLV-L', colorName: 'Muted Olive', colorHex: '#525B40', size: 'L', stock: 4, priceKobo: 2600000 },
      { id: 'var-5-m-black', sku: 'DW-TEE-BLK-M', colorName: 'Ink Black', colorHex: '#181716', size: 'M', stock: 7, priceKobo: 2600000 },
      { id: 'var-5-l-black', sku: 'DW-TEE-BLK-L', colorName: 'Ink Black', colorHex: '#181716', size: 'L', stock: 5, priceKobo: 2600000 }
    ]
  },
  {
    id: 'prod-006',
    slug: 'sculpted-minimalist-leather-tote',
    name: 'Sculpted Minimalist Leather Tote',
    subtitle: 'Full-grain architectural silhouette with solid brass rivets',
    category: 'Accessories',
    description:
      'Seamlessly transitions from studio meetings to weekend transit. Crafted from unlined semi-vegetable tanned leather with edge-painted finishing and solid antique brass hardware.',
    fabricDetails: [
      'Full-Grain Semi-Vegetable Tanned Leather',
      'Solid antique brass rivets',
      'Internal hanging leather zip pocket and key leash',
      'Fits up to 16-inch laptops comfortably'
    ],
    careInstructions: [
      'Condition with organic leather balm twice a year',
      'Store upright in cotton dust bag'
    ],
    basePriceKobo: 6800000,
    isAvailable: true,
    isFeatured: true,
    isNewArrival: false,
    isCustomizable: false,
    images: [
      {
        id: 'img-6-1',
        url: '/media/product_tote_onyx_1796122518189.jpg',
        alt: 'Sculpted Minimalist Leather Tote resting on travertine plinth',
        isPrimary: true,
        order: 1
      },
      {
        id: 'img-6-2',
        url: '/media/look_editorial_1794392882898.jpg',
        alt: 'Sculpted Minimalist Leather Tote carried in lookbook',
        isPrimary: false,
        order: 2
      }
    ],
    variants: [
      { id: 'var-6-os-onyx', sku: 'DW-TOT-BLK-OS', colorName: 'Matte Onyx', colorHex: '#1A1918', size: 'One Size', stock: 5, priceKobo: 6800000 }
    ]
  }
];
