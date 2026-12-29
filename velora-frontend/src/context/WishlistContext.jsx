import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { customerApi } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [wishlist, setWishlist] = useState([]);

  const refreshWishlist = useCallback(async () => {
    if (isAuthenticated) {
      try {
        const res = await customerApi.getWishlist();
        setWishlist(res.data);
      } catch {
        // ignore
      }
    } else {
      try {
        setWishlist(JSON.parse(localStorage.getItem('velora_guest_wishlist') || '[]'));
      } catch {
        setWishlist([]);
      }
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  const isInWishlist = (productId) => wishlist.some((p) => p.id === productId);

  const toggleWishlist = async (product) => {
    if (isAuthenticated) {
      try {
        const res = await customerApi.toggleWishlist(product.id);
        await refreshWishlist();
        showToast(res.data.saved ? 'Saved to wishlist' : 'Removed from wishlist');
      } catch {
        showToast('Could not update wishlist', 'error');
      }
    } else {
      const exists = wishlist.some((p) => p.id === product.id);
      const updated = exists ? wishlist.filter((p) => p.id !== product.id) : [product, ...wishlist];
      setWishlist(updated);
      localStorage.setItem('velora_guest_wishlist', JSON.stringify(updated));
      showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist');
    }
  };

  return (
    <WishlistContext.Provider value={{ wishlist, isInWishlist, toggleWishlist, refreshWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);
