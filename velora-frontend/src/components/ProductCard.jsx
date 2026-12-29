import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { calcDiscountPercent, formatINR, getPrimaryImage, getSecondaryImage } from '../utils/format';

export default function ProductCard({ product }) {
  const [hovered, setHovered] = useState(false);
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const saved = isInWishlist(product.id);
  const primaryImg = getPrimaryImage(product);
  const secondaryImg = getSecondaryImage(product);
  const discountPct = calcDiscountPercent(product.price, product.discountedPrice);
  const displayPrice = product.discountedPrice || product.price;

  return (
    <motion.div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col"
    >
      {/* Image Container */}
      <div className="relative aspect-[4/5] rounded-3xl overflow-hidden bg-ivory-soft">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={primaryImg}
            alt={product.name}
            className={`w-full h-full object-cover transition-all duration-700 ease-out ${
              hovered ? 'scale-105 opacity-0' : 'scale-100 opacity-100'
            }`}
            loading="lazy"
          />
          <img
            src={secondaryImg}
            alt={product.name}
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
              hovered ? 'scale-105 opacity-100' : 'scale-100 opacity-0'
            }`}
            loading="lazy"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3.5 left-3.5 flex flex-col gap-1.5 pointer-events-none">
          {discountPct > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-burgundy text-ivory text-[10px] tracking-[0.14em] uppercase font-medium">
              Save {discountPct}%
            </span>
          )}
          {product.stockQuantity <= 0 && (
            <span className="px-2.5 py-1 rounded-full bg-charcoal text-ivory text-[10px] tracking-[0.14em] uppercase">
              Out of Stock
            </span>
          )}
        </div>

        {/* Wishlist Heart */}
        <motion.button
          whileTap={{ scale: 0.8 }}
          animate={saved ? { scale: [1, 1.25, 1] } : {}}
          onClick={() => toggleWishlist(product)}
          className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-ivory/90 backdrop-blur-sm flex items-center justify-center text-charcoal hover:text-burgundy transition-colors shadow-sm"
          aria-label="Toggle wishlist"
        >
          <Heart className={`w-4 h-4 ${saved ? 'fill-burgundy text-burgundy' : ''}`} />
        </motion.button>

        {/* Quick Add Button */}
        <motion.button
          initial={false}
          animate={{ opacity: hovered ? 1 : 0, y: hovered ? 0 : 10 }}
          transition={{ duration: 0.25 }}
          disabled={product.stockQuantity <= 0}
          onClick={() => addToCart(product, product.packSize, 1)}
          className="hidden md:flex absolute bottom-3.5 left-3.5 right-3.5 py-3 rounded-full bg-ivory/95 backdrop-blur-md text-charcoal hover:bg-burgundy hover:text-ivory transition-colors text-xs tracking-[0.14em] uppercase font-medium items-center justify-center gap-2 shadow-card disabled:opacity-50"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          {product.stockQuantity > 0 ? 'Quick Add' : 'Unavailable'}
        </motion.button>
      </div>

      {/* Info */}
      <div className="mt-4 flex flex-col flex-1">
        <span className="text-[11px] tracking-[0.16em] uppercase text-charcoal-muted">
          {product.categoryName}
        </span>
        <Link
          to={`/product/${product.slug}`}
          className="mt-1 font-editorial text-xl text-charcoal group-hover:text-burgundy transition-colors leading-snug"
        >
          {product.name}
        </Link>
        <p className="mt-1 text-xs text-charcoal-muted line-clamp-1">{product.shortTagline}</p>
        <div className="mt-2.5 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold text-charcoal tabular-nums">
              {formatINR(displayPrice)}
            </span>
            {discountPct > 0 && (
              <span className="text-xs text-charcoal-light line-through tabular-nums">
                {formatINR(product.price)}
              </span>
            )}
          </div>
          <button
            disabled={product.stockQuantity <= 0}
            onClick={() => addToCart(product, product.packSize, 1)}
            className="md:hidden text-xs font-medium text-burgundy underline underline-offset-4"
          >
            + Add
          </button>
        </div>
      </div>
    </motion.div>
  );
}
