import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import ProductCard from '../components/ProductCard';
import { PageTransition } from '../animations/MotionPrimitives';

export default function WishlistPage() {
  const { wishlist } = useWishlist();

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="mb-10">
          <span className="text-xs tracking-[0.2em] uppercase text-burgundy font-semibold">Saved</span>
          <h1 className="font-editorial text-4xl sm:text-5xl mt-2">Your Wishlist</h1>
        </div>

        {wishlist.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-charcoal/10">
            <p className="font-editorial text-3xl">No saved essentials yet</p>
            <p className="text-sm text-charcoal-muted mt-2">Tap the heart icon on any product to save it for later.</p>
            <Link
              to="/shop"
              className="mt-6 inline-block px-7 py-3.5 rounded-full bg-burgundy text-ivory text-xs tracking-[0.15em] uppercase"
            >
              Explore Shop
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {wishlist.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
