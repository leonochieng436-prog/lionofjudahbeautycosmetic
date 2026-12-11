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
<<<<<<< HEAD
import { PRODUCTS } from "@/lib/products";
=======
import { getProductById } from "@/lib/products";
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
import { computeDelivery } from "@/lib/utils";
import { useToast } from "./ToastContext";

const STORAGE_KEY = "loj_cart";

interface CartContextValue {
  items: CartItem[];
<<<<<<< HEAD
  products: Product[];
=======
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
  count: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
<<<<<<< HEAD
  addItem: (productId: string, quantity?: number, product?: Product) => void;
  getProduct: (productId: string) => Product | undefined;
=======
  addItem: (productId: string, quantity?: number) => void;
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  isInCart: (productId: string) => boolean;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
<<<<<<< HEAD
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
=======
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
  const [hydrated, setHydrated] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
<<<<<<< HEAD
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
=======
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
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

<<<<<<< HEAD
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
=======
  const addItem = useCallback(
    (productId: string, quantity = 1) => {
      const product = getProductById(productId);
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
      setItems((prev) => {
        const existing = prev.find((i) => i.productId === productId);
        if (existing) {
          return prev.map((i) =>
            i.productId === productId ? { ...i, quantity: i.quantity + quantity } : i
          );
        }
        return [...prev, { productId, quantity }];
      });
<<<<<<< HEAD
      showToast(`${currentProduct ? currentProduct.name : "Item"} added to cart`);
    },
    [products, showToast]
=======
      showToast(`${product ? product.name : "Item"} added to cart`);
    },
    [showToast]
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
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
<<<<<<< HEAD
      const product = products.find((candidate) => candidate.id === item.productId);
=======
      const product = getProductById(item.productId);
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
      if (!product) continue;
      subtotal += product.price * item.quantity;
      count += item.quantity;
    }
    return { subtotal, count };
<<<<<<< HEAD
  }, [items, products]);
=======
  }, [items]);
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86

  const deliveryFee = computeDelivery(subtotal);
  const total = subtotal + deliveryFee;

  const value: CartContextValue = {
    items,
<<<<<<< HEAD
    products,
=======
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
    count,
    subtotal,
    deliveryFee,
    total,
    addItem,
<<<<<<< HEAD
    getProduct,
=======
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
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

<<<<<<< HEAD
=======
export function getProductForCartItem(item: CartItem): Product | undefined {
  return getProductById(item.productId);
}
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
