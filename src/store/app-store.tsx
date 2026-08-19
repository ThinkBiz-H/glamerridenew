import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import * as authApi from "@/api/auth";
import * as cartApi from "@/api/cart";
import * as addressApi from "@/api/address";
import * as bookingApi from "@/api/booking";
import * as walletApi from "@/api/wallet";
import { resolveUserId } from "@/api/client";
import type {
  AddressApi,
  AuthUser,
  BookingApi,
  CartItemApi,
  WalletTransactionApi,
} from "@/types/api";

export type User = AuthUser;
export type Address = AddressApi;
export type Booking = BookingApi;
export type CartLine = CartItemApi;
export type AppNotification = {
  id: string;
  title: string;
  body: string;
  at: string;
  read: boolean;
};

// Kept separate from `Omit<Address, "uid">` — Address carries a
// `[key: string]: unknown` index signature (so unrecognized backend fields
// pass through untouched), and TS's Omit/Pick over an indexed type loses
// the concrete required-field typing on address/city/pincode. This is the
// plain, precisely-typed shape the "add address" forms actually fill in.
export type NewAddressInput = {
  id?: string;
  hno?: string;
  landmark?: string;
  address: string;
  city: string;
  pincode: string;
  lat_map?: string;
  long_map?: string;
};

// Only the authenticated user is persisted client-side. Cart, addresses,
// bookings and wallet all live on the server and are fetched with React
// Query, keyed off the user id — nothing user-specific is cached in
// localStorage anymore.
const SESSION_KEY = "glamride:session";

type NewCartLineInput = {
  id: string;
  name: string;
  price: number;
  image: string;
  categoryId?: string;
};

type Ctx = {
  // auth
  user: User | null;
  hydrated: boolean;
  login: (user: User) => void;
  logout: () => void;

  // cart
  cart: CartLine[];
  cartLoading: boolean;
  cartCount: number;
  cartTotal: number;
  addToCart: (item: NewCartLineInput) => Promise<void>;
  setQty: (item: NewCartLineInput, qty: number) => Promise<void>;
  removeFromCart: (item: NewCartLineInput) => Promise<void>;
  clearCartAfterBooking: () => void;
  // the category of the last-added service, used to fetch that category's
  // time slots at checkout (OLD threads the same value through localStorage
  // under the key `cid` — kept here as in-memory session state instead).
  lastCategoryId: string | null;

  // addresses
  addresses: Address[];
  addressesLoading: boolean;
  addAddress: (a: NewAddressInput) => Promise<Address | null>;

  // bookings
  bookings: Booking[];
  bookingsLoading: boolean;
  placeBooking: (payload: {
    childServiceIds: string[];
    mainServiceId: string;
    date: string;
    slot: string;
    address: Address;
    paymentStatus: "Cash" | "Online";
    transactionId?: string;
    finalAmount: number;
  }) => Promise<Booking | null>;

  // wallet
  walletBalance: string;
  walletTransactions: WalletTransactionApi[];
  walletLoading: boolean;

  // notifications — client-derived only; the backend has no notifications
  // endpoint (confirmed absent in OLD too), so these reflect real local
  // events (e.g. a booking you just placed) rather than seeded demo data.
  notifications: AppNotification[];
  markNotificationsRead: () => void;
};

