import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { customerApi } from '../services/api';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);
const GUEST_WL_KEY = 'velora_mobile_wishlist';

export function WishlistProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [wishlist, setWishlist] = useState([]);

  const refreshWishlist = useCallback(async () => {
    if (isAuthenticated) {
      try {
        const res = await customerApi.getWishlist();
        setWishlist(res.data || []);
      } catch {}
    } else {
      const raw = await AsyncStorage.getItem(GUEST_WL_KEY);
      setWishlist(raw ? JSON.parse(raw) : []);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  const isInWishlist = (productId) => wishlist.some((p) => p.id === productId);

  const toggleWishlist = async (product) => {
    if (isAuthenticated) {
      await customerApi.toggleWishlist(product.id);
      await refreshWishlist();
    } else {
      const exists = wishlist.some((p) => p.id === product.id);
      const updated = exists ? wishlist.filter((p) => p.id !== product.id) : [product, ...wishlist];
      setWishlist(updated);
      await AsyncStorage.setItem(GUEST_WL_KEY, JSON.stringify(updated));
    }
  };

  return (
    <WishlistContext.Provider value={{ wishlist, isInWishlist, toggleWishlist, refreshWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);
