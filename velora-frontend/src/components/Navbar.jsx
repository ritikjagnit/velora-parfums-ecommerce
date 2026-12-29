import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, ShoppingBag, Heart, User, Menu, X, ChevronDown, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { productApi } from '../services/api';
import { FALLBACK_CATEGORIES } from '../data/catalogData';
import ScentQuizModal from './ScentQuizModal';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);

  const { cart, setDrawerOpen } = useCart();
  const { isAuthenticated, isAdmin } = useAuth();
  const { wishlist } = useWishlist();
  const location = useLocation();
  const navigate = useNavigate();

  const isHome = location.pathname === '/';

  useEffect(() => {
    productApi.getCategories().then((res) => {
      if (res.data?.length) setCategories(res.data);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const navBg = isHome && !scrolled && !megaOpen
    ? 'bg-ivory/95 backdrop-blur-md text-charcoal border-charcoal/10'
    : 'bg-ivory/95 backdrop-blur-md text-charcoal border-charcoal/10 shadow-sm';

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-burgundy-deep text-ivory text-[11px] sm:text-xs tracking-[0.14em] uppercase py-2 px-4 text-center flex items-center justify-center gap-2 z-50 relative">
        <ShieldCheck className="w-3.5 h-3.5 text-champagne shrink-0 hidden sm:inline" />
        <span>Complimentary 2ml Sample on Every Order · Free Express Shipping Above ₹499 · Code: VELORA10</span>
      </div>

      <header
        onMouseLeave={() => setMegaOpen(false)}
        className={`sticky top-0 z-40 border-b transition-colors duration-300 ${navBg}`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between">
          {/* Mobile Menu Trigger */}
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-2 -ml-2 hover:opacity-75 transition-opacity"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Desktop Left Nav */}
          <nav className="hidden lg:flex items-center gap-8 text-xs tracking-[0.16em] uppercase font-medium">
            <div
              className="relative py-6"
              onMouseEnter={() => setMegaOpen(true)}
            >
              <Link to="/shop" className="flex items-center gap-1 hover:text-burgundy transition-colors">
                Shop <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${megaOpen ? 'rotate-180' : ''}`} />
              </Link>
            </div>
            <Link to="/categories" className="hover:text-burgundy transition-colors">
              Collections
            </Link>
            <Link to="/about" className="hover:text-burgundy transition-colors">
              Our Story
            </Link>
            <button
              type="button"
              onClick={() => setQuizOpen(true)}
              className="hover:text-burgundy transition-colors uppercase"
            >
              Scent Quiz
            </button>
          </nav>

          {/* Center Brand Wordmark */}
          <Link
            to="/"
            className="font-editorial text-2xl sm:text-3xl tracking-[0.22em] uppercase font-medium"
          >
            VELORA
          </Link>

          {/* Right Actions */}
          <div className="flex items-center gap-3 sm:gap-5">
            {isAdmin && (
              <Link
                to="/admin"
                className="hidden md:inline-flex text-[11px] tracking-[0.15em] uppercase px-3 py-1.5 rounded-full bg-burgundy text-ivory hover:bg-burgundy-deep transition-colors"
              >
                Admin
              </Link>
            )}
            <button
              onClick={() => setSearchOpen(true)}
              className="p-1.5 hover:opacity-70 transition-opacity"
              aria-label="Search products"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>
            <Link
              to="/wishlist"
              className="hidden sm:flex relative p-1.5 hover:opacity-70 transition-opacity"
              aria-label="Wishlist"
            >
              <Heart className="w-[18px] h-[18px]" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-rose-muted text-charcoal text-[10px] font-semibold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <Link
              to={isAuthenticated ? '/account' : '/login'}
              className="p-1.5 hover:opacity-70 transition-opacity"
              aria-label="Account"
            >
              <User className="w-[18px] h-[18px]" />
            </Link>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => setDrawerOpen(true)}
              className="relative p-1.5 flex items-center gap-1.5 hover:opacity-75 transition-opacity"
              aria-label="Shopping bag"
            >
              <ShoppingBag className="w-[18px] h-[18px]" />
              <span className="text-xs font-medium tabular-nums">({cart.totalItems || 0})</span>
            </motion.button>
          </div>
        </div>

        {/* Animated Mega Menu */}
        <AnimatePresence>
          {megaOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="hidden lg:block absolute left-0 right-0 bg-ivory text-charcoal border-b border-charcoal/10 shadow-editorial"
            >
              <div className="max-w-7xl mx-auto px-8 py-10 grid grid-cols-12 gap-8">
                <div className="col-span-8 grid grid-cols-3 gap-6">
                  {categories.map((cat) => (
                    <Link
                      key={cat.slug}
                      to={`/categories/${cat.slug}`}
                      className="group p-3 rounded-2xl hover:bg-ivory-soft transition-colors"
                    >
                      <p className="font-editorial text-xl text-burgundy group-hover:translate-x-1 transition-transform">
                        {cat.name}
                      </p>
                      <p className="mt-1 text-xs text-charcoal-muted line-clamp-2">{cat.description}</p>
                    </Link>
                  ))}
                </div>
                <div className="col-span-4 bg-burgundy-deep text-ivory rounded-3xl p-6 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] tracking-[0.2em] uppercase text-champagne">Curated Set</span>
                    <h4 className="font-editorial text-2xl mt-2">Atelier Discovery Set</h4>
                    <p className="text-xs text-ivory/75 mt-2 leading-relaxed">
                      Six signature 5ml fragrances &amp; attars in one minimalist linen keepsake drawer box.
                    </p>
                  </div>
                  <Link
                    to="/product/velora-atelier-discovery-set"
                    className="mt-6 inline-flex items-center text-xs tracking-[0.15em] uppercase text-champagne hover:underline"
                  >
                    Explore Discovery Set →
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Search Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-charcoal/50 backdrop-blur-sm flex items-start justify-center pt-24 px-4"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -16, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-ivory rounded-3xl p-6 sm:p-8 shadow-editorial border border-charcoal/10"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs tracking-[0.2em] uppercase text-charcoal-muted">Search VELORA</span>
                <button onClick={() => setSearchOpen(false)} className="p-1 text-charcoal-muted hover:text-charcoal">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSearchSubmit} className="flex gap-3">
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search oud, rose, santal, saffron attar..."
                  className="flex-1 bg-white border border-charcoal/15 rounded-full px-5 py-3 text-sm focus:outline-none focus:border-burgundy"
                />
                <button
                  type="submit"
                  className="px-6 py-3 rounded-full bg-burgundy text-ivory text-xs tracking-[0.15em] uppercase hover:bg-burgundy-deep transition-colors"
                >
                  Search
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-charcoal/40 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              onClick={(e) => e.stopPropagation()}
              className="w-80 max-w-[85vw] h-full bg-ivory text-charcoal p-6 flex flex-col justify-between overflow-y-auto"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-charcoal/10">
                  <span className="font-editorial text-2xl tracking-[0.2em] uppercase">VELORA</span>
                  <button onClick={() => setMobileOpen(false)} className="p-1">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="mt-6 flex flex-col gap-4 text-sm font-medium">
                  <Link to="/shop" className="py-1.5 hover:text-burgundy">Shop All</Link>
                  <Link to="/categories" className="py-1.5 hover:text-burgundy">Collections</Link>
                  <div className="pl-3 flex flex-col gap-2.5 border-l border-charcoal/15 text-xs text-charcoal-muted">
                    {categories.map((c) => (
                      <Link key={c.slug} to={`/categories/${c.slug}`} className="hover:text-burgundy">
                        {c.name}
                      </Link>
                    ))}
                  </div>
                  <Link to="/about" className="py-1.5 hover:text-burgundy">About VELORA</Link>
                  <Link to="/track-order" className="py-1.5 hover:text-burgundy">Track Order</Link>
                  <Link to="/faq" className="py-1.5 hover:text-burgundy">FAQ</Link>
                  <Link to="/wishlist" className="py-1.5 hover:text-burgundy">Wishlist ({wishlist.length})</Link>
                  {isAdmin && (
                    <Link to="/admin" className="py-1.5 text-burgundy font-semibold">Admin Dashboard</Link>
                  )}
                </div>
              </div>
              <div className="pt-6 border-t border-charcoal/10 flex flex-col gap-3">
                <Link
                  to={isAuthenticated ? '/account' : '/login'}
                  className="w-full py-3 rounded-full bg-burgundy text-ivory text-center text-xs tracking-[0.15em] uppercase"
                >
                  {isAuthenticated ? 'My Account' : 'Sign In / Register'}
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <ScentQuizModal open={quizOpen} onClose={() => setQuizOpen(false)} />
    </>
  );
}
