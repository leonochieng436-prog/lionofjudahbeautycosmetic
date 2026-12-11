"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { CartItem, Product } from "@/lib/types";
import { PRODUCTS } from "@/lib/products";
import { computeDelivery } from "@/lib/utils";
import { useToast } from "./ToastContext";

const STORAGE_KEY = "loj_cart";

interface CartContextValue {
  items: CartItem[];
  products: Product[];
  count: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  addItem: (productId: string, quantity?: number, product?: Product) => void;
  getProduct: (productId: string) => Product | undefined;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  isInCart: (productId: string) => boolean;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [hydrated, setHydrated] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    fetch("/api/products", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Product catalog request failed (${response.status})`);
        return response.json() as Promise<Product[]>;
      })
      .then((catalog) => {
        if (active) setProducts(catalog);
      })
      .catch((error: unknown) => {
        console.error("Unable to refresh the product catalog", error);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      /* ignore corrupt storage */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable, fail silently */
    }
  }, [items, hydrated]);

  const getProduct = useCallback(
    (productId: string) => products.find((product) => product.id === productId),
    [products]
  );

  const addItem = useCallback(
    (productId: string, quantity = 1, product?: Product) => {
      if (product) {
        setProducts((current) =>
          current.some((existing) => existing.id === productId) ? current : [...current, product]
        );
      }
      const currentProduct = product ?? products.find((item) => item.id === productId);
      setItems((prev) => {
        const existing = prev.find((i) => i.productId === productId);
        if (existing) {
          return prev.map((i) =>
            i.productId === productId ? { ...i, quantity: i.quantity + quantity } : i
          );
        }
        return [...prev, { productId, quantity }];
      });
      showToast(`${currentProduct ? currentProduct.name : "Item"} added to cart`);
    },
    [products, showToast]
  );

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) return prev.filter((i) => i.productId !== productId);
      return prev.map((i) => (i.productId === productId ? { ...i, quantity } : i));
    });
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const isInCart = useCallback(
    (productId: string) => items.some((i) => i.productId === productId),
    [items]
  );

  const { subtotal, count } = useMemo(() => {
    let subtotal = 0;
    let count = 0;
    for (const item of items) {
      const product = products.find((candidate) => candidate.id === item.productId);
      if (!product) continue;
      subtotal += product.price * item.quantity;
      count += item.quantity;
    }
    return { subtotal, count };
  }, [items, products]);

  const deliveryFee = computeDelivery(subtotal);
  const total = subtotal + deliveryFee;

  const value: CartContextValue = {
    items,
    products,
    count,
    subtotal,
    deliveryFee,
    total,
    addItem,
    getProduct,
    removeItem,
    updateQuantity,
    clearCart,
    isInCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

