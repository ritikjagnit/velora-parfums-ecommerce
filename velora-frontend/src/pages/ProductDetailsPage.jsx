import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  CheckCircle2,
} from 'lucide-react';
import { customerApi, productApi } from '../services/api';
import { FALLBACK_PRODUCTS } from '../data/catalogData';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ProductCard from '../components/ProductCard';
import { PageTransition } from '../animations/MotionPrimitives';
import {
  addRecentlyViewed,
  calcDiscountPercent,
  formatINR,
  getRecentlyViewed,
} from '../utils/format';

export default function ProductDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [selectedImg, setSelectedImg] = useState(0);
  const [zoomOrigin, setZoomOrigin] = useState('50% 50%');
  const [zoomed, setZoomed] = useState(false);
  const [selectedPack, setSelectedPack] = useState('Pack of 10');
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [pincode, setPincode] = useState('');
  const [pincodeResult, setPincodeResult] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setSelectedImg(0);
    setQuantity(1);
    productApi
      .getBySlug(slug)
      .then(async (res) => {
        const p = res.data;
        setProduct(p);
        const variants = p.variantsJson ? JSON.parse(p.variantsJson) : [p.packSize];
        setSelectedPack(variants[0] || p.packSize);
        addRecentlyViewed(p);
        setRecentlyViewed(getRecentlyViewed(p.slug));

        const [revRes, relRes] = await Promise.all([
          productApi.getReviews(p.id),
          productApi.getAll({ category: p.categorySlug, size: 4 }),
        ]);
        setReviews(revRes.data || []);
        setRelated((relRes.data?.content || []).filter((item) => item.id !== p.id).slice(0, 4));
      })
      .catch(() => {
        const fallback = FALLBACK_PRODUCTS.find((item) => item.slug === slug) || null;
        if (fallback) {
          setProduct(fallback);
          const variants = fallback.variantsJson ? JSON.parse(fallback.variantsJson) : [fallback.packSize];
          setSelectedPack(variants[0] || fallback.packSize);
          addRecentlyViewed(fallback);
          setRecentlyViewed(getRecentlyViewed(fallback.slug));
          setRelated(FALLBACK_PRODUCTS.filter((item) => item.id !== fallback.id).slice(0, 4));
        } else {
          setProduct(null);
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const handleImageMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin(`${x}% ${y}%`);
  };

  const handleCheckPincode = async (e) => {
    e.preventDefault();
    try {
      const res = await customerApi.checkPincode(pincode);
      setPincodeResult(res.data);
    } catch (err) {
      setPincodeResult({
        serviceable: false,
        message: err.response?.data?.message || 'Enter a valid 6-digit PIN code.',
      });
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please sign in to submit a review', 'error');
      navigate('/login');
      return;
    }
    try {
      const res = await productApi.addReview(product.id, reviewForm);
      setReviews((prev) => [res.data, ...prev]);
      setReviewForm({ rating: 5, title: '', comment: '' });
      showToast('Thank you for sharing your review.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to submit review', 'error');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="aspect-[4/5] rounded-3xl skeleton-shimmer" />
        <div className="space-y-4 py-8">
          <div className="h-8 w-3/4 rounded skeleton-shimmer" />
          <div className="h-5 w-1/3 rounded skeleton-shimmer" />
          <div className="h-28 w-full rounded skeleton-shimmer" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-editorial text-4xl">Product Not Found</h1>
        <Link to="/shop" className="mt-6 inline-block px-7 py-3 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-widest">
          Back to Shop
        </Link>
      </div>
    );
  }

  const images = product.images?.length
    ? product.images
    : [{ imageUrl: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=1000&q=85', altText: product.name }];
  const variants = product.variantsJson ? JSON.parse(product.variantsJson) : [product.packSize];
  const specs = product.specificationsJson ? JSON.parse(product.specificationsJson) : {};
  const discountPct = calcDiscountPercent(product.price, product.discountedPrice);
  const displayPrice = product.discountedPrice || product.price;
  const saved = isInWishlist(product.id);

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
        {/* Breadcrumb */}
        <nav className="text-xs text-charcoal-muted mb-8 flex items-center gap-2">
          <Link to="/" className="hover:text-burgundy">Home</Link>
          <span>/</span>
          <Link to={`/categories/${product.categorySlug}`} className="hover:text-burgundy">{product.categoryName}</Link>
          <span>/</span>
          <span className="text-charcoal">{product.name}</span>
        </nav>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div
              onMouseMove={handleImageMove}
              onMouseEnter={() => setZoomed(true)}
              onMouseLeave={() => setZoomed(false)}
              className="aspect-[4/5] rounded-[2rem] overflow-hidden bg-ivory-soft relative cursor-zoom-in"
            >
              <img
                src={images[selectedImg]?.imageUrl}
                alt={images[selectedImg]?.altText || product.name}
                style={{
                  transformOrigin: zoomOrigin,
                  transform: zoomed ? 'scale(1.45)' : 'scale(1)',
                }}
                className="w-full h-full object-cover transition-transform duration-200 ease-out"
              />
              {discountPct > 0 && (
                <span className="absolute top-5 left-5 px-3 py-1 rounded-full bg-burgundy text-ivory text-xs tracking-widest uppercase">
                  Save {discountPct}%
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={img.id || idx}
                    onClick={() => setSelectedImg(idx)}
                    className={`w-20 h-24 rounded-2xl overflow-hidden border-2 transition-all shrink-0 ${
                      selectedImg === idx ? 'border-burgundy' : 'border-transparent opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img src={img.imageUrl} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <span className="text-xs tracking-[0.2em] uppercase text-burgundy font-semibold">
                {product.categoryName}
              </span>
              <h1 className="font-editorial text-4xl sm:text-5xl mt-2 leading-tight">{product.name}</h1>
              <p className="mt-2 text-charcoal-muted">{product.shortTagline}</p>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-semibold tabular-nums">{formatINR(displayPrice)}</span>
              {discountPct > 0 && (
                <span className="text-base text-charcoal-light line-through tabular-nums">{formatINR(product.price)}</span>
              )}
              <span className="text-xs text-charcoal-muted">(Inclusive of all taxes)</span>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-medium ${
                  product.stockQuantity > 0
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'bg-rose-tint text-burgundy'
                }`}
              >
                {product.stockQuantity > 0 ? `In Stock (${product.stockQuantity} available)` : 'Out of Stock'}
              </span>
            </div>

            <p className="text-sm text-charcoal-muted leading-relaxed">{product.description}</p>

            {/* Size Selector */}
            <div className="space-y-2.5">
              <label className="text-xs tracking-[0.16em] uppercase font-semibold text-charcoal">
                Select Bottle Size / Edition
              </label>
              <div className="flex flex-wrap gap-2.5">
                {variants.map((pack) => (
                  <button
                    key={pack}
                    onClick={() => setSelectedPack(pack)}
                    className={`px-5 py-2.5 rounded-full text-xs font-medium border transition-colors ${
                      selectedPack === pack
                        ? 'bg-burgundy text-ivory border-burgundy'
                        : 'bg-white border-charcoal/15 hover:border-burgundy'
                    }`}
                  >
                    {pack}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity & Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="inline-flex items-center border border-charcoal/20 rounded-full bg-white px-2 py-1">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2 hover:text-burgundy"
                  aria-label="Decrease"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-semibold tabular-nums">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(product.stockQuantity || 10, q + 1))}
                  className="p-2 hover:text-burgundy"
                  aria-label="Increase"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <motion.button
                whileTap={{ scale: 0.97 }}
                disabled={product.stockQuantity <= 0}
                onClick={() => addToCart(product, selectedPack, quantity)}
                className="flex-1 min-w-[180px] py-3.5 px-6 rounded-full bg-burgundy text-ivory text-xs tracking-[0.16em] uppercase font-semibold hover:bg-burgundy-deep transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <ShoppingBag className="w-4 h-4" /> Add to Bag
              </motion.button>

              <button
                disabled={product.stockQuantity <= 0}
                onClick={async () => {
                  await addToCart(product, selectedPack, quantity, false);
                  navigate('/checkout');
                }}
                className="py-3.5 px-6 rounded-full border border-charcoal text-charcoal text-xs tracking-[0.16em] uppercase font-semibold hover:bg-charcoal hover:text-ivory transition-colors disabled:opacity-50"
              >
                Buy Now
              </button>

              <button
                onClick={() => toggleWishlist(product)}
                className="p-3.5 rounded-full border border-charcoal/20 bg-white hover:border-burgundy transition-colors"
                aria-label="Wishlist"
              >
                <Heart className={`w-4 h-4 ${saved ? 'fill-burgundy text-burgundy' : ''}`} />
              </button>
            </div>

            {/* Delivery PIN Checker */}
            <div className="p-5 rounded-2xl bg-ivory-soft border border-charcoal/10 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
                <Truck className="w-4 h-4 text-burgundy" /> Check Express Delivery
              </div>
              <form onSubmit={handleCheckPincode} className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="Enter 6-digit PIN code"
                  className="flex-1 bg-white border border-charcoal/15 rounded-full px-4 py-2 text-xs focus:outline-none focus:border-burgundy"
                />
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-charcoal text-ivory text-xs uppercase tracking-wider hover:bg-burgundy transition-colors"
                >
                  Check
                </button>
              </form>
              {pincodeResult && (
                <p className={`text-xs flex items-center gap-1.5 ${pincodeResult.serviceable ? 'text-emerald-800' : 'text-burgundy'}`}>
                  {pincodeResult.serviceable && <CheckCircle2 className="w-3.5 h-3.5" />}
                  {pincodeResult.serviceable
                    ? `Estimated delivery in ${pincodeResult.estimatedDays}. Complimentary 2ml sample & COD available.`
                    : pincodeResult.message}
                </p>
              )}
            </div>

            {/* Gift & Sample Promise */}
            <div className="flex items-center gap-3 text-xs text-charcoal-muted pt-1">
              <ShieldCheck className="w-4 h-4 text-burgundy shrink-0" />
              <span>Ships in keepsake gift packaging with a complimentary 2ml tester vial.</span>
            </div>

            {/* Specifications */}
            {Object.keys(specs).length > 0 && (
              <div className="pt-4 border-t border-charcoal/10">
                <h3 className="font-editorial text-2xl mb-3">Specifications</h3>
                <dl className="divide-y divide-charcoal/10 text-sm">
                  {Object.entries(specs).map(([k, v]) => (
                    <div key={k} className="py-2.5 flex justify-between gap-4">
                      <dt className="text-charcoal-muted">{k}</dt>
                      <dd className="font-medium text-right">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>

        {/* Reviews Section */}
        <section className="mt-20 pt-14 border-t border-charcoal/10 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-5">
            <h2 className="font-editorial text-3xl sm:text-4xl">Customer Reviews</h2>
            <p className="text-sm text-charcoal-muted">
              Only genuine reviews submitted by our community are displayed here.
            </p>
            <form onSubmit={handleSubmitReview} className="bg-white p-6 rounded-3xl border border-charcoal/10 space-y-4">
              <h3 className="font-medium text-sm">Write a Review</h3>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                    className="p-0.5"
                  >
                    <Star className={`w-5 h-5 ${star <= reviewForm.rating ? 'fill-champagne text-champagne-deep' : 'text-charcoal/20'}`} />
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={reviewForm.title}
                onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                placeholder="Headline (optional)"
                className="w-full bg-ivory border border-charcoal/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-burgundy"
              />
              <textarea
                rows={3}
                required
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                placeholder="Share your honest experience..."
                className="w-full bg-ivory border border-charcoal/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-burgundy"
              />
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-widest hover:bg-burgundy-deep transition-colors"
              >
                Submit Review
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {reviews.length === 0 ? (
              <div className="p-8 rounded-3xl bg-ivory-soft text-center text-sm text-charcoal-muted">
                No reviews yet for this product. Be the first to share your thoughts.
              </div>
            ) : (
              reviews.map((rev) => (
                <div key={rev.id} className="p-6 rounded-3xl bg-white border border-charcoal/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{rev.reviewerName}</span>
                    <div className="flex gap-0.5">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-champagne text-champagne-deep" />
                      ))}
                    </div>
                  </div>
                  {rev.title && <p className="font-medium text-sm">{rev.title}</p>}
                  <p className="text-sm text-charcoal-muted leading-relaxed">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-20 pt-14 border-t border-charcoal/10">
            <h2 className="font-editorial text-3xl sm:text-4xl mb-8">You May Also Like</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}

        {/* Recently Viewed */}
        {recentlyViewed.length > 0 && (
          <section className="mt-16 pt-12 border-t border-charcoal/10">
            <h2 className="font-editorial text-3xl mb-8">Recently Viewed</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {recentlyViewed.slice(0, 4).map((item) => (
                <ProductCard key={item.slug} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </PageTransition>
  );
}
