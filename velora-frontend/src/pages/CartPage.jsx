import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ArrowRight, ShieldCheck, Tag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/format';
import { PageTransition } from '../animations/MotionPrimitives';

export default function CartPage() {
  const { cart, updateQuantity, removeItem, applyCoupon, removeCoupon } = useCart();
  const [couponCode, setCouponCode] = useState('');
  const [couponErr, setCouponErr] = useState('');
  const navigate = useNavigate();

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    setCouponErr('');
    if (!couponCode.trim()) return;
    try {
      await applyCoupon(couponCode.trim());
      setCouponCode('');
    } catch (err) {
      setCouponErr(err.response?.data?.message || err.message || 'Invalid coupon');
    }
  };

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <h1 className="font-editorial text-4xl sm:text-5xl mb-10">Shopping Bag</h1>

        {!cart.items?.length ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-charcoal/10">
            <p className="font-editorial text-3xl">Your bag is currently empty</p>
            <p className="text-sm text-charcoal-muted mt-2">
              Discover our discreetly packaged essentials crafted for modern comfort.
            </p>
            <Link
              to="/shop"
              className="mt-6 inline-block px-8 py-3.5 rounded-full bg-burgundy text-ivory text-xs tracking-[0.16em] uppercase hover:bg-burgundy-deep transition-colors"
            >
              Browse Collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-8 space-y-4">
              {cart.items.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-3xl p-5 sm:p-6 border border-charcoal/10 flex gap-5 items-center"
                >
                  <img
                    src={item.productImage}
                    alt={item.productName}
                    className="w-24 h-28 object-cover rounded-2xl bg-ivory-soft shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <Link to={`/product/${item.productSlug}`} className="font-editorial text-2xl hover:text-burgundy">
                      {item.productName}
                    </Link>
                    <p className="text-xs text-charcoal-muted mt-1">{item.packSize}</p>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                      <div className="inline-flex items-center border border-charcoal/15 rounded-full">
                        <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-2 hover:text-burgundy">
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-semibold tabular-nums">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-2 hover:text-burgundy">
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="font-semibold tabular-nums">
                        {formatINR(item.lineTotal || item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="p-2 text-charcoal-light hover:text-burgundy transition-colors"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4 bg-white rounded-3xl p-7 border border-charcoal/10 space-y-5 sticky top-24">
              <h2 className="font-editorial text-2xl">Order Summary</h2>

              {cart.couponCode ? (
                <div className="flex items-center justify-between text-xs bg-ivory-soft px-3.5 py-2.5 rounded-xl border border-champagne">
                  <span className="flex items-center gap-1.5 text-burgundy font-medium">
                    <Tag className="w-3.5 h-3.5" /> {cart.couponCode} applied
                  </span>
                  <button onClick={removeCoupon} className="underline text-charcoal-muted">Remove</button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Coupon code (VELORA10)"
                    className="flex-1 bg-ivory border border-charcoal/15 rounded-full px-4 py-2 text-xs focus:outline-none focus:border-burgundy"
                  />
                  <button type="submit" className="px-4 py-2 rounded-full border border-charcoal/20 text-xs uppercase">
                    Apply
                  </button>
                </form>
              )}
              {couponErr && <p className="text-xs text-burgundy">{couponErr}</p>}

              <div className="space-y-2.5 text-sm pt-2">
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
                <div className="flex justify-between font-semibold text-base pt-3 border-t border-charcoal/10">
                  <span>Total</span>
                  <span className="tabular-nums">{formatINR(cart.totalAmount)}</span>
                </div>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="w-full py-3.5 rounded-full bg-burgundy text-ivory text-xs tracking-[0.16em] uppercase font-semibold hover:bg-burgundy-deep transition-colors flex items-center justify-center gap-2"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-[11px] text-charcoal-muted flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-burgundy shrink-0" />
                Keepsake gift packaging · Complimentary 2ml sample vial
              </p>
            </div>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
