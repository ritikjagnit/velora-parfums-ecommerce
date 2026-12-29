import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, CreditCard, Lock, PackageCheck, ShieldCheck, Truck, FileText } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { orderApi, paymentApi } from '../services/api';
import { formatINR } from '../utils/format';
import OrderInvoiceModal from '../components/OrderInvoiceModal';
import { PageTransition } from '../animations/MotionPrimitives';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const { cart, refreshCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [form, setForm] = useState({
    recipientName: user?.fullName || '',
    phone: user?.phone || '',
    shippingLine1: '',
    shippingLine2: '',
    city: '',
    state: '',
    pincode: '',
    deliveryInstructions: '',
    discreetPackaging: true,
    paymentMethod: 'COD',
  });

  const idempotencyKey = useMemo(() => `vlr-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, []);

  if (!isAuthenticated) {
    return (
      <PageTransition>
        <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-5">
          <Lock className="w-10 h-10 text-burgundy mx-auto" />
          <h1 className="font-editorial text-4xl">Sign In to Complete Checkout</h1>
          <p className="text-sm text-charcoal-muted">
            To keep your order history private and protected, please sign in or create an account before placing your order.
          </p>
          <div className="flex justify-center gap-4 pt-2">
            <Link
              to="/login"
              state={{ from: '/checkout' }}
              className="px-7 py-3.5 rounded-full bg-burgundy text-ivory text-xs tracking-[0.16em] uppercase"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              state={{ from: '/checkout' }}
              className="px-7 py-3.5 rounded-full border border-charcoal/20 text-xs tracking-[0.16em] uppercase"
            >
              Create Account
            </Link>
          </div>
        </div>
      </PageTransition>
    );
  }

  const handlePlaceOrder = async () => {
    setSubmitting(true);
    try {
      const orderRes = await orderApi.create(
        {
          ...form,
          couponCode: cart.couponCode || null,
        },
        idempotencyKey
      );
      const order = orderRes.data;

      if (form.paymentMethod === 'RAZORPAY') {
        const payRes = await paymentApi.create(order.id);
        const payData = payRes.data;
        if (!payData.testMode) {
          const loaded = await loadRazorpayScript();
          if (!loaded) {
            showToast('Unable to load Razorpay checkout SDK.', 'error');
          } else {
            await new Promise((resolve, reject) => {
              const rzp = new window.Razorpay({
                key: payData.keyId,
                amount: Math.round(Number(payData.amount) * 100),
                currency: payData.currency || 'INR',
                name: 'VELORA Parfums',
                description: `Order ${order.orderNumber}`,
                order_id: payData.razorpayOrderId,
                prefill: { name: form.recipientName, contact: form.phone, email: user?.email || '' },
                theme: { color: '#4A1424' },
                handler: async (response) => {
                  try {
                    const verified = await paymentApi.verify({
                      orderId: order.id,
                      razorpayOrderId: response.razorpay_order_id,
                      razorpayPaymentId: response.razorpay_payment_id,
                      razorpaySignature: response.razorpay_signature,
                    });
                    order.status = verified.data.status;
                    order.paymentStatus = verified.data.paymentStatus;
                    resolve();
                  } catch (err) {
                    reject(err);
                  }
                },
                modal: {
                  ondismiss: () => resolve(),
                },
              });
              rzp.open();
            });
          }
        } else {
          showToast('Order created. Configure RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in .env for live Razorpay modal.');
        }
      }

      await refreshCart();
      setPlacedOrder(order);
      setStep(3);
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to place order. Please check your details.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const validateStep1 = (e) => {
    e.preventDefault();
    if (!/^[0-9]{6}$/.test(form.pincode.trim())) {
      showToast('Please enter a valid 6-digit PIN code', 'error');
      return;
    }
    if (!/^[0-9]{10,15}$/.test(form.phone.trim())) {
      showToast('Please enter a valid 10-digit mobile number', 'error');
      return;
    }
    setStep(2);
  };

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        {/* Progress Indicator */}
        <div className="max-w-xl mx-auto mb-12">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.15em]">
            <span className={step >= 1 ? 'text-burgundy font-semibold' : 'text-charcoal-light'}>1. Delivery</span>
            <span className={step >= 2 ? 'text-burgundy font-semibold' : 'text-charcoal-light'}>2. Payment</span>
            <span className={step >= 3 ? 'text-burgundy font-semibold' : 'text-charcoal-light'}>3. Confirmed</span>
          </div>
          <div className="mt-3 h-1 bg-charcoal/10 rounded-full overflow-hidden">
            <motion.div
              animate={{ width: step === 1 ? '33%' : step === 2 ? '68%' : '100%' }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="h-full bg-burgundy"
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-10"
            >
              <form onSubmit={validateStep1} className="lg:col-span-7 bg-white rounded-3xl p-7 sm:p-9 border border-charcoal/10 space-y-5">
                <h1 className="font-editorial text-3xl">Delivery &amp; Gift Details</h1>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-charcoal-muted mb-1.5">Recipient Name</label>
                    <input
                      required
                      value={form.recipientName}
                      onChange={(e) => setForm({ ...form, recipientName: e.target.value })}
                      className="w-full bg-ivory border border-charcoal/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-burgundy"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-charcoal-muted mb-1.5">Mobile Number</label>
                    <input
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="10-digit mobile number"
                      className="w-full bg-ivory border border-charcoal/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-burgundy"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-charcoal-muted mb-1.5">Address Line 1</label>
                  <input
                    required
                    value={form.shippingLine1}
                    onChange={(e) => setForm({ ...form, shippingLine1: e.target.value })}
                    placeholder="Flat, House no., Building, Street"
                    className="w-full bg-ivory border border-charcoal/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-burgundy"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-charcoal-muted mb-1.5">Address Line 2 (Optional)</label>
                  <input
                    value={form.shippingLine2}
                    onChange={(e) => setForm({ ...form, shippingLine2: e.target.value })}
                    placeholder="Landmark, Area"
                    className="w-full bg-ivory border border-charcoal/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-burgundy"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-charcoal-muted mb-1.5">City</label>
                    <input
                      required
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="w-full bg-ivory border border-charcoal/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-burgundy"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-charcoal-muted mb-1.5">State</label>
                    <input
                      required
                      value={form.state}
                      onChange={(e) => setForm({ ...form, state: e.target.value })}
                      className="w-full bg-ivory border border-charcoal/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-burgundy"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-charcoal-muted mb-1.5">PIN Code</label>
                    <input
                      required
                      maxLength={6}
                      value={form.pincode}
                      onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                      className="w-full bg-ivory border border-charcoal/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-burgundy"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-charcoal-muted mb-1.5">Delivery Instructions (Optional)</label>
                  <input
                    value={form.deliveryInstructions}
                    onChange={(e) => setForm({ ...form, deliveryInstructions: e.target.value })}
                    placeholder="e.g. Leave with security gate, call upon arrival"
                    className="w-full bg-ivory border border-charcoal/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-burgundy"
                  />
                </div>

                <label className="flex items-start gap-3 p-4 rounded-2xl bg-ivory-soft border border-charcoal/10 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.discreetPackaging}
                    onChange={(e) => setForm({ ...form, discreetPackaging: e.target.checked })}
                    className="mt-1 accent-burgundy"
                  />
                  <div>
                    <p className="text-sm font-medium flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-burgundy" /> Complimentary Keepsake Gift Box &amp; 2ml Sample
                    </p>
                    <p className="text-xs text-charcoal-muted mt-0.5">
                      Includes signature velvet-lined presentation and a matching 2ml tester vial.
                    </p>
                  </div>
                </label>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-burgundy text-ivory text-xs tracking-[0.16em] uppercase font-semibold hover:bg-burgundy-deep transition-colors"
                >
                  Continue to Payment
                </button>
              </form>

              <OrderSummaryCard cart={cart} />
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-10"
            >
              <div className="lg:col-span-7 bg-white rounded-3xl p-7 sm:p-9 border border-charcoal/10 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-editorial text-3xl">Payment Method</h2>
                  <button onClick={() => setStep(1)} className="text-xs underline text-charcoal-muted">
                    Edit Address
                  </button>
                </div>

                <div className="space-y-3">
                  <label
                    className={`flex items-start gap-4 p-5 rounded-2xl border cursor-pointer transition-colors ${
                      form.paymentMethod === 'COD' ? 'border-burgundy bg-rose-tint/30' : 'border-charcoal/15'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={form.paymentMethod === 'COD'}
                      onChange={() => setForm({ ...form, paymentMethod: 'COD' })}
                      className="mt-1 accent-burgundy"
                    />
                    <div>
                      <p className="font-medium text-sm flex items-center gap-2">
                        <Truck className="w-4 h-4 text-burgundy" /> Cash / UPI on Delivery (COD)
                      </p>
                      <p className="text-xs text-charcoal-muted mt-1">
                        Pay discreetly at your doorstep upon receiving your unmarked parcel.
                      </p>
                    </div>
                  </label>

                  <label
                    className={`flex items-start gap-4 p-5 rounded-2xl border cursor-pointer transition-colors ${
                      form.paymentMethod === 'RAZORPAY' ? 'border-burgundy bg-rose-tint/30' : 'border-charcoal/15'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={form.paymentMethod === 'RAZORPAY'}
                      onChange={() => setForm({ ...form, paymentMethod: 'RAZORPAY' })}
                      className="mt-1 accent-burgundy"
                    />
                    <div>
                      <p className="font-medium text-sm flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-burgundy" /> Razorpay (UPI, Cards, NetBanking)
                      </p>
                      <p className="text-xs text-charcoal-muted mt-1">
                        Encrypted payment verified on our server. We never store card details.
                      </p>
                    </div>
                  </label>
                </div>

                <button
                  disabled={submitting || !cart.items?.length}
                  onClick={handlePlaceOrder}
                  className="w-full py-4 rounded-full bg-burgundy text-ivory text-xs tracking-[0.16em] uppercase font-semibold hover:bg-burgundy-deep transition-colors disabled:opacity-50"
                >
                  {submitting ? 'Processing Order...' : `Confirm Order · ${formatINR(cart.totalAmount)}`}
                </button>
              </div>

              <OrderSummaryCard cart={cart} />
            </motion.div>
          )}

          {step === 3 && placedOrder && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-2xl mx-auto bg-white rounded-[2.2rem] p-8 sm:p-12 border border-charcoal/10 shadow-editorial text-center space-y-5"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 220, damping: 16, delay: 0.15 }}
                className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto"
              >
                <CheckCircle2 className="w-8 h-8" />
              </motion.div>
              <span className="text-xs tracking-[0.2em] uppercase text-burgundy font-semibold block">
                Order Confirmed
              </span>
              <h1 className="font-editorial text-4xl sm:text-5xl">Thank you, {placedOrder.recipientName}</h1>
              <p className="text-sm text-charcoal-muted">
                Order <span className="font-semibold text-charcoal">{placedOrder.orderNumber}</span> has been received and will ship in plain, unbranded packaging.
              </p>

              <div className="bg-ivory-soft rounded-2xl p-5 text-left text-sm space-y-2 border border-charcoal/10">
                <div className="flex justify-between">
                  <span className="text-charcoal-muted">Status</span>
                  <span className="font-medium">{placedOrder.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-charcoal-muted">Payment</span>
                  <span className="font-medium">{placedOrder.paymentMethod} ({placedOrder.paymentStatus})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-charcoal-muted">Total</span>
                  <span className="font-semibold tabular-nums">{formatINR(placedOrder.totalAmount)}</span>
                </div>
              </div>

              <div className="pt-4 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setInvoiceOpen(true)}
                  className="px-6 py-3.5 rounded-full border border-charcoal/20 text-xs tracking-[0.15em] uppercase flex items-center gap-2 hover:bg-ivory-soft"
                >
                  <FileText className="w-4 h-4" /> View Invoice
                </button>
                <Link
                  to={`/track-order?order=${placedOrder.orderNumber}`}
                  className="px-7 py-3.5 rounded-full bg-burgundy text-ivory text-xs tracking-[0.15em] uppercase flex items-center gap-2"
                >
                  <PackageCheck className="w-4 h-4" /> Track Order
                </Link>
                <Link
                  to="/shop"
                  className="px-7 py-3.5 rounded-full border border-charcoal/20 text-xs tracking-[0.15em] uppercase"
                >
                  Continue Shopping
                </Link>
              </div>
              <OrderInvoiceModal order={invoiceOpen ? placedOrder : null} onClose={() => setInvoiceOpen(false)} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}

function OrderSummaryCard({ cart }) {
  return (
    <div className="lg:col-span-5 bg-white rounded-3xl p-7 border border-charcoal/10 space-y-5 h-fit sticky top-24">
      <h3 className="font-editorial text-2xl">Order Summary</h3>
      <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
        {(cart.items || []).map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-3 text-sm">
            <div className="min-w-0">
              <p className="font-medium truncate">{item.productName}</p>
              <p className="text-xs text-charcoal-muted">
                {item.packSize} × {item.quantity}
              </p>
            </div>
            <span className="tabular-nums font-medium">{formatINR(item.lineTotal || item.unitPrice * item.quantity)}</span>
          </div>
        ))}
      </div>
      <div className="pt-4 border-t border-charcoal/10 space-y-2 text-sm">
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
          <span>Shipping</span>
          <span>{Number(cart.shippingAmount) === 0 ? 'Free' : formatINR(cart.shippingAmount)}</span>
        </div>
        <div className="flex justify-between font-semibold text-base pt-2 border-t border-charcoal/10">
          <span>Total</span>
          <span className="tabular-nums">{formatINR(cart.totalAmount)}</span>
        </div>
      </div>
    </div>
  );
}
