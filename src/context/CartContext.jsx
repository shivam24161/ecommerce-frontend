import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);
const GUEST_CART_KEY = 'kanso_guest_cart';

function readGuestCart() {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items) {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
}

function computeSummary(items) {
  const normalized = items.map((item) => ({
    ...item,
    lineTotal: Number((item.product.price * item.quantity).toFixed(2)),
  }));
  const subtotal = Number(normalized.reduce((sum, i) => sum + i.lineTotal, 0).toFixed(2));
  const itemCount = normalized.reduce((sum, i) => sum + i.quantity, 0);
  return { items: normalized, subtotal, itemCount };
}

export function CartProvider({ children }) {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [cart, setCart] = useState({ items: [], subtotal: 0, itemCount: 0 });
  const [drawerOpen, setDrawerOpen] = useState(false);

  const syncCart = useCallback(async () => {
    if (authLoading) return;

    if (!isAuthenticated) {
      setCart(computeSummary(readGuestCart()));
      return;
    }

    try {
      const guestItems = readGuestCart();
      if (guestItems.length > 0) {
        const mergePayload = guestItems.map((i) => ({
          productId: i.product._id,
          quantity: i.quantity,
        }));
        const merged = await apiRequest('/cart/merge', {
          method: 'POST',
          body: JSON.stringify({ items: mergePayload }),
        });
        localStorage.removeItem(GUEST_CART_KEY);
        setCart(merged.data);
        return;
      }

      const res = await apiRequest('/cart');
      setCart(res.data);
    } catch {
      setCart({ items: [], subtotal: 0, itemCount: 0 });
    }
  }, [isAuthenticated, authLoading]);

  useEffect(() => {
    syncCart();
  }, [syncCart]);

  const addItem = async (product, quantity = 1) => {
    if (!isAuthenticated) {
      const current = readGuestCart();
      const idx = current.findIndex((i) => i.product._id === product._id);
      const nextQty = (idx >= 0 ? current[idx].quantity : 0) + quantity;
      if (nextQty > product.stock) {
        throw new Error(`Only ${product.stock} unit(s) available in stock`);
      }
      if (idx >= 0) {
        current[idx].quantity = nextQty;
      } else {
        current.push({
          product: {
            _id: product._id,
            name: product.name,
            slug: product.slug,
            price: product.price,
            images: product.images,
            stock: product.stock,
            brand: product.brand,
          },
          quantity,
        });
      }
      writeGuestCart(current);
      setCart(computeSummary(current));
      setDrawerOpen(true);
      return;
    }

    const res = await apiRequest('/cart/items', {
      method: 'POST',
      body: JSON.stringify({ productId: product._id, quantity }),
    });
    setCart(res.data);
    setDrawerOpen(true);
  };

  const updateQuantity = async (productId, quantity) => {
    if (!isAuthenticated) {
      let current = readGuestCart();
      if (quantity <= 0) {
        current = current.filter((i) => i.product._id !== productId);
      } else {
        current = current.map((i) => {
          if (i.product._id !== productId) return i;
          return { ...i, quantity: Math.min(quantity, i.product.stock) };
        });
      }
      writeGuestCart(current);
      setCart(computeSummary(current));
      return;
    }

    const res = await apiRequest(`/cart/items/${productId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    });
    setCart(res.data);
  };

  const removeItem = async (productId) => {
    if (!isAuthenticated) {
      const current = readGuestCart().filter((i) => i.product._id !== productId);
      writeGuestCart(current);
      setCart(computeSummary(current));
      return;
    }

    const res = await apiRequest(`/cart/items/${productId}`, { method: 'DELETE' });
    setCart(res.data);
  };

  const clearCart = async () => {
    if (!isAuthenticated) {
      localStorage.removeItem(GUEST_CART_KEY);
      setCart({ items: [], subtotal: 0, itemCount: 0 });
      return;
    }
    const res = await apiRequest('/cart', { method: 'DELETE' });
    setCart(res.data);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        drawerOpen,
        setDrawerOpen,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        syncCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
