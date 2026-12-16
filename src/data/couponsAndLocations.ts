import { Address, CategoryTile, Coupon, StoreTab } from '../types';

export const STORE_TABS: StoreTab[] = [
  { id: 'all', label: 'All' },
  { id: 'cafe', label: 'Cafe', badge: 'HOT' },
  { id: 'home', label: 'Home' },
  { id: 'toys', label: 'Toys' },
  { id: 'fresh', label: 'Fresh' },
  { id: 'electronics', label: 'Electronics' },
  { id: 'mobiles', label: 'Mobiles' },
  { id: 'beauty', label: 'Beauty' },
  { id: 'fashion', label: 'Fashion' },
];

export const CATEGORY_TILES: CategoryTile[] = [
  {
    id: 'fruits-veg',
    name: 'Fruits & Vegetables',
    tab: 'fresh',
    artwork: 'mango',
    imageUrl: '/images/products/fresh-mango.jpg',
    accentColor: '#F59E0B',
    secondaryColor: '#16A34A',
    bgClass: 'from-emerald-50 to-lime-100/70',
  },
  {
    id: 'dairy-bread',
    name: 'Dairy, Bread & Eggs',
    tab: 'fresh',
    artwork: 'milk-carton',
    imageUrl: '/images/products/dairy-brown-bread.jpg',
    accentColor: '#2563EB',
    secondaryColor: '#EFF6FF',
    bgClass: 'from-sky-50 to-blue-100/70',
  },
  {
    id: 'cafe-corner',
    name: 'ZapMart Cafe',
    tab: 'cafe',
    artwork: 'coffee-iced',
    imageUrl: '/images/products/cafe-vietnamese-coffee.jpg',
    accentColor: '#78350F',
    secondaryColor: '#FDE68A',
    bgClass: 'from-amber-50 to-orange-100/70',
    tag: '10 MINS',
  },
  {
    id: 'atta-rice-oil',
    name: 'Atta, Rice, Oil & Dals',
    tab: 'all',
    artwork: 'atta-bag',
    imageUrl: '/images/products/staple-atta.jpg',
    accentColor: '#D97706',
    secondaryColor: '#FEF3C7',
    bgClass: 'from-amber-50 to-yellow-100/70',
  },
  {
    id: 'munchies',
    name: 'Munchies & Chips',
    tab: 'all',
    artwork: 'chips-bag',
    imageUrl: '/images/products/munch-lays-magic.jpg',
    accentColor: '#DC2626',
    secondaryColor: '#FEF08A',
    bgClass: 'from-rose-50 to-red-100/70',
  },
  {
    id: 'sweet-cravings',
    name: 'Sweet Cravings',
    tab: 'all',
    artwork: 'chocolate-bar',
    imageUrl: '/images/products/sweet-ferrero.jpg',
    accentColor: '#6D28D9',
    secondaryColor: '#FDE68A',
    bgClass: 'from-purple-50 to-fuchsia-100/70',
  },
  {
    id: 'cold-drinks',
    name: 'Cold Drinks & Juices',
    tab: 'all',
    artwork: 'soda-can',
    imageUrl: '/images/products/drink-red-bull.jpg',
    accentColor: '#E11D48',
    secondaryColor: '#1F2937',
    bgClass: 'from-pink-50 to-rose-100/70',
  },
  {
    id: 'ice-creams',
    name: 'Ice Creams & Desserts',
    tab: 'all',
    artwork: 'ice-cream-tub',
    imageUrl: '/images/products/ice-nic-belgian.jpg',
    accentColor: '#DB2777',
    secondaryColor: '#FCE7F3',
    bgClass: 'from-pink-50 to-purple-100/70',
  },
  {
    id: 'cleaning-home',
    name: 'Cleaning & Home',
    tab: 'home',
    artwork: 'detergent',
    imageUrl: '/images/products/home-duracell.jpg',
    accentColor: '#0284C7',
    secondaryColor: '#E0F2FE',
    bgClass: 'from-cyan-50 to-sky-100/70',
  },
  {
    id: 'beauty-care',
    name: 'Skincare & Beauty',
    tab: 'beauty',
    artwork: 'serum-dropper',
    imageUrl: '/images/products/beauty-cetaphil.jpg',
    accentColor: '#BE185D',
    secondaryColor: '#FDF2F8',
    bgClass: 'from-rose-50 to-pink-100/70',
  },
  {
    id: 'electronics-tech',
    name: 'Electronics & Tech',
    tab: 'electronics',
    artwork: 'earbuds',
    imageUrl: '/images/products/elec-boat-airdopes.jpg',
    accentColor: '#312E81',
    secondaryColor: '#E0E7FF',
    bgClass: 'from-indigo-50 to-slate-100',
  },
  {
    id: 'mobile-acc',
    name: 'Mobile Accessories',
    tab: 'mobiles',
    artwork: 'phone-case',
    imageUrl: '/images/products/mob-magsafe-case.jpg',
    accentColor: '#4F46E5',
    secondaryColor: '#EEF2FF',
    bgClass: 'from-violet-50 to-indigo-100/70',
  },
  {
    id: 'toys-games',
    name: 'Toys & Games',
    tab: 'toys',
    artwork: 'toy-blocks',
    imageUrl: '/images/products/toys-plush.jpg',
    accentColor: '#EA580C',
    secondaryColor: '#FACC15',
    bgClass: 'from-orange-50 to-amber-100/70',
  },
  {
    id: 'fashion-picks',
    name: 'Fashion & Lifestyle',
    tab: 'fashion',
    artwork: 'sunglasses',
    imageUrl: '/images/products/fash-tote.jpg',
    accentColor: '#0F172A',
    secondaryColor: '#CBD5E1',
    bgClass: 'from-slate-50 to-zinc-100',
  },
  {
    id: 'paan-corner',
    name: 'Paan Corner',
    tab: 'all',
    artwork: 'paan-box',
    imageUrl: '/images/products/paan-meetha.jpg',
    accentColor: '#047857',
    secondaryColor: '#A7F3D0',
    bgClass: 'from-emerald-50 to-teal-100/70',
    tag: '18+',
    isAgeRestricted: true,
  },
];