const AppContext = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [lastCategoryId, setLastCategoryId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) setUser(JSON.parse(raw) as User);
    } catch {
      /* ignore corrupt/missing session */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user));
      else localStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
  }, [user, hydrated]);

  const uid = resolveUserId(user);

  const login = useCallback((u: User) => setUser(u), []);
  const logout = useCallback(() => {
    authApi.logout();
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  const pushNotification = useCallback((n: Omit<AppNotification, "id" | "at" | "read">) => {
    setNotifications((prev) => [
      { id: `n${Date.now()}`, at: "Just now", read: false, ...n },
      ...prev,
    ]);
  }, []);

  const markNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  // ---- Cart --------------------------------------------------------------
  const cartQuery = useQuery({
    queryKey: ["cart", uid],
    queryFn: () => cartApi.getCart(uid),
    enabled: Boolean(uid),
  });
  const cart = useMemo(() => cartQuery.data?.data ?? [], [cartQuery.data]);

  const invalidateCart = useCallback(
    () => queryClient.invalidateQueries({ queryKey: ["cart", uid] }),
    [queryClient, uid],
  );

  const addToCart = useCallback(
    async (item: NewCartLineInput) => {
      if (!uid) return;
      const existing = cart.find((c) => String(c.product_id) === String(item.id));
      const nextQty = (existing?.quantity ?? 0) + 1;
      if (item.categoryId) setLastCategoryId(item.categoryId);
      await cartApi.upsertCartItem({
        user_id: uid,
        product_id: item.id,
        product_name: item.name,
        product_price: String(item.price),
        product_image: item.image,
        quantity: nextQty,
      });
      invalidateCart();
    },
    [uid, cart, invalidateCart],
  );

  const setQty = useCallback(
    async (item: NewCartLineInput, qty: number) => {
      if (!uid) return;
      await cartApi.upsertCartItem({
        user_id: uid,
        product_id: item.id,
        product_name: item.name,
        product_price: String(item.price),
        product_image: item.image,
        quantity: Math.max(0, qty),
      });
      invalidateCart();
    },
    [uid, invalidateCart],
  );

  const removeFromCart = useCallback(
    async (item: NewCartLineInput) => {
      await cartApi.removeCartItem({
        user_id: uid,
        product_id: item.id,
        product_name: item.name,
        product_price: String(item.price),
        product_image: item.image,
      });
      invalidateCart();
    },
    [uid, invalidateCart],
  );

  // A booking succeeded server-side and already clears the cart there
  // (OLD zeroes every line via add_to_cart.php after add_booking.php
  // succeeds) — this just refreshes the local cache to match.
  const clearCartAfterBooking = useCallback(() => invalidateCart(), [invalidateCart]);

  // ---- Addresses -----------------------------------------------------------
  const addressesQuery = useQuery({
    queryKey: ["addresses", uid],
    queryFn: () => addressApi.getAddressList(uid),
    enabled: Boolean(uid),
  });
  const addresses = addressesQuery.data?.data ?? [];

  const addAddress = useCallback(
    async (a: NewAddressInput) => {
      if (!uid) return null;
      const res = await addressApi.saveAddress({ ...a, uid });
      if (res.ok) {
        queryClient.invalidateQueries({ queryKey: ["addresses", uid] });
      }
      return res.data;
    },
    [uid, queryClient],
  );

  // ---- Bookings --------------------------------------------------------
  const bookingsQuery = useQuery({
    queryKey: ["bookings", uid],
    queryFn: () => bookingApi.getBookings(uid),
    enabled: Boolean(uid),
  });
  const bookings = bookingsQuery.data?.data ?? [];

  const placeBooking = useCallback(
    async (payload: {
      childServiceIds: string[];
      mainServiceId: string;
      date: string;
      slot: string;
      address: Address;
      paymentStatus: "Cash" | "Online";
      transactionId?: string;
      finalAmount: number;
    }) => {
      if (!uid) return null;
      const fullAddress = [
        payload.address.hno,
        payload.address.landmark,
        payload.address.address,
        payload.address.city,
        payload.address.pincode,
      ]
        .filter(Boolean)
        .join(", ");

      const res = await bookingApi.createBooking({
        child_serviceid: payload.childServiceIds.join(","),
        main_serviceid: payload.mainServiceId,
        userid: uid,
        payment_status: payload.paymentStatus,
        transaction_id: payload.transactionId ?? "",
        booking_date_time: `${payload.date} ${payload.slot}`,
        user_address: fullAddress,
        booking_status: "0",
        user_lat_long: `${payload.address.lat_map || ""},${payload.address.long_map || ""}`,
        final_amount: payload.finalAmount,
      });

      if (res.ok) {
        queryClient.invalidateQueries({ queryKey: ["bookings", uid] });
        queryClient.invalidateQueries({ queryKey: ["cart", uid] });
        pushNotification({
          title: "Booking confirmed",
          body: res.data?.id
            ? `Your appointment ${res.data.id} is confirmed.`
            : "Your appointment is confirmed.",
        });
      }
      return res.data;
    },
    [uid, queryClient, pushNotification],
  );

  // ---- Wallet ----------------------------------------------------------
  const walletQuery = useQuery({
    queryKey: ["wallet", uid],
    queryFn: () => walletApi.getWalletReport(uid),
    enabled: Boolean(uid),
  });

  const cartCount = useMemo(() => cart.reduce((n, c) => n + Number(c.quantity || 0), 0), [cart]);
  const cartTotal = useMemo(
    () => cart.reduce((sum, c) => sum + Number(c.product_price || 0) * Number(c.quantity || 0), 0),
    [cart],
  );

  const value: Ctx = {
    user,
    hydrated,
    login,
    logout,

    cart,
    cartLoading: cartQuery.isLoading,
    cartCount,
    cartTotal,
    addToCart,
    setQty,
    removeFromCart,
    clearCartAfterBooking,
    lastCategoryId,

    addresses,
    addressesLoading: addressesQuery.isLoading,
    addAddress,

    bookings,
    bookingsLoading: bookingsQuery.isLoading,
    placeBooking,

    walletBalance: walletQuery.data?.data.balance ?? "0",
    walletTransactions: walletQuery.data?.data.transactions ?? [],
    walletLoading: walletQuery.isLoading,

    notifications,
    markNotificationsRead,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
