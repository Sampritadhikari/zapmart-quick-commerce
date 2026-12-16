export type StoreTabId =
  | 'all'
  | 'cafe'
  | 'home'
  | 'toys'
  | 'fresh'
  | 'electronics'
  | 'mobiles'
  | 'beauty'
  | 'fashion';

export type DietaryType = 'veg' | 'non-veg' | 'none';

export type ArtworkKind =
  | 'milk-carton'
  | 'butter-pack'
  | 'bread-loaf'
  | 'egg-tray'
  | 'paneer-pack'
  | 'yogurt-cup'
  | 'mango'
  | 'avocado'
  | 'strawberry'
  | 'tomato'
  | 'spinach'
  | 'onion'
  | 'coconut'
  | 'banana'
  | 'coffee-iced'
  | 'coffee-hot'
  | 'sandwich'
  | 'croissant'
  | 'noodles-bowl'
  | 'chips-bag'
  | 'nachos-bag'
  | 'chocolate-bar'
  | 'chocolate-box'
  | 'ice-cream-tub'
  | 'soda-can'
  | 'energy-can'
  | 'juice-bottle'
  | 'water-bottle'
  | 'atta-bag'
  | 'rice-bag'
  | 'oil-bottle'
  | 'dal-pack'
  | 'earbuds'
  | 'usb-cable'
  | 'powerbank'
  | 'charger'
  | 'phone-case'
  | 'sunscreen'
  | 'serum-dropper'
  | 'facewash'
  | 'lip-balm'
  | 'detergent'
  | 'dish-liquid'
  | 'mop-set'
  | 'battery-pack'
  | 'toy-blocks'
  | 'board-game'
  | 'plush-toy'
  | 'cap'
  | 'sunglasses'
  | 'tote-bag'
  | 'paan-box'
  | 'mint-tin';

export interface StoreTab {
  id: StoreTabId;
  label: string;
  badge?: string;
}

export interface CategoryTile {
  id: string;
  name: string;
  tab: StoreTabId;
  artwork: ArtworkKind;
  imageUrl?: string;
  accentColor: string;
  secondaryColor: string;
  bgClass: string;
  tag?: string;
  isAgeRestricted?: boolean;
}

export interface ProductVariant {
  id: string;
  label: string;
  price: number;
  mrp: number;
  superSaverPrice: number;
  unitPriceNote?: string;
  inStock: boolean;
}

export interface ProductReview {
  id: string;
  userName: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
}

export interface ProductHighlights {
  shelfLife: string;
  origin: string;
  storageTip: string;
  keyFeature: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  tab: StoreTabId;
  categoryId: string;
  categoryName: string;
  artwork: ArtworkKind;
  imageUrl?: string;
  accentColor: string;
  secondaryColor: string;
  packBadgeText: string;
  dietary: DietaryType;
  rating: number;
  reviewCount: string;
  deliveryMins: number;
  variants: ProductVariant[];
  isSuperSaver?: boolean;
  isCafeSpecial?: boolean;
  isTrending?: boolean;
  isLastMinuteAddon?: boolean;
  isAgeRestricted?: boolean;
  description: string;
  highlights: ProductHighlights;
  reviews: ProductReview[];
  tags: string[];
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface Coupon {
  code: string;
  title: string;
  description: string;
  minOrder: number;
  discountType: 'flat' | 'percent' | 'free_delivery';
  discountValue: number;
  maxDiscount?: number;
  tabRestriction?: StoreTabId;
}

export interface Address {
  id: string;
  label: 'Home' | 'Work' | 'Other';
  title: string;
  addressLine: string;
  area: string;
  city: string;
  pincode: string;
  etaMins: number;
  isDefault?: boolean;
  lat?: number;
  lng?: number;
  darkStoreName?: string;
  darkStoreLat?: number;
  darkStoreLng?: number;
}

export type OrderStatus = 'confirmed' | 'packing' | 'out_for_delivery' | 'delivered' | 'cancelled';

export interface OrderItemSnapshot {
  productId: string;
  variantId: string;
  name: string;
  brand: string;
  variantLabel: string;
  artwork: ArtworkKind;
  imageUrl?: string;
  accentColor: string;
  secondaryColor: string;
  packBadgeText: string;
  price: number;
  mrp: number;
  quantity: number;
}

export interface SupportTicket {
  id: string;
  subject: string;
  message: string;
  orderId?: string;
  createdAt: string;
  status: 'open' | 'resolved';
}

export interface Order {
  id: string;
  createdAt: string;
  items: OrderItemSnapshot[];
  itemTotal: number;
  mrpTotal: number;
  handlingFee: number;
  deliveryFee: number;
  tip: number;
  couponCode: string | null;
  couponDiscount: number;
  walletUsed: number;
  grandTotal: number;
  paymentMethod: string;
  deliveryInstruction: string;
  address: Address;
  status: OrderStatus;
  riderName: string;
  riderRating: number;
  etaMins: number;
  deliveryOtp?: string;
}
