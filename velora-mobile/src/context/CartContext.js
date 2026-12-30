import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cartApi } from '../services/api';
import { useAuth } from './AuthContext';
import { getPrimaryImage } from '../theme/tokens';

const CartContext = createContext(null);
const GUEST_KEY = 'velora_mobile_guest_cart';

function computeGuestTotals(items, couponCode = null) {
  const subtotal = items.reduce((s, i) => s + Number(i.unitPrice) * i.quantity, 0);
  let discountAmount = 0;
  if (couponCode === 'VELORA10' && subtotal >= 999) discountAmount = Math.min(500, Math.round(subtotal * 0.1));
  if (couponCode === 'FIRST15' && subtotal >= 1499) discountAmount = Math.min(750, Math.round(subtotal * 0.15));
  if (couponCode === 'SCENT250' && subtotal >= 1999) discountAmount = 250;
  const after = Math.max(0, subtotal - discountAmount);
  const shippingAmount = after === 0 ? 0 : after >= 499 ? 0 : 49;
  const totalAmount = after + shippingAmount;
  const totalItems = items.reduce((s, i) => s + i.quantity, 0);
  return { items, couponCode, subtotal, discountAmount, shippingAmount, totalAmount, totalItems };
}

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState(computeGuestTotals([]));

  const refreshCart = useCallback(async () => {
    if (isAuthenticated) {
      try {
        const guestRaw = await AsyncStorage.getItem(GUEST_KEY);
        if (guestRaw) {
          const guest = JSON.parse(guestRaw);
          for (const item of guest.items || []) {
            try {
              await cartApi.addItem({ productId: item.productId, packSize: item.packSize, quantity: item.quantity });
            } catch {}
          }
          await AsyncStorage.removeItem(GUEST_KEY);
        }
        const res = await cartApi.get();
        setCart(res.data);
      } catch {}
    } else {
      const raw = await AsyncStorage.getItem(GUEST_KEY);
      const saved = raw ? JSON.parse(raw) : { items: [], couponCode: null };
      setCart(computeGuestTotals(saved.items || [], saved.couponCode || null));
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = async (product, packSize, quantity = 1) => {
    const pack = packSize || product.packSize || '50ml';
    if (isAuthenticated) {
      try {
        const res = await cartApi.addItem({ productId: product.id, packSize: pack, quantity });
        setCart(res.data);
        Alert.alert('Added to Bag', `${product.name} (${pack}) added.`);
      } catch (e) {
        Alert.alert('Error', e.response?.data?.message || 'Unable to add item');
      }
    } else {
      const raw = await AsyncStorage.getItem(GUEST_KEY);
      const saved = raw ? JSON.parse(raw) : { items: [], couponCode: null };
      const items = [...(saved.items || [])];
      const unitPrice = Number(product.discountedPrice || product.price);
      const idx = items.findIndex((i) => i.productId === product.id && i.packSize === pack);
      if (idx >= 0) {
        items[idx].quantity += quantity;
        items[idx].lineTotal = items[idx].quantity * unitPrice;
      } else {
        items.push({
          id: `${product.id}-${pack}`,
          productId: product.id,
          productName: product.name,
          productSlug: product.slug,
          productImage: getPrimaryImage(product),
          packSize: pack,
          quantity,
          unitPrice,
          lineTotal: unitPrice * quantity,
        });
      }
      await AsyncStorage.setItem(GUEST_KEY, JSON.stringify({ items, couponCode: saved.couponCode }));
      setCart(computeGuestTotals(items, saved.couponCode));
      Alert.alert('Added to Bag', `${product.name} (${pack}) added.`);
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    if (quantity < 1) return removeItem(itemId);
    if (isAuthenticated) {
      const res = await cartApi.updateItem(itemId, quantity);
      setCart(res.data);
    } else {
      const raw = await AsyncStorage.getItem(GUEST_KEY);
      const saved = raw ? JSON.parse(raw) : { items: [], couponCode: null };
      const items = (saved.items || []).map((i) =>
        i.id === itemId ? { ...i, quantity, lineTotal: i.unitPrice * quantity } : i
      );
      await AsyncStorage.setItem(GUEST_KEY, JSON.stringify({ items, couponCode: saved.couponCode }));
      setCart(computeGuestTotals(items, saved.couponCode));
    }
  };

  const removeItem = async (itemId) => {
    if (isAuthenticated) {
      const res = await cartApi.removeItem(itemId);
      setCart(res.data);
    } else {
      const raw = await AsyncStorage.getItem(GUEST_KEY);
      const saved = raw ? JSON.parse(raw) : { items: [], couponCode: null };
      const items = (saved.items || []).filter((i) => i.id !== itemId);
      await AsyncStorage.setItem(GUEST_KEY, JSON.stringify({ items, couponCode: saved.couponCode }));
      setCart(computeGuestTotals(items, saved.couponCode));
    }
  };

  const applyCoupon = async (code) => {
    if (isAuthenticated) {
      const res = await cartApi.applyCoupon(code);
      setCart(res.data);
    } else {
      const upper = code.trim().toUpperCase();
      if (!['VELORA10', 'FIRST15', 'SCENT250'].includes(upper)) throw new Error('Invalid coupon code');
      const raw = await AsyncStorage.getItem(GUEST_KEY);
      const saved = raw ? JSON.parse(raw) : { items: [] };
      await AsyncStorage.setItem(GUEST_KEY, JSON.stringify({ items: saved.items || [], couponCode: upper }));
      setCart(computeGuestTotals(saved.items || [], upper));
    }
  };

  return (
    <CartContext.Provider value={{ cart, refreshCart, addToCart, updateQuantity, removeItem, applyCoupon }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