export const AVAILABLE_COUPONS: Coupon[] = [
  {
    code: 'ZAPFIRST',
    title: 'Flat ₹50 OFF on First Order',
    description: 'Valid on orders worth ₹199 or more across all categories.',
    minOrder: 199,
    discountType: 'flat',
    discountValue: 50,
  },
  {
    code: 'SUPERSAVER',
    title: 'Extra 10% OFF up to ₹120',
    description: 'Unlocked on basket value ₹499+ for big monthly refills.',
    minOrder: 499,
    discountType: 'percent',
    discountValue: 10,
    maxDiscount: 120,
  },
  {
    code: 'FREEDEL',
    title: 'Zero Delivery Fee',
    description: 'Enjoy free 10-minute doorstep delivery on any cart value.',
    minOrder: 0,
    discountType: 'free_delivery',
    discountValue: 25,
  },
  {
    code: 'CAFE20',
    title: 'Flat 20% OFF on Cafe Treats',
    description: 'Save up to ₹75 on freshly brewed coffee & hot snacks above ₹149.',
    minOrder: 149,
    discountType: 'percent',
    discountValue: 20,
    maxDiscount: 75,
  },
];

export const PRESET_LOCATIONS: Address[] = [
  {
    id: 'addr-1',
    label: 'Home',
    title: 'Koramangala 4th Block',
    addressLine: 'Flat 304, Palm Grove Residency, 80 Feet Rd',
    area: 'Koramangala 4th Block',
    city: 'Bengaluru',
    pincode: '560034',
    etaMins: 9,
    isDefault: true,
    lat: 12.9352,
    lng: 77.6245,
    darkStoreName: 'ZapMart Koramangala Hub',
    darkStoreLat: 12.9279,
    darkStoreLng: 77.6326,
  },
  {
    id: 'addr-2',
    label: 'Work',
    title: 'Indiranagar 100 Feet Rd',
    addressLine: 'Level 4, Horizon Tech Hub, HAL 2nd Stage',
    area: 'Indiranagar',
    city: 'Bengaluru',
    pincode: '560038',
    etaMins: 10,
    lat: 12.9784,
    lng: 77.6408,
    darkStoreName: 'ZapMart Indiranagar Hub',
    darkStoreLat: 12.9716,
    darkStoreLng: 77.6510,
  },
  {
    id: 'addr-3',
    label: 'Other',
    title: 'Bandra West, Pali Hill',
    addressLine: '14, Sea Breeze Apartments, Chapel Rd',
    area: 'Bandra West',
    city: 'Mumbai',
    pincode: '400050',
    etaMins: 8,
    lat: 19.0607,
    lng: 72.8295,
    darkStoreName: 'ZapMart Bandra West Hub',
    darkStoreLat: 19.0544,
    darkStoreLng: 72.8402,
  },
  {
    id: 'addr-4',
    label: 'Other',
    title: 'Connaught Place, Block B',
    addressLine: '22B, Inner Circle, Rajiv Chowk',
    area: 'Connaught Place',
    city: 'New Delhi',
    pincode: '110001',
    etaMins: 11,
    lat: 28.6328,
    lng: 77.2197,
    darkStoreName: 'ZapMart Central Delhi Hub',
    darkStoreLat: 28.6415,
    darkStoreLng: 77.2120,
  },
  {
    id: 'addr-5',
    label: 'Other',
    title: 'Jubilee Hills, Road No. 36',
    addressLine: 'Plot 88, Jubilee Enclave',
    area: 'Jubilee Hills',
    city: 'Hyderabad',
    pincode: '500033',
    etaMins: 10,
    lat: 17.4326,
    lng: 78.4071,
    darkStoreName: 'ZapMart Jubilee Hills Hub',
    darkStoreLat: 17.4418,
    darkStoreLng: 78.3965,
  },
  {
    id: 'addr-6',
    label: 'Other',
    title: 'Koregaon Park, Lane 7',
    addressLine: 'Apt 12, Silver Oak Court',
    area: 'Koregaon Park',
    city: 'Pune',
    pincode: '411001',
    etaMins: 12,
    lat: 18.5362,
    lng: 73.8940,
    darkStoreName: 'ZapMart Koregaon Park Hub',
    darkStoreLat: 18.5450,
    darkStoreLng: 73.8835,
  },
];

