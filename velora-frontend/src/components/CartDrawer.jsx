import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Plus, Minus, Trash2, Shield, ArrowRight, Tag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/format';

export default function CartDrawer() {
  const { cart, drawerOpen, setDrawerOpen, updateQuantity, removeItem, applyCoupon, removeCoupon } = useCart();
  const [couponInput, setCouponInput] = useState('');
  const [couponErr, setCouponErr] = useState('');
  const navigate = useNavigate();

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    setCouponErr('');
    if (!couponInput.trim()) return;
    try {
      await applyCoupon(couponInput.trim());
      setCouponInput('');
    } catch (err) {
      setCouponErr(err.response?.data?.message || err.message || 'Invalid coupon');
    }
  };

  return (
    <AnimatePresence>
      {drawerOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-charcoal/45 backdrop-blur-sm flex justify-end"
          onClick={() => setDrawerOpen(false)}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 280 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-ivory h-full flex flex-col justify-between shadow-editorial"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-charcoal/10 flex items-center justify-between">
              <div>
                <h2 className="font-editorial text-2xl">Your Bag</h2>
                <p className="text-xs text-charcoal-muted">
                  {cart.totalItems || 0} {cart.totalItems === 1 ? 'item' : 'items'} · Complimentary 2ml vial included
                </p>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-full hover:bg-ivory-soft transition-colors"
                aria-label="Close bag"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {!cart.items?.length ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <p className="font-editorial text-2xl text-charcoal">Your bag is empty</p>
                  <p className="text-sm text-charcoal-muted mt-2 max-w-xs">
                    Explore our thoughtfully crafted collection for calm, confident intimacy.
                  </p>
                  <Link
                    to="/shop"
                    onClick={() => setDrawerOpen(false)}
                    className="mt-6 px-6 py-3 rounded-full bg-burgundy text-ivory text-xs tracking-[0.15em] uppercase hover:bg-burgundy-deep transition-colors"
                  >
                    Shop Collection
                  </Link>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {cart.items.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 40 }}
                      className="flex gap-4 pb-5 border-b border-charcoal/10"
                    >
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="w-20 h-24 object-cover rounded-2xl bg-ivory-soft shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/product/${item.productSlug}`}
                            onClick={() => setDrawerOpen(false)}
                            className="font-medium text-sm text-charcoal hover:text-burgundy truncate"
                          >
                            {item.productName}
                          </Link>
                          <button
                            onClick={() => removeItem(item.id)}
                            className="text-charcoal-light hover:text-burgundy transition-colors"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-charcoal-muted mt-0.5">{item.packSize}</p>
                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-charcoal/15 rounded-full bg-white">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="p-1.5 hover:text-burgundy transition-colors"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 text-xs font-medium tabular-nums">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="p-1.5 hover:text-burgundy transition-colors"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <span className="text-sm font-medium tabular-nums">
                            {formatINR(item.lineTotal || item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {/* Footer Summary */}
            {cart.items?.length > 0 && (
              <div className="p-6 bg-ivory-soft border-t border-charcoal/10 space-y-4">
                {cart.couponCode ? (
                  <div className="flex items-center justify-between text-xs bg-white px-3.5 py-2 rounded-xl border border-champagne">
                    <span className="flex items-center gap-1.5 text-burgundy font-medium">
                      <Tag className="w-3.5 h-3.5" /> {cart.couponCode} applied (-{formatINR(cart.discountAmount)})
                    </span>
                    <button onClick={removeCoupon} className="text-charcoal-muted hover:text-charcoal underline">
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Promo code (e.g. VELORA10)"
                      className="flex-1 bg-white border border-charcoal/15 rounded-full px-4 py-2 text-xs focus:outline-none focus:border-burgundy"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-full border border-charcoal/20 text-xs uppercase tracking-wider hover:bg-charcoal hover:text-ivory transition-colors"
                    >
                      Apply
                    </button>
                  </form>
                )}
                {couponErr && <p className="text-xs text-burgundy">{couponErr}</p>}

                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-charcoal-muted">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{formatINR(cart.subtotal)}</span>
                  </div>
                  {Number(cart.discountAmount) > 0 && (
                    <div className="flex justify-between text-burgundy">
                      <span>Discount</span>
                      <span className="tabular-nums">-{formatINR(cart.discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-charcoal-muted">
                    <span>Discreet Shipping</span>
                    <span>{Number(cart.shippingAmount) === 0 ? 'Free' : formatINR(cart.shippingAmount)}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-base pt-2 border-t border-charcoal/10">
                    <span>Total</span>
                    <span className="tabular-nums">{formatINR(cart.totalAmount)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-charcoal-muted">
                  <Shield className="w-3.5 h-3.5 text-burgundy shrink-0" />
                  <span>Signature keepsake gift packaging with a complimentary 2ml tester vial.</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/cart"
                    onClick={() => setDrawerOpen(false)}
                    className="py-3 rounded-full border border-charcoal/20 text-center text-xs tracking-[0.14em] uppercase hover:bg-white transition-colors"
                  >
                    View Bag
                  </Link>
                  <button
                    onClick={() => {
                      setDrawerOpen(false);
                      navigate('/checkout');
                    }}
                    className="py-3 rounded-full bg-burgundy text-ivory text-xs tracking-[0.14em] uppercase hover:bg-burgundy-deep transition-colors flex items-center justify-center gap-1.5"
                  >
                    Checkout <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
