import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  AVAILABLE_COUPONS,
  PRESET_LOCATIONS,
  SEARCH_SUGGESTIONS,
  calculateDynamicEtaMins,
  getRiderCheckpointLabel,
} from '../data/couponsAndLocations';

function defaultProgressForStatus(status: OrderStatus): number {
  if (status === 'delivered') return 1;
  if (status === 'out_for_delivery') return 0.18;
  // Confirmed and Packing stay stationary (0 route progress) at ZapMart Center until dispatched
  return 0;
}

export function getOrderOtp(order: { id: string; deliveryOtp?: string }): string {
  if (order.deliveryOtp && /^\d{4}$/.test(order.deliveryOtp)) {
    return order.deliveryOtp;
  }
  let hash = 0;
  for (let i = 0; i < order.id.length; i++) {
    hash = (hash * 31 + order.id.charCodeAt(i)) % 9000;
  }
  return String(1000 + hash);
}
import { PRODUCTS as INITIAL_PRODUCTS } from '../data/products';
import {
  Address,
  ArtworkKind,
  CartItem,
  Coupon,
  DietaryType,
  Order,
  OrderItemSnapshot,
  OrderStatus,
  Product,
  StoreTabId,
  SupportTicket,
} from '../types';

export interface CapturedGpsAddress {
  ok: boolean;
  lat?: number;
  lng?: number;
  title?: string;
  area?: string;
  addressLine?: string;
  city?: string;
  pincode?: string;
  darkStoreName?: string;
  darkStoreLat?: number;
  darkStoreLng?: number;
  error?: string;
}

function haversineDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
}

export interface UserAccount {
  phone: string;
  name: string;
  cashBalance: number;
  hasDailyPass: boolean;
}

export interface NewProductInput {
  name: string;
  brand: string;
  tab: StoreTabId;
  categoryId: string;
  categoryName: string;
  artwork: ArtworkKind;
  imageUrl?: string;
  packBadgeText: string;
  dietary: DietaryType;
  price: number;
  mrp: number;
  superSaverPrice: number;
  initialStock: number;
  description: string;
}

interface CartTotals {
  itemCount: number;
  itemTotal: number;
  mrpTotal: number;
  productSavings: number;
  handlingFee: number;
  deliveryFee: number;
  freeDeliveryRemaining: number;
  tipAmount: number;
  couponDiscount: number;
  walletDiscount: number;
  grandTotal: number;
  totalSavings: number;
}

interface StoreContextValue {
  // Dynamic catalog & inventory
  products: Product[];
  addProduct: (input: NewProductInput) => Product;
  updateProductPricing: (
    productId: string,
    variantId: string,
    price: number,
    superSaverPrice: number,
    mrp?: number
  ) => void;
  deleteProduct: (productId: string) => void;
  addProductReview: (productId: string, userName: string, rating: number, comment: string) => void;
  stockMap: Record<string, number>;
  getVariantStock: (productId: string, variantId: string) => number;
  updateVariantStock: (productId: string, variantId: string, stock: number) => void;
  restockAll: () => void;
  resetStoreDefaults: () => void;

  // Navigation & search
  activeTab: StoreTabId;
  setActiveTab: (tab: StoreTabId) => void;
  selectedCategoryId: string | null;
  setSelectedCategoryId: (id: string | null) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  recentSearches: string[];
  addRecentSearch: (q: string) => void;
  removeRecentSearch: (q: string) => void;
  clearRecentSearches: () => void;
  trendingSearches: string[];
  recentViewedIds: string[];
  superSaverMode: boolean;
  toggleSuperSaver: () => void;

  // Product variants & wishlist
  selectedVariants: Record<string, string>;
  setProductVariant: (productId: string, variantId: string) => void;
  getSelectedVariant: (product: Product) => Product['variants'][number];
  getEffectivePrice: (product: Product, variantId?: string) => number;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;

  // Cart
  cart: CartItem[];
  addToCart: (productId: string, variantId?: string) => void;
  incrementItem: (productId: string, variantId: string) => void;
  decrementItem: (productId: string, variantId: string) => void;
  removeItem: (productId: string, variantId: string) => void;
  clearCart: () => void;
  getItemQty: (productId: string, variantId?: string) => number;
  cartTotals: CartTotals;

  // Dynamic coupons, tips, instructions, wallet
  coupons: Coupon[];
  createCoupon: (coupon: Coupon) => { ok: boolean; message: string };
  deleteCoupon: (code: string) => void;
  appliedCoupon: Coupon | null;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  tipAmount: number;
  setTipAmount: (amt: number) => void;
  deliveryInstruction: string;
  setDeliveryInstruction: (ins: string) => void;
  useWalletCash: boolean;
  setUseWalletCash: (val: boolean) => void;

  // Location & addresses
  addresses: Address[];
  selectedAddress: Address;
  selectAddress: (addr: Address) => void;
  addAddress: (addr: Omit<Address, 'id'>) => void;
  updateAddress: (id: string, patch: Partial<Address>) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  captureCurrentCoordinates: () => Promise<CapturedGpsAddress>;
  acceptCurrentLocation: (
    closeModal?: boolean
  ) => Promise<{ ok: boolean; address?: Address; error?: string }>;

  // User, wallet & auth
  user: UserAccount | null;
  loginWithPhone: (phone: string, name?: string) => void;
  updateUserProfile: (name: string) => void;
  topUpWallet: (amount: number) => void;
  logout: () => void;
  activateDailyPass: () => void;
  toggleDailyPass: () => void;

  // Orders & live tracking
  orders: Order[];
  placeOrder: (paymentMethod: string) => Order;
  startDemoDeliveryOrder: () => Order;
  reorderOrder: (order: Order) => void;
  cancelOrder: (orderId: string) => void;
  advanceOrderStage: (orderId: string) => void;
  setOrderStatus: (orderId: string, status: OrderStatus) => void;
  verifyDeliveryOtp: (orderId: string, enteredOtp: string) => { ok: boolean; message: string };
  orderProgressMap: Record<string, number>;
  getOrderProgress: (orderId: string) => number;
  getOrderCheckpoint: (order: Order) => string;
  trackerPaused: boolean;
  setTrackerPaused: React.Dispatch<React.SetStateAction<boolean>>;
  trackerFastMode: boolean;
  setTrackerFastMode: React.Dispatch<React.SetStateAction<boolean>>;
  resetOrderRoute: (orderId: string) => void;
  openLiveTracker: () => void;
  isTrackerOpen: boolean;
  setIsTrackerOpen: (v: boolean) => void;
  googleMapsApiKey: string;
  setGoogleMapsApiKey: (key: string) => void;