const CITY_FALLBACK_COORDS: Record<string, { lat: number; lng: number }> = {
  bengaluru: { lat: 12.9716, lng: 77.5946 },
  bangalore: { lat: 12.9716, lng: 77.5946 },
  mumbai: { lat: 19.0760, lng: 72.8777 },
  'new delhi': { lat: 28.6139, lng: 77.2090 },
  delhi: { lat: 28.6139, lng: 77.2090 },
  hyderabad: { lat: 17.3850, lng: 78.4867 },
  pune: { lat: 18.5204, lng: 73.8567 },
};

export interface DeliveryRouteCoords {
  customerLat: number;
  customerLng: number;
  storeLat: number;
  storeLng: number;
  storeName: string;
}

export function getAddressCoordinates(addr: Address): DeliveryRouteCoords {
  const preset = PRESET_LOCATIONS.find((p) => p.id === addr.id);
  const cityKey = addr.city.trim().toLowerCase();
  const cityFallback = CITY_FALLBACK_COORDS[cityKey] || { lat: 12.9352, lng: 77.6245 };

  const customerLat = addr.lat ?? preset?.lat ?? cityFallback.lat;
  const customerLng = addr.lng ?? preset?.lng ?? cityFallback.lng;
  const storeLat = addr.darkStoreLat ?? preset?.darkStoreLat ?? customerLat - 0.0082;
  const storeLng = addr.darkStoreLng ?? preset?.darkStoreLng ?? customerLng + 0.0091;
  const storeName =
    addr.darkStoreName ?? preset?.darkStoreName ?? `ZapMart ${addr.area || addr.city} Hub`;

  return { customerLat, customerLng, storeLat, storeLng, storeName };
}

