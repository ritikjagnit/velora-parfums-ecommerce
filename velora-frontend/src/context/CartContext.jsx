import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { cartApi } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { getPrimaryImage } from '../utils/format';

const CartContext = createContext(null);

const GUEST_CART_KEY = 'velora_guest_cart';

function computeGuestTotals(items, couponCode = null) {
  const subtotal = items.reduce((sum, i) => sum + Number(i.unitPrice) * i.quantity, 0);
  let discountAmount = 0;
  if (couponCode === 'VELORA10' && subtotal >= 499) discountAmount = Math.min(250, Math.round(subtotal * 0.1));
  if (couponCode === 'FIRST15' && subtotal >= 799) discountAmount = Math.min(350, Math.round(subtotal * 0.15));
  if (couponCode === 'WELCOME100' && subtotal >= 699) discountAmount = 100;
  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const shippingAmount = afterDiscount === 0 ? 0 : afterDiscount >= 499 ? 0 : 49;
  const totalAmount = afterDiscount + shippingAmount;
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  return { items, couponCode, subtotal, discountAmount, shippingAmount, totalAmount, totalItems };
}

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cart, setCart] = useState({
    items: [],
    couponCode: null,
    subtotal: 0,
    discountAmount: 0,
    shippingAmount: 0,
    totalAmount: 0,
    totalItems: 0,
  });

  const refreshCart = useCallback(async () => {
    if (isAuthenticated) {
      try {
        const guestRaw = localStorage.getItem(GUEST_CART_KEY);
        if (guestRaw) {
          const guest = JSON.parse(guestRaw);
          if (guest?.items?.length) {
            for (const item of guest.items) {
              try {
                await cartApi.addItem({
                  productId: item.productId,
                  packSize: item.packSize,
                  quantity: item.quantity,
                });
              } catch {
                // skip unavailable items
              }
            }
            if (guest.couponCode) {
              try {
                await cartApi.applyCoupon(guest.couponCode);
              } catch {
                // ignore invalid coupon
              }
            }
          }
          localStorage.removeItem(GUEST_CART_KEY);
        }
        const res = await cartApi.get();
        setCart(res.data);
      } catch {
        // ignore
      }
    } else {
      try {
        const saved = JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '{"items":[],"couponCode":null}');
        setCart(computeGuestTotals(saved.items || [], saved.couponCode || null));
      } catch {
        setCart(computeGuestTotals([]));
      }
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = async (product, packSize, quantity = 1, openDrawer = true) => {
    const selectedPack = packSize || product.packSize || 'Pack of 10';
    if (isAuthenticated) {
      try {
        const res = await cartApi.addItem({ productId: product.id, packSize: selectedPack, quantity });
        setCart(res.data);
        showToast(`${product.name} added to bag`);
        if (openDrawer) setDrawerOpen(true);
      } catch (err) {
        showToast(err.response?.data?.message || 'Unable to add item to bag', 'error');
      }
    } else {
      const saved = JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '{"items":[],"couponCode":null}');
      const items = [...(saved.items || [])];
      const unitPrice = Number(product.discountedPrice || product.price);
      const existingIdx = items.findIndex((i) => i.productId === product.id && i.packSize === selectedPack);
      if (existingIdx >= 0) {
        items[existingIdx].quantity += quantity;
        items[existingIdx].lineTotal = items[existingIdx].quantity * unitPrice;
      } else {
        items.push({
          id: `${product.id}-${selectedPack}`,
          productId: product.id,
          productName: product.name,
          productSlug: product.slug,
          productImage: getPrimaryImage(product),
          packSize: selectedPack,
          quantity,
          unitPrice,
          lineTotal: unitPrice * quantity,
          availableStock: product.stockQuantity,
        });
      }
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify({ items, couponCode: saved.couponCode }));
      setCart(computeGuestTotals(items, saved.couponCode));
      showToast(`${product.name} added to bag`);
      if (openDrawer) setDrawerOpen(true);
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    if (quantity < 1) return removeItem(itemId);
    if (isAuthenticated) {
      try {
        const res = await cartApi.updateItem(itemId, quantity);
        setCart(res.data);
      } catch (err) {
        showToast(err.response?.data?.message || 'Unable to update quantity', 'error');
      }
    } else {
      const saved = JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '{"items":[],"couponCode":null}');
      const items = (saved.items || []).map((i) =>
        i.id === itemId ? { ...i, quantity, lineTotal: i.unitPrice * quantity } : i
      );
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify({ items, couponCode: saved.couponCode }));
      setCart(computeGuestTotals(items, saved.couponCode));
    }
  };

  const removeItem = async (itemId) => {
    if (isAuthenticated) {
      try {
        const res = await cartApi.removeItem(itemId);
        setCart(res.data);
      } catch {
        showToast('Unable to remove item', 'error');
      }
    } else {
      const saved = JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '{"items":[],"couponCode":null}');
      const items = (saved.items || []).filter((i) => i.id !== itemId);
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify({ items, couponCode: saved.couponCode }));
      setCart(computeGuestTotals(items, saved.couponCode));
    }
  };

  const applyCoupon = async (code) => {
    if (isAuthenticated) {
      const res = await cartApi.applyCoupon(code);
      setCart(res.data);
      showToast(`Coupon ${code.toUpperCase()} applied`);
    } else {
      const upper = code.trim().toUpperCase();
      if (!['VELORA10', 'FIRST15', 'WELCOME100'].includes(upper)) {
        throw new Error('Invalid coupon code');
      }
      const saved = JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '{"items":[]}');
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify({ items: saved.items || [], couponCode: upper }));
      setCart(computeGuestTotals(saved.items || [], upper));
      showToast(`Coupon ${upper} applied`);
    }
  };

  const removeCoupon = async () => {
    if (isAuthenticated) {
      const res = await cartApi.removeCoupon();
      setCart(res.data);
    } else {
      const saved = JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '{"items":[]}');
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify({ items: saved.items || [], couponCode: null }));
      setCart(computeGuestTotals(saved.items || [], null));
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        drawerOpen,
        setDrawerOpen,
        refreshCart,
        addToCart,
        updateQuantity,
        removeItem,
        applyCoupon,
        removeCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