  // Support tickets
  supportTickets: SupportTicket[];
  submitSupportTicket: (subject: string, message: string, orderId?: string) => SupportTicket;

  // Age gate for Paan Corner
  paanVerified: boolean;
  verifyPaanAge: () => void;
  openPaanCorner: () => void;

  // UI modals & drawers
  isCartOpen: boolean;
  setIsCartOpen: (v: boolean) => void;
  isLocationOpen: boolean;
  setIsLocationOpen: (v: boolean) => void;
  isLoginOpen: boolean;
  setIsLoginOpen: (v: boolean) => void;
  isProfileOpen: boolean;
  setIsProfileOpen: (v: boolean) => void;
  isCouponOpen: boolean;
  setIsCouponOpen: (v: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (v: boolean) => void;
  isPaanGateOpen: boolean;
  setIsPaanGateOpen: (v: boolean) => void;
  isStoreManagerOpen: boolean;
  setIsStoreManagerOpen: (v: boolean) => void;
  isSupportOpen: boolean;
  setIsSupportOpen: (v: boolean) => void;
  activeProduct: Product | null;
  openProductDetail: (product: Product) => void;
  closeProductDetail: () => void;
  trackingOrderId: string | null;
  setTrackingOrderId: (id: string | null) => void;

  // Toast
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const STORAGE_KEYS = {
  PRODUCTS: 'zapmart_products_v2',
  STOCK: 'zapmart_stock_v1',
  COUPONS: 'zapmart_coupons_v1',
  CART: 'zapmart_cart_v1',
  USER: 'zapmart_user_v1',
  ORDERS: 'zapmart_orders_v1',
  ADDRESSES: 'zapmart_addresses_v1',
  SELECTED_ADDR: 'zapmart_selected_addr_v1',
  RECENT_SEARCH: 'zapmart_recent_search_v1',
  TRENDING_SEARCH: 'zapmart_trending_search_v1',
  RECENT_VIEWED: 'zapmart_recent_viewed_v1',
  WISHLIST: 'zapmart_wishlist_v1',
  PAAN: 'zapmart_paan_verified_v1',
  GMAPS_KEY: 'zapmart_gmaps_key_v1',
  TICKETS: 'zapmart_support_tickets_v1',
  ORDER_PROGRESS: 'zapmart_order_progress_v1',
};

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function buildInitialStockMap(products: Product[]): Record<string, number> {
  const map: Record<string, number> = {};
  products.forEach((p, idx) => {
    p.variants.forEach((v, vIdx) => {
      // Deterministic realistic dark-store stock between 6 and 24
      map[`${p.id}:${v.id}`] = v.inStock ? 8 + ((idx * 5 + vIdx * 3) % 17) : 0;
    });
  });
  return map;
}

function mergeInitialProducts(): Product[] {
  const saved = loadJSON<Product[] | null>(STORAGE_KEYS.PRODUCTS, null);
  if (!saved || !Array.isArray(saved) || saved.length === 0) return INITIAL_PRODUCTS;
  const initialMap = new Map(INITIAL_PRODUCTS.map((p) => [p.id, p]));
  return saved.map((p) => {
    const base = initialMap.get(p.id);
    if (base && !p.imageUrl && base.imageUrl) {
      return { ...p, imageUrl: base.imageUrl };
    }
    return p;
  });
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(mergeInitialProducts);
  const [stockMap, setStockMap] = useState<Record<string, number>>(() => {
    const initial = buildInitialStockMap(INITIAL_PRODUCTS);
    const saved = loadJSON<Record<string, number> | null>(STORAGE_KEYS.STOCK, null);
    return saved ? { ...initial, ...saved } : initial;
  });
  const [coupons, setCoupons] = useState<Coupon[]>(() =>
    loadJSON(STORAGE_KEYS.COUPONS, AVAILABLE_COUPONS)
  );

  const [activeTab, setActiveTabState] = useState<StoreTabId>('all');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    loadJSON(STORAGE_KEYS.RECENT_SEARCH, ['Amul Milk', 'Cold Coffee', 'Avocado', "Lay's"])
  );
  const [trendingSearches, setTrendingSearches] = useState<string[]>(() =>
    loadJSON(STORAGE_KEYS.TRENDING_SEARCH, SEARCH_SUGGESTIONS)
  );
  const [recentViewedIds, setRecentViewedIds] = useState<string[]>(() =>
    loadJSON(STORAGE_KEYS.RECENT_VIEWED, [])
  );
  const [superSaverMode, setSuperSaverMode] = useState(false);

  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [wishlist, setWishlist] = useState<string[]>(() => loadJSON(STORAGE_KEYS.WISHLIST, []));
  const [cart, setCart] = useState<CartItem[]>(() => loadJSON(STORAGE_KEYS.CART, []));

  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [tipAmount, setTipAmount] = useState(0);
  const [deliveryInstruction, setDeliveryInstruction] = useState('Leave at door');
  const [useWalletCash, setUseWalletCash] = useState(false);

  const [addresses, setAddresses] = useState<Address[]>(() =>
    loadJSON(STORAGE_KEYS.ADDRESSES, PRESET_LOCATIONS)
  );
  const [selectedAddress, setSelectedAddress] = useState<Address>(() => {
    const saved = loadJSON(STORAGE_KEYS.SELECTED_ADDR, PRESET_LOCATIONS[0]);
    return { ...saved, etaMins: calculateDynamicEtaMins(saved) };
  });

  const [user, setUser] = useState<UserAccount | null>(() => loadJSON(STORAGE_KEYS.USER, null));
  const [orders, setOrders] = useState<Order[]>(() => loadJSON(STORAGE_KEYS.ORDERS, []));
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>(() =>
    loadJSON(STORAGE_KEYS.TICKETS, [])
  );
  const [orderProgressMap, setOrderProgressMap] = useState<Record<string, number>>(() => {
    const saved = loadJSON<Record<string, number>>(STORAGE_KEYS.ORDER_PROGRESS, {});
    const hydrated: Record<string, number> = { ...saved };
    for (const o of loadJSON<Order[]>(STORAGE_KEYS.ORDERS, [])) {
      if (hydrated[o.id] === undefined) {
        hydrated[o.id] = defaultProgressForStatus(o.status);
      } else if (o.status === 'delivered') {
        hydrated[o.id] = 1;
      } else if (o.status === 'confirmed' || o.status === 'packing' || o.status === 'cancelled') {
        hydrated[o.id] = 0;
      } else if (hydrated[o.id] > 0.98) {
        hydrated[o.id] = 0.98;
      }
    }
    return hydrated;
  });
  const [trackerPaused, setTrackerPaused] = useState<boolean>(false);
  const [trackerFastMode, setTrackerFastMode] = useState<boolean>(false);

  const ordersRef = useRef(orders);
  const progressRef = useRef(orderProgressMap);
  useEffect(() => {
    ordersRef.current = orders;
  }, [orders]);
  useEffect(() => {
    progressRef.current = orderProgressMap;
  }, [orderProgressMap]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ORDER_PROGRESS, JSON.stringify(orderProgressMap));
  }, [orderProgressMap]);

  useEffect(() => {
    setOrderProgressMap((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const o of orders) {
        if (next[o.id] === undefined) {
          next[o.id] = defaultProgressForStatus(o.status);
          changed = true;
        } else if (o.status === 'delivered' && next[o.id] < 1) {
          next[o.id] = 1;
          changed = true;
        } else if (
          (o.status === 'confirmed' || o.status === 'packing' || o.status === 'cancelled') &&
          next[o.id] !== 0
        ) {
          next[o.id] = 0;
          changed = true;
        } else if (o.status === 'out_for_delivery' && next[o.id] > 0.98) {
          next[o.id] = 0.98;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [orders]);

  const hasLiveActiveOrder = orders.some(
    (o) => o.status !== 'delivered' && o.status !== 'cancelled'
  );

  useEffect(() => {
    if (trackerPaused || !hasLiveActiveOrder) return;

    // Packaging center automation: Confirmed -> Packing (rider stays at hub) -> On the Way (rider exits hub) up to doorstep (0.98)
    const stepPerTick = trackerFastMode ? 0.16 : 0.11;
    const timer = window.setInterval(() => {
      const currentOrders = ordersRef.current;
      const currentProgress = progressRef.current;
      const progressUpdates: Record<string, number> = {};
      const statusUpdates: Record<string, OrderStatus> = {};

      for (const o of currentOrders) {
        if (o.status === 'delivered' || o.status === 'cancelled') continue;
        if (o.status === 'confirmed') {
          statusUpdates[o.id] = 'packing';
          if ((currentProgress[o.id] ?? 0) !== 0) progressUpdates[o.id] = 0;
        } else if (o.status === 'packing') {
          statusUpdates[o.id] = 'out_for_delivery';
          progressUpdates[o.id] = Math.max(0.15, currentProgress[o.id] ?? 0);
        } else {
          const cur = Math.max(0.15, currentProgress[o.id] ?? 0.15);
          const next = Math.min(0.98, Number((cur + stepPerTick).toFixed(4)));
          if (next !== cur) {
            progressUpdates[o.id] = next;
          }
        }
      }

      if (Object.keys(progressUpdates).length > 0) {
        setOrderProgressMap((prev) => ({ ...prev, ...progressUpdates }));
      }
      if (Object.keys(statusUpdates).length > 0) {
        setOrders((prev) =>
          prev.map((o) => (statusUpdates[o.id] ? { ...o, status: statusUpdates[o.id] } : o))
        );
      }
    }, 10000);

    return () => window.clearInterval(timer);
  }, [trackerPaused, trackerFastMode, hasLiveActiveOrder]);
  const [paanVerified, setPaanVerified] = useState<boolean>(() =>
    loadJSON(STORAGE_KEYS.PAAN, false)
  );

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLocationOpen, setIsLocationOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isCouponOpen, setIsCouponOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isPaanGateOpen, setIsPaanGateOpen] = useState(false);
  const [isStoreManagerOpen, setIsStoreManagerOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [activeProductId, setActiveProductId] = useState<string | null>(null);
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(null);
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [googleMapsApiKey, setGoogleMapsApiKeyState] = useState<string>(() => {
    const envKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
    if (envKey) return envKey;
    try {
      return localStorage.getItem(STORAGE_KEYS.GMAPS_KEY) || '';
    } catch {
      return '';
    }
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const activeProduct = useMemo(
    () => products.find((p) => p.id === activeProductId) || null,
    [products, activeProductId]
  );

  const showToast = (msg: string) => setToastMessage(msg);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STOCK, JSON.stringify(stockMap));
  }, [stockMap]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.COUPONS, JSON.stringify(coupons));
  }, [coupons]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ADDRESSES, JSON.stringify(addresses));
  }, [addresses]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SELECTED_ADDR, JSON.stringify(selectedAddress));
  }, [selectedAddress]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RECENT_SEARCH, JSON.stringify(recentSearches));
  }, [recentSearches]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TRENDING_SEARCH, JSON.stringify(trendingSearches));
  }, [trendingSearches]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RECENT_VIEWED, JSON.stringify(recentViewedIds));
  }, [recentViewedIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PAAN, JSON.stringify(paanVerified));
  }, [paanVerified]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(supportTickets));
  }, [supportTickets]);

  const setGoogleMapsApiKey = (key: string) => {
    const clean = key.trim();
    setGoogleMapsApiKeyState(clean);
    try {
      if (clean) localStorage.setItem(STORAGE_KEYS.GMAPS_KEY, clean);
      else localStorage.removeItem(STORAGE_KEYS.GMAPS_KEY);
    } catch {
      // Ignore storage errors
    }
    showToast(clean ? 'Google Maps API key connected!' : 'Google Maps API key cleared');
  };

  const getVariantStock = (productId: string, variantId: string): number => {
    const key = `${productId}:${variantId}`;
    return key in stockMap ? stockMap[key] : 12;
  };

  const updateVariantStock = (productId: string, variantId: string, stock: number) => {
    const clamped = Math.max(0, Math.min(999, Math.round(stock)));
    setStockMap((prev) => ({ ...prev, [`${productId}:${variantId}`]: clamped }));
  };

  const restockAll = () => {
    const fresh = buildInitialStockMap(products);
    setStockMap(fresh);
    showToast('All dark-store inventory restocked!');
  };

  const addProduct = (input: NewProductInput): Product => {
    const id = `custom-${Date.now()}`;
    const newProd: Product = {
      id,
      name: input.name.trim(),
      brand: input.brand.trim() || 'ZapMart Select',
      tab: input.tab,
      categoryId: input.categoryId,
      categoryName: input.categoryName,
      artwork: input.artwork,
      imageUrl: input.imageUrl?.trim() || undefined,
      accentColor: '#2E0B5E',
      secondaryColor: '#F3E8FF',
      packBadgeText: input.packBadgeText.trim() || '1 Unit',
      dietary: input.dietary,
      rating: 4.8,
      reviewCount: '1',
      deliveryMins: selectedAddress.etaMins,
      isTrending: true,
      variants: [
        {
          id: 'v1',
          label: input.packBadgeText.trim() || '1 Unit',
          price: input.price,
          mrp: Math.max(input.price, input.mrp),
          superSaverPrice: Math.min(input.price, input.superSaverPrice),
          inStock: input.initialStock > 0,
        },
      ],
      description:
        input.description.trim() || 'Added directly via ZapMart Live Store Manager.',
      highlights: {
        shelfLife: 'Fresh Stock',
        origin: 'ZapMart Local Hub',
        storageTip: 'Store in a cool, dry place',
        keyFeature: '10-minute express dark-store dispatch',
      },
      reviews: [
        {
          id: `r-${Date.now()}`,
          userName: user?.name || 'Store Curator',
          rating: 5,
          date: 'Just now',
          comment: 'Freshly stocked in our local dark store!',
          verified: true,
        },
      ],
      tags: [
        input.name.toLowerCase(),
        input.brand.toLowerCase(),
        input.categoryName.toLowerCase(),
        input.tab,
      ],
    };
    setProducts((prev) => [newProd, ...prev]);
    setStockMap((prev) => ({ ...prev, [`${id}:v1`]: Math.max(0, input.initialStock) }));
    showToast(`Added "${newProd.name}" to live catalog!`);
    return newProd;
  };

  const updateProductPricing = (
    productId: string,
    variantId: string,
    price: number,
    superSaverPrice: number,
    mrp?: number
  ) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        return {
          ...p,
          variants: p.variants.map((v) =>
            v.id === variantId
              ? {
                  ...v,
                  price: Math.max(1, Math.round(price)),
                  superSaverPrice: Math.max(1, Math.round(superSaverPrice)),
                  mrp: mrp !== undefined ? Math.max(price, Math.round(mrp)) : Math.max(v.mrp, price),
                }
              : v
          ),
        };
      })
    );
    showToast('Updated live product price');
  };

  const deleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setCart((prev) => prev.filter((c) => c.productId !== productId));
    if (activeProductId === productId) setActiveProductId(null);
    showToast('Product removed from catalog');
  };

  const addProductReview = (
    productId: string,
    userName: string,
    rating: number,
    comment: string
  ) => {
    const cleanComment = comment.trim();
    if (!cleanComment) return;
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const newRev = {
          id: `rev-${Date.now()}`,
          userName: userName.trim() || 'ZapMart Shopper',
          rating,
          date: 'Just now',
          comment: cleanComment,
          verified: true,
        };
        const countNum = p.reviews.length;
        const nextRating = Number(((p.rating * Math.max(countNum, 5) + rating) / (Math.max(countNum, 5) + 1)).toFixed(1));
        const parsedCount = p.reviewCount.endsWith('k')
          ? p.reviewCount
          : String((parseInt(p.reviewCount, 10) || countNum) + 1);
        return {
          ...p,
          rating: nextRating,
          reviewCount: parsedCount,
          reviews: [newRev, ...p.reviews],
        };
      })
    );
    showToast('Thank you! Review published live');
  };

  const resetStoreDefaults = () => {
    setProducts(INITIAL_PRODUCTS);
    setStockMap(buildInitialStockMap(INITIAL_PRODUCTS));
    setCoupons(AVAILABLE_COUPONS);
    setTrendingSearches(SEARCH_SUGGESTIONS);
    showToast('Catalog, inventory & coupons reset to defaults');
  };

  const setActiveTab = (tab: StoreTabId) => {
    setActiveTabState(tab);
    setSelectedCategoryId(null);
    setSearchQuery('');
  };

  const addRecentSearch = (q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setRecentSearches((prev) =>
      [clean, ...prev.filter((x) => x.toLowerCase() !== clean.toLowerCase())].slice(0, 6)
    );
    setTrendingSearches((prev) => {
      const exists = prev.some((x) => x.toLowerCase() === clean.toLowerCase());
      if (exists) {
        return [clean, ...prev.filter((x) => x.toLowerCase() !== clean.toLowerCase())].slice(0, 12);
      }
      return [clean, ...prev].slice(0, 12);
    });
  };

  const removeRecentSearch = (q: string) => {
    setRecentSearches((prev) => prev.filter((x) => x !== q));
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
  };

  const toggleSuperSaver = () => {
    setSuperSaverMode((prev) => {
      const next = !prev;
      showToast(
        next
          ? 'Super Saver ON! Extra savings unlocked across groceries'
          : 'Super Saver switched off'
      );
      return next;
    });
  };

  const setProductVariant = (productId: string, variantId: string) => {
    setSelectedVariants((prev) => ({ ...prev, [productId]: variantId }));
  };

  const getSelectedVariant = (product: Product) => {
    const chosenId = selectedVariants[product.id];
    return product.variants.find((v) => v.id === chosenId) || product.variants[0];
  };

  const getEffectivePrice = (product: Product, variantId?: string) => {
    const variant =
      (variantId ? product.variants.find((v) => v.id === variantId) : undefined) ||
      getSelectedVariant(product);
    return superSaverMode ? variant.superSaverPrice : variant.price;
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      showToast(exists ? 'Removed from Saved Items' : 'Saved to Favorites');
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const addToCart = (productId: string, variantId?: string) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;
    const vid = variantId || getSelectedVariant(prod).id;
    const avail = getVariantStock(productId, vid);
    const currentQty = getItemQty(productId, vid);
    if (avail <= 0) {
      showToast('Sorry, this pack is currently out of stock');
      return;
    }
    if (currentQty >= avail) {
      showToast(`Only ${avail} units available in dark store`);
      return;
    }
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.productId === productId && i.variantId === vid);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [...prev, { productId, variantId: vid, quantity: 1 }];
    });
  };

  const incrementItem = (productId: string, variantId: string) => {
    const avail = getVariantStock(productId, variantId);
    const cur = getItemQty(productId, variantId);
    if (cur >= avail) {
      showToast(`Max ${avail} units available right now`);
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId && i.variantId === variantId
          ? { ...i, quantity: i.quantity + 1 }
          : i
      )
    );
  };

  const decrementItem = (productId: string, variantId: string) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.productId === productId && i.variantId === variantId
            ? { ...i, quantity: i.quantity - 1 }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const removeItem = (productId: string, variantId: string) => {
    setCart((prev) =>
      prev.filter((i) => !(i.productId === productId && i.variantId === variantId))
    );
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
    setTipAmount(0);
    setUseWalletCash(false);
  };

  const getItemQty = (productId: string, variantId?: string) => {
    if (variantId) {
      return cart.find((i) => i.productId === productId && i.variantId === variantId)?.quantity || 0;
    }
    return cart.filter((i) => i.productId === productId).reduce((acc, i) => acc + i.quantity, 0);
  };

  const cartTotals = useMemo<CartTotals>(() => {
    let itemCount = 0;
    let itemTotal = 0;
    let mrpTotal = 0;
    let cafeSubtotal = 0;

    for (const item of cart) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) continue;
      const variant = product.variants.find((v) => v.id === item.variantId) || product.variants[0];
      const unitPrice = superSaverMode ? variant.superSaverPrice : variant.price;
      itemCount += item.quantity;
      itemTotal += unitPrice * item.quantity;
      mrpTotal += variant.mrp * item.quantity;
      if (product.tab === 'cafe') {
        cafeSubtotal += unitPrice * item.quantity;
      }
    }

    const productSavings = Math.max(0, mrpTotal - itemTotal);
    const hasDaily = Boolean(user?.hasDailyPass);
    const freeDeliveryThreshold = 99;
    const freeDeliveryRemaining = Math.max(0, freeDeliveryThreshold - itemTotal);

    const isFreeDeliveryCoupon = appliedCoupon?.discountType === 'free_delivery';
    const deliveryFee =
      itemCount === 0 || itemTotal >= freeDeliveryThreshold || hasDaily || isFreeDeliveryCoupon
        ? 0
        : 25;

    const handlingFee = itemCount === 0 || hasDaily ? 0 : 4;

    let couponDiscount = 0;
    if (appliedCoupon && itemTotal >= appliedCoupon.minOrder) {
      if (appliedCoupon.discountType === 'flat') {
        couponDiscount = appliedCoupon.discountValue;
      } else if (appliedCoupon.discountType === 'percent') {
        const base = appliedCoupon.code === 'CAFE20' ? cafeSubtotal || itemTotal : itemTotal;
        const raw = Math.round((base * appliedCoupon.discountValue) / 100);
        couponDiscount = appliedCoupon.maxDiscount
          ? Math.min(raw, appliedCoupon.maxDiscount)
          : raw;
      }
    }

    const maxWalletUsable = user
      ? Math.min(user.cashBalance, Math.max(0, itemTotal - couponDiscount), 50)
      : 0;
    const walletDiscount = useWalletCash ? maxWalletUsable : 0;

    const grandTotal = Math.max(
      0,
      itemTotal + handlingFee + deliveryFee + tipAmount - couponDiscount - walletDiscount
    );

    const totalSavings =
      productSavings +
      couponDiscount +
      walletDiscount +
      (deliveryFee === 0 && itemCount > 0 ? 25 : 0) +
      (hasDaily && itemCount > 0 ? 4 : 0);

    return {
      itemCount,
      itemTotal,
      mrpTotal,
      productSavings,
      handlingFee,
      deliveryFee,
      freeDeliveryRemaining,
      tipAmount,
      couponDiscount,
      walletDiscount,
      grandTotal,
      totalSavings,
    };
  }, [cart, products, superSaverMode, user, appliedCoupon, tipAmount, useWalletCash]);

  // Auto-clear applied coupon if cart value drops below minOrder
  useEffect(() => {
    if (appliedCoupon && cartTotals.itemTotal < appliedCoupon.minOrder) {
      setAppliedCoupon(null);
    }
  }, [appliedCoupon, cartTotals.itemTotal]);

  const applyCoupon = (code: string) => {
    const clean = code.trim().toUpperCase();
    const found = coupons.find((c) => c.code === clean);
    if (!found) {
      return { ok: false, message: 'Invalid coupon code. Check available offers below.' };
    }
    if (cartTotals.itemTotal < found.minOrder) {
      return {
        ok: false,
        message: `Add items worth ₹${found.minOrder - cartTotals.itemTotal} more to apply ${found.code}.`,
      };
    }
    setAppliedCoupon(found);
    showToast(`Coupon ${found.code} applied!`);
    return { ok: true, message: `${found.code} applied successfully!` };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    showToast('Coupon removed');
  };

  const createCoupon = (coupon: Coupon) => {
    const cleanCode = coupon.code.trim().toUpperCase();
    if (!cleanCode) return { ok: false, message: 'Coupon code is required' };
    if (coupons.some((c) => c.code === cleanCode)) {
      return { ok: false, message: `Coupon ${cleanCode} already exists` };
    }
    const normalized: Coupon = { ...coupon, code: cleanCode };
    setCoupons((prev) => [normalized, ...prev]);
    showToast(`Coupon ${cleanCode} created!`);
    return { ok: true, message: `Created coupon ${cleanCode}` };
  };

  const deleteCoupon = (code: string) => {
    setCoupons((prev) => prev.filter((c) => c.code !== code));
    if (appliedCoupon?.code === code) setAppliedCoupon(null);
    showToast(`Coupon ${code} removed`);
  };

  const selectAddress = (addr: Address) => {
    const withEta = { ...addr, etaMins: calculateDynamicEtaMins(addr) };
    setSelectedAddress(withEta);
    setIsLocationOpen(false);
    showToast(`Delivering to ${withEta.area} in ${withEta.etaMins} mins`);
  };

  const addAddress = (addr: Omit<Address, 'id'>) => {
    const createdBase: Address = { ...addr, id: `addr-${Date.now()}` };
    const created = { ...createdBase, etaMins: calculateDynamicEtaMins(createdBase) };
    setAddresses((prev) => [created, ...prev]);
    setSelectedAddress(created);
    setIsLocationOpen(false);
    showToast(`Saved ${created.label} address (${created.area}) · ${created.etaMins} min ETA`);
  };

  const updateAddress = (id: string, patch: Partial<Address>) => {
    setAddresses((prev) =>
      prev.map((a) => {
        if (a.id !== id) return a;
        const merged = { ...a, ...patch };
        return { ...merged, etaMins: calculateDynamicEtaMins(merged) };
      })
    );
    if (selectedAddress.id === id) {
      const merged = { ...selectedAddress, ...patch };
      setSelectedAddress({ ...merged, etaMins: calculateDynamicEtaMins(merged) });
    }
    showToast('Address updated');
  };

  const deleteAddress = (id: string) => {
    setAddresses((prev) => {
      if (prev.length <= 1) {
        showToast('Keep at least one delivery address');
        return prev;
      }
      const next = prev.filter((a) => a.id !== id);
      if (selectedAddress.id === id && next[0]) {
        setSelectedAddress({ ...next[0], etaMins: calculateDynamicEtaMins(next[0]) });
      }
      showToast('Address removed');
      return next;
    });
  };

  const setDefaultAddress = (id: string) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
    const target = addresses.find((a) => a.id === id);
    if (target) selectAddress({ ...target, isDefault: true });
  };

  const captureCurrentCoordinates = async (): Promise<CapturedGpsAddress> => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      return {
        ok: false,
        error: 'Location access is unavailable in this browser. Please select or add an address.',
      };
    }

    let pos: GeolocationPosition;
    try {
      pos = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 30000,
        });
      });
    } catch (err) {
      const geoErr = err as GeolocationPositionError | undefined;
      if (geoErr?.code === 1) {
        return {
          ok: false,
          error: 'Location permission was denied. Allow GPS permission in browser settings and retry.',
        };
      }
      if (geoErr?.code === 3) {
        return {
          ok: false,
          error: 'GPS lookup timed out. Please retry or pick/enter an address manually.',
        };
      }
      return {
        ok: false,
        error: 'Could not detect GPS coordinates right now. Please enter or pick an address.',
      };
    }

    const lat = Number(pos.coords.latitude.toFixed(5));
    const lng = Number(pos.coords.longitude.toFixed(5));

    let area = 'Current Location';
    let title = `Current GPS (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
    let addressLine = `Current GPS Pin · ${lat.toFixed(5)}°, ${lng.toFixed(5)}°`;
    let city = 'Live Zone';
    let pincode = '';

    // Try reverse-geocoding readable neighborhood, road, city, and pincode
    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 3500);
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=en`,
        { signal: controller.signal }
      );
      window.clearTimeout(timeoutId);
      if (res.ok) {
        const data = (await res.json()) as {
          display_name?: string;
          address?: Record<string, string | undefined>;
        };
        const a = data.address || {};
        const resolvedArea =
          a.suburb || a.neighbourhood || a.quarter || a.residential || a.road || a.village || a.town;
        const resolvedCity = a.city || a.town || a.state_district || a.county || a.state;
        const resolvedPin = a.postcode || '';
        const streetParts = [a.house_number, a.road, a.suburb || a.neighbourhood].filter(Boolean);

        if (resolvedArea) {
          area = resolvedArea;
          title = `${resolvedArea} (Current Location)`;
        }
        if (streetParts.length > 0) {
          addressLine = streetParts.join(', ');
        } else if (data.display_name) {
          addressLine = data.display_name.split(',').slice(0, 3).join(',').trim();
        }
        if (resolvedCity) city = resolvedCity;
        if (resolvedPin) pincode = resolvedPin;
      }
    } catch {
      // Offline or blocked reverse geocode falls back gracefully to exact GPS coordinates
    }

    // Match closest serviceable Dark Store hub within 4 km, or spin up local dispatch hub nearby
    let nearestPreset: Address | null = null;
    let nearestDistKm = Number.POSITIVE_INFINITY;
    for (const preset of PRESET_LOCATIONS) {
      if (preset.darkStoreLat !== undefined && preset.darkStoreLng !== undefined) {
        const dist = haversineDistanceKm(lat, lng, preset.darkStoreLat, preset.darkStoreLng);
        if (dist < nearestDistKm) {
          nearestDistKm = dist;
          nearestPreset = preset;
        }
      }
    }

    const usesPresetHub = nearestPreset && nearestDistKm <= 4;
    const darkStoreName = usesPresetHub
      ? nearestPreset!.darkStoreName || `ZapMart ${nearestPreset!.area} Hub`
      : `ZapMart ${area} Express Hub`;
    const darkStoreLat = usesPresetHub
      ? nearestPreset!.darkStoreLat!
      : Number((lat - 0.0068).toFixed(5));
    const darkStoreLng = usesPresetHub
      ? nearestPreset!.darkStoreLng!
      : Number((lng + 0.0074).toFixed(5));

    return {
      ok: true,
      lat,
      lng,
      title,
      area,
      addressLine,
      city,
      pincode,
      darkStoreName,
      darkStoreLat,
      darkStoreLng,
    };
  };

  const acceptCurrentLocation = async (
    closeModal = true
  ): Promise<{ ok: boolean; address?: Address; error?: string }> => {
    const gps = await captureCurrentCoordinates();
    if (!gps.ok || gps.lat === undefined || gps.lng === undefined) {
      if (gps.error) showToast(gps.error);
      return { ok: false, error: gps.error };
    }

    const base: Address = {
      id: 'addr-current-gps',
      label: 'Home',
      title: gps.title || 'Current Location',
      addressLine: gps.addressLine || `GPS ${gps.lat}, ${gps.lng}`,
      area: gps.area || 'Current Location',
      city: gps.city || 'Live Zone',
      pincode: gps.pincode || '',
      etaMins: 8,
      lat: gps.lat,
      lng: gps.lng,
      darkStoreName: gps.darkStoreName,
      darkStoreLat: gps.darkStoreLat,
      darkStoreLng: gps.darkStoreLng,
    };
    const withEta: Address = { ...base, etaMins: calculateDynamicEtaMins(base) };

    setAddresses((prev) => [withEta, ...prev.filter((a) => a.id !== 'addr-current-gps')]);
    setSelectedAddress(withEta);
    if (closeModal) setIsLocationOpen(false);
    showToast(`Current location accepted: ${withEta.area} (${withEta.etaMins} min ETA)`);
    return { ok: true, address: withEta };
  };

  const loginWithPhone = (phone: string, name = 'ZapMart Shopper') => {
    setUser((prev) =>
      prev
        ? { ...prev, phone, name: name || prev.name }
        : {
            phone,
            name,
            cashBalance: 150,
            hasDailyPass: false,
          }
    );
    setIsLoginOpen(false);
    showToast('Welcome to ZapMart! ₹150 ZapMart Cash ready to use');
  };

  const updateUserProfile = (name: string) => {
    const clean = name.trim();
    if (!clean || !user) return;
    setUser({ ...user, name: clean });
    showToast('Profile name updated');
  };

  const topUpWallet = (amount: number) => {
    if (!user || amount <= 0) return;
    setUser({ ...user, cashBalance: user.cashBalance + amount });
    showToast(`₹${amount} added to ZapMart Cash wallet!`);
  };

  const logout = () => {
    setUser(null);
    setUseWalletCash(false);
    setIsProfileOpen(false);
    showToast('Logged out successfully');
  };

  const activateDailyPass = () => {
    if (!user) {
      setIsLoginOpen(true);
      return;
    }
    setUser({ ...user, hasDailyPass: true });
    showToast('ZapMart Daily Pass activated! Free delivery & ₹0 handling fee unlocked');
  };

  const toggleDailyPass = () => {
    if (!user) {
      setIsLoginOpen(true);
      return;
    }
    const next = !user.hasDailyPass;
    setUser({ ...user, hasDailyPass: next });
    showToast(next ? 'ZapMart Daily Pass activated!' : 'ZapMart Daily Pass paused');
  };

  const placeOrder = (paymentMethod: string): Order => {
    const snapshots: OrderItemSnapshot[] = cart
      .map((item): OrderItemSnapshot | null => {
        const prod = products.find((p) => p.id === item.productId);
        if (!prod) return null;
        const variant = prod.variants.find((v) => v.id === item.variantId) || prod.variants[0];
        const unitPrice = superSaverMode ? variant.superSaverPrice : variant.price;
        return {
          productId: prod.id,
          variantId: variant.id,
          name: prod.name,
          brand: prod.brand,
          variantLabel: variant.label,
          artwork: prod.artwork,
          imageUrl: prod.imageUrl,
          accentColor: prod.accentColor,
          secondaryColor: prod.secondaryColor,
          packBadgeText: prod.packBadgeText,
          price: unitPrice,
          mrp: variant.mrp,
          quantity: item.quantity,
        };
      })
      .filter((x): x is OrderItemSnapshot => x !== null);

    // Decrement live dark-store stock
    setStockMap((prev) => {
      const next = { ...prev };
      for (const item of cart) {
        const k = `${item.productId}:${item.variantId}`;
        const cur = k in next ? next[k] : 12;
        next[k] = Math.max(0, cur - item.quantity);
      }
      return next;
    });

    const riders = ['Ronita Reang', 'Vikash Verma', 'Ramesh Kumar', 'Deepak Nair', 'Sandeep Yadav'];
    const order: Order = {
      id: `ZPM-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      items: snapshots,
      itemTotal: cartTotals.itemTotal,
      mrpTotal: cartTotals.mrpTotal,
      handlingFee: cartTotals.handlingFee,
      deliveryFee: cartTotals.deliveryFee,
      tip: cartTotals.tipAmount,
      couponCode: appliedCoupon?.code || null,
      couponDiscount: cartTotals.couponDiscount,
      walletUsed: cartTotals.walletDiscount,
      grandTotal: cartTotals.grandTotal,
      paymentMethod,
      deliveryInstruction,
      address: selectedAddress,
      status: 'confirmed',
      riderName: riders[Math.floor(Math.random() * riders.length)],
      riderRating: 4.9,
      etaMins: selectedAddress.etaMins,
      deliveryOtp: String(Math.floor(1000 + Math.random() * 9000)),
    };

    if (user) {
      const cashback = Math.min(25, Math.round(cartTotals.itemTotal * 0.05));
      setUser({
        ...user,
        cashBalance: Math.max(0, user.cashBalance - cartTotals.walletDiscount) + cashback,
      });
    }

    setOrders((prev) => [order, ...prev]);
    clearCart();
    setIsCheckoutOpen(false);
    setIsCartOpen(false);
    setTrackingOrderId(order.id);
    setIsTrackerOpen(true);
    showToast(`Order ${order.id} confirmed! Arriving in ${order.etaMins} mins`);
    return order;
  };

  const startDemoDeliveryOrder = (): Order => {
    const sampleProducts = products.slice(0, 3);
    const snapshots: OrderItemSnapshot[] = sampleProducts.map((prod) => {
      const v = prod.variants[0];
      return {
        productId: prod.id,
        variantId: v.id,
        name: prod.name,
        brand: prod.brand,
        variantLabel: v.label,
        artwork: prod.artwork,
        imageUrl: prod.imageUrl,
        accentColor: prod.accentColor,
        secondaryColor: prod.secondaryColor,
        packBadgeText: prod.packBadgeText,
        price: v.price,
        mrp: v.mrp,
        quantity: 1,
      };
    });
    const itemTotal = snapshots.reduce((s, i) => s + i.price, 0);
    const mrpTotal = snapshots.reduce((s, i) => s + i.mrp, 0);
    const riders = ['Ronita Reang', 'Vikash Verma', 'Ramesh Kumar', 'Deepak Nair', 'Sandeep Yadav'];
    const order: Order = {
      id: `ZPM-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      items: snapshots,
      itemTotal,
      mrpTotal,
      handlingFee: 0,
      deliveryFee: 0,
      tip: 0,
      couponCode: 'FREEDEL',
      couponDiscount: 0,
      walletUsed: 0,
      grandTotal: itemTotal,
      paymentMethod: 'UPI (Live Demo)',
      deliveryInstruction,
      address: selectedAddress,
      status: 'out_for_delivery',
      riderName: riders[Math.floor(Math.random() * riders.length)],
      riderRating: 4.9,
      etaMins: selectedAddress.etaMins,
      deliveryOtp: String(Math.floor(1000 + Math.random() * 9000)),
    };
    setOrders((prev) => [order, ...prev]);
    setTrackingOrderId(order.id);
    setIsTrackerOpen(true);
    showToast(`Live tracking started for order #${order.id}`);
    return order;
  };

  const openLiveTracker = () => {
    const active = orders.find((o) => o.status !== 'delivered' && o.status !== 'cancelled') || orders[0];
    if (active) {
      setTrackingOrderId(active.id);
    }
    setIsTrackerOpen(true);
  };

  const reorderOrder = (order: Order) => {
    setCart((prev) => {
      const next = [...prev];
      for (const item of order.items) {
        const idx = next.findIndex(
          (c) => c.productId === item.productId && c.variantId === item.variantId
        );
        if (idx >= 0) {
          next[idx] = { ...next[idx], quantity: next[idx].quantity + item.quantity };
        } else {
          next.push({
            productId: item.productId,
            variantId: item.variantId,
            quantity: item.quantity,
          });
        }
      }
      return next;
    });
    setIsProfileOpen(false);
    setIsCartOpen(true);
    showToast('Items added back to your cart');
  };

  const cancelOrder = (orderId: string) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target || target.status === 'delivered' || target.status === 'cancelled') return;

    // Restore stock
    setStockMap((prev) => {
      const next = { ...prev };
      for (const item of target.items) {
        const k = `${item.productId}:${item.variantId}`;
        next[k] = (k in next ? next[k] : 10) + item.quantity;
      }
      return next;
    });

    // Refund wallet used
    if (user && target.walletUsed > 0) {
      setUser({ ...user, cashBalance: user.cashBalance + target.walletUsed });
    }

    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: 'cancelled' } : o)));
    if (trackingOrderId === orderId) {
      setTrackingOrderId(null);
      setIsTrackerOpen(false);
    }
    showToast(`Order #${orderId} cancelled & inventory restored`);
  };

  const setOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    setOrderProgressMap((prev) => ({
      ...prev,
      [orderId]:
        status === 'delivered'
          ? 1
          : status === 'out_for_delivery'
          ? Math.max(prev[orderId] ?? 0, 0.15)
          : 0,
    }));
  };

  const advanceOrderStage = (orderId: string) => {
    // Packaging center staff can advance only up to 'out_for_delivery'; 'delivered' requires customer OTP verification
    const flow: OrderStatus[] = ['confirmed', 'packing', 'out_for_delivery'];
    const target = ordersRef.current.find((o) => o.id === orderId);
    if (!target || target.status === 'cancelled' || target.status === 'delivered') return;
    const idx = flow.indexOf(target.status);
    if (idx < 0 || idx >= flow.length - 1) return;
    const nextStatus = flow[idx + 1];
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
    setOrderProgressMap((prev) => ({
      ...prev,
      [orderId]:
        nextStatus === 'out_for_delivery' ? Math.max(prev[orderId] ?? 0, 0.15) : 0,
    }));
    showToast(
      `Packaging Center: #${orderId} moved to ${nextStatus === 'packing' ? 'Packing' : 'On the Way'}`
    );
  };

  const verifyDeliveryOtp = (
    orderId: string,
    enteredOtp: string
  ): { ok: boolean; message: string } => {
    const target = ordersRef.current.find((o) => o.id === orderId);
    if (!target) return { ok: false, message: 'Order not found.' };
    if (target.status === 'cancelled') {
      return { ok: false, message: 'Cancelled orders cannot be delivered.' };
    }
    if (target.status === 'delivered') {
      return { ok: true, message: 'Order is already delivered.' };
    }

    const cleanEntered = enteredOtp.replace(/\D/g, '');
    if (cleanEntered.length !== 4) {
      return { ok: false, message: 'Please enter the 4-digit OTP shared by customer.' };
    }

    const expectedOtp = getOrderOtp(target);
    if (cleanEntered !== expectedOtp) {
      return {
        ok: false,
        message: 'OTP does not match. Ask customer for their Order Status OTP.',
      };
    }

    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'delivered' } : o))
    );
    setOrderProgressMap((prev) => ({ ...prev, [orderId]: 1 }));
    showToast(`OTP verified! Order #${orderId} delivered`);
    return { ok: true, message: 'OTP verified — Order marked Delivered!' };
  };

  const resetOrderRoute = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'confirmed' } : o))
    );
    setOrderProgressMap((prev) => ({ ...prev, [orderId]: 0 }));
    setTrackerPaused(true);
  };

  const getOrderProgress = (orderId: string) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return 0.42;
    if (target.status === 'delivered') return 1;
    if (target.status === 'confirmed' || target.status === 'packing' || target.status === 'cancelled') {
      return 0;
    }
    return Math.max(0.15, orderProgressMap[orderId] ?? defaultProgressForStatus(target.status));
  };

  const getOrderCheckpoint = (order: Order) => {
    return getRiderCheckpointLabel(order.address, getOrderProgress(order.id));
  };

  const submitSupportTicket = (subject: string, message: string, orderId?: string): SupportTicket => {
    const ticket: SupportTicket = {
      id: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
      subject: subject.trim() || 'Order Inquiry',
      message: message.trim(),
      orderId: orderId?.trim() || undefined,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'open',
    };
    setSupportTickets((prev) => [ticket, ...prev]);
    showToast(`Support ticket #${ticket.id} created! Team will reply shortly`);
    return ticket;
  };

  const verifyPaanAge = () => {
    setPaanVerified(true);
    setIsPaanGateOpen(false);
    setActiveTabState('all');
    setSelectedCategoryId('paan-corner');
    showToast('Age verified · Welcome to Paan Corner');
  };

  const openPaanCorner = () => {
    if (paanVerified) {
      setActiveTabState('all');
      setSelectedCategoryId('paan-corner');
      setSearchQuery('');
    } else {
      setIsPaanGateOpen(true);
    }
  };

  const openProductDetail = (product: Product) => {
    setActiveProductId(product.id);
    setRecentViewedIds((prev) => [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 10));
  };

  const closeProductDetail = () => setActiveProductId(null);

  return (
    <StoreContext.Provider
      value={{
        products,
        addProduct,
        updateProductPricing,
        deleteProduct,
        addProductReview,
        stockMap,
        getVariantStock,
        updateVariantStock,
        restockAll,
        resetStoreDefaults,
        activeTab,
        setActiveTab,
        selectedCategoryId,
        setSelectedCategoryId,
        searchQuery,
        setSearchQuery,
        recentSearches,
        addRecentSearch,
        removeRecentSearch,
        clearRecentSearches,
        trendingSearches,
        recentViewedIds,
        superSaverMode,
        toggleSuperSaver,
        selectedVariants,
        setProductVariant,
        getSelectedVariant,
        getEffectivePrice,
        wishlist,
        toggleWishlist,
        cart,
        addToCart,
        incrementItem,
        decrementItem,
        removeItem,
        clearCart,
        getItemQty,
        cartTotals,
        coupons,
        createCoupon,
        deleteCoupon,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        tipAmount,
        setTipAmount,
        deliveryInstruction,
        setDeliveryInstruction,
        useWalletCash,
        setUseWalletCash,
        addresses,
        selectedAddress,
        selectAddress,
        addAddress,
        updateAddress,
        deleteAddress,
        setDefaultAddress,
        captureCurrentCoordinates,
        acceptCurrentLocation,
        user,
        loginWithPhone,
        updateUserProfile,
        topUpWallet,
        logout,
        activateDailyPass,
        toggleDailyPass,
        orders,
        placeOrder,
        startDemoDeliveryOrder,
        reorderOrder,
        cancelOrder,
        advanceOrderStage,
        setOrderStatus,
        verifyDeliveryOtp,
        orderProgressMap,
        getOrderProgress,
        getOrderCheckpoint,
        trackerPaused,
        setTrackerPaused,
        trackerFastMode,
        setTrackerFastMode,
        resetOrderRoute,
        openLiveTracker,
        isTrackerOpen,
        setIsTrackerOpen,
        googleMapsApiKey,
        setGoogleMapsApiKey,
        supportTickets,
        submitSupportTicket,
        paanVerified,
        verifyPaanAge,
        openPaanCorner,
        isCartOpen,
        setIsCartOpen,
        isLocationOpen,
        setIsLocationOpen,
        isLoginOpen,
        setIsLoginOpen,
        isProfileOpen,
        setIsProfileOpen,
        isCouponOpen,
        setIsCouponOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        isPaanGateOpen,
        setIsPaanGateOpen,
        isStoreManagerOpen,
        setIsStoreManagerOpen,
        isSupportOpen,
        setIsSupportOpen,
        activeProduct,
        openProductDetail,
        closeProductDetail,
        trackingOrderId,
        setTrackingOrderId,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