/** Computes great-circle route distance in kilometers between dark store hub and delivery address. */
export function getTotalRouteDistanceKm(addr: Address): number {
  const { customerLat, customerLng, storeLat, storeLng } = getAddressCoordinates(addr);
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(customerLat - storeLat);
  const dLng = toRad(customerLng - storeLng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(storeLat)) * Math.cos(toRad(customerLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
}

/** Formats remaining delivery distance (km or m) and locks distance at hub until order is on the way. */
export function formatRemainingRouteDistance(
  addr: Address,
  progress: number,
  status: string = 'out_for_delivery'
): string {
  if (status === 'delivered') return '0 km';
  const effectiveProgress =
    status === 'confirmed' || status === 'packing' || status === 'cancelled'
      ? 0
      : Math.max(0, Math.min(1, progress));
  if (status === 'out_for_delivery' && effectiveProgress >= 0.96) return 'At Door';
  const remainingKm = Math.max(0, getTotalRouteDistanceKm(addr) * (1 - effectiveProgress));
  if (remainingKm < 0.1) return `${Math.max(50, Math.round(remainingKm * 1000))} m`;
  return `${remainingKm.toFixed(1)} km`;
}

/** Calculates live delivery ETA (in mins) from dark store to address + time-of-day load. */
export function calculateDynamicEtaMins(addr: Address): number {
  const distKm = getTotalRouteDistanceKm(addr);
  const hour = new Date().getHours();
  const peakExtra = (hour >= 12 && hour <= 14) || (hour >= 18 && hour <= 21) ? 2 : 0;
  return Math.max(7, Math.min(18, Math.round(5 + distKm * 2.8 + peakExtra)));
}

const ZONE_CHECKPOINTS: Record<string, [string, string, string]> = {
  'addr-1': [
    'Crossing 80 Feet Road Signal, Koramangala',
    'Passing Sony World Junction, 4th Block',
    'Entering 100 Feet Road, near 4th Block Gate',
  ],
  'addr-2': [
    'Leaving 27th Main Road Hub, HSR Sector 2',
    'Crossing Agara Outer Ring Road Flyover',
    'Approaching 19th Cross, HSR Sector 1',
  ],
  'addr-3': [
    'Moving onto 12th Main Road, HAL 2nd Stage',
    'Crossing 100 Feet Road Indiranagar Signal',
    'Turning near CMH Road Metro Station',
  ],
  'addr-4': [
    'Exiting Pali Naka Dispatch Lane, Bandra West',
    'Passing Turner Road & Hill Road Crossing',
    'Approaching Chapel Road, Bandra West',
  ],
  'addr-5': [
    'Exiting Barakhamba Outer Circle Hub',
    'Crossing Janpath Radial Signal, CP',
    'Entering Middle Circle Block B Lane',
  ],
  'addr-6': [
    'Leaving Road No. 12 Dark Store Hub',
    'Crossing KBR Park Junction, Jubilee Rd',
    'Approaching Road No. 1, Banjara Hills',
  ],
};

/** Returns a hyperlocal live street checkpoint for the delivery partner's current position along the route. */
export function getRiderCheckpointLabel(addr: Address, progress: number): string {
  const clamped = Math.max(0, Math.min(1, progress));
  const hubName = addr.darkStoreName || 'ZapMart Express Hub';
  if (clamped >= 0.99) {
    return `Arrived at ${addr.label} doorstep`;
  }
  if (clamped < 0.16) {
    return `Packing & dispatching from ${hubName}`;
  }
  if (clamped >= 0.88) {
    return `Just around the corner near ${addr.label}`;
  }

  const areaShort = addr.title || addr.addressLine.split(',')[0]?.trim() || addr.label;
  const stops = ZONE_CHECKPOINTS[addr.id] || [
    `Exited ${hubName} dispatch bay`,
    `Riding along main approach road to ${areaShort}`,
    `Entered ${areaShort} neighborhood lane`,
  ];

  if (clamped < 0.4) return stops[0];
  if (clamped < 0.68) return stops[1];
  return stops[2];
}

export const SEARCH_SUGGESTIONS = [
  'amul milk',
  'cold coffee',
  'fresh strawberries',
  'lays magic masala',
  'hass avocado',
  'red bull',
  'sunscreen spf 50',
  'usb-c cable',
  'basmati rice',
  'chocolate croissant',
];

export const POPULAR_SEARCH_TAGS = {
  products: [
    'Avocado',
    'Strawberry',
    'Amul Milk',
    'Cold Coffee',
    'Paneer',
    'Brown Bread',
    'Chocolate Croissant',
    'Basmati Rice',
    'Sunscreen',
    'Type-C Cable',
  ],
  brands: [
    'Amul',
    'Aashirvaad',
    'Lay\'s',
    'Coca-Cola',
    'boAt',
    'Minimalist',
    'Daawat',
    'Ferrero',
    'Red Bull',
    'Portronics',
  ],
  categories: [
    'Fruits & Vegetables',
    'Dairy, Bread & Eggs',
    'ZapMart Cafe',
    'Munchies & Chips',
    'Atta, Rice & Oil',
    'Cold Drinks',
    'Electronics',
    'Skincare & Beauty',
    'Toys & Games',
    'Paan Corner',
  ],
};
