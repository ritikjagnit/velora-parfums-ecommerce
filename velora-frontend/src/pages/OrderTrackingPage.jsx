import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Package, Truck } from 'lucide-react';
import { orderApi } from '../services/api';
import { formatINR } from '../utils/format';
import { PageTransition } from '../animations/MotionPrimitives';

const STEPS = ['PENDING', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED'];

export default function OrderTrackingPage() {
  const [searchParams] = useSearchParams();
  const [orderNum, setOrderNum] = useState(searchParams.get('order') || '');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  const fetchOrder = async (num) => {
    if (!num?.trim()) return;
    setError('');
    try {
      const res = await orderApi.track(num.trim());
      setOrder(res.data);
    } catch {
      setOrder(null);
      setError('No order found with that order number.');
    }
  };

  useEffect(() => {
    const initial = searchParams.get('order');
    if (initial) fetchOrder(initial);
  }, [searchParams]);

  const currentIdx = order ? Math.max(0, STEPS.indexOf(order.status)) : 0;

  return (
    <PageTransition>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 lg:py-20 space-y-8">
        <div className="text-center">
          <span className="text-xs tracking-[0.2em] uppercase text-burgundy font-semibold">Discreet Dispatch</span>
          <h1 className="font-editorial text-4xl sm:text-5xl mt-2">Track Your Order</h1>
          <p className="text-sm text-charcoal-muted mt-2">
            Enter your VELORA order number (e.g. VLR-261229-XXXXXX).
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchOrder(orderNum);
          }}
          className="flex gap-3 max-w-lg mx-auto"
        >
          <input
            value={orderNum}
            onChange={(e) => setOrderNum(e.target.value)}
            placeholder="Order Number"
            className="flex-1 bg-white border border-charcoal/15 rounded-full px-5 py-3 text-sm focus:outline-none focus:border-burgundy"
          />
          <button
            type="submit"
            className="px-7 py-3 rounded-full bg-burgundy text-ivory text-xs tracking-[0.15em] uppercase font-semibold hover:bg-burgundy-deep transition-colors"
          >
            Track
          </button>
        </form>

        {error && <p className="text-center text-sm text-burgundy">{error}</p>}

        {order && (
          <div className="bg-white rounded-3xl p-7 sm:p-9 border border-charcoal/10 shadow-card space-y-8">
            <div className="flex flex-wrap justify-between gap-4 pb-5 border-b border-charcoal/10">
              <div>
                <p className="text-xs text-charcoal-muted">Order Number</p>
                <p className="font-semibold text-lg">{order.orderNumber}</p>
              </div>
              <div>
                <p className="text-xs text-charcoal-muted">Destination</p>
                <p className="font-medium">{order.city}, {order.state}</p>
              </div>
              <div>
                <p className="text-xs text-charcoal-muted">Total</p>
                <p className="font-semibold tabular-nums">{formatINR(order.totalAmount)}</p>
              </div>
            </div>

            {order.status === 'CANCELLED' ? (
              <div className="p-4 rounded-2xl bg-rose-tint text-burgundy text-sm font-medium text-center">
                This order has been cancelled.
              </div>
            ) : (
              <div className="grid grid-cols-5 gap-2 text-center">
                {STEPS.map((st, idx) => {
                  const done = idx <= currentIdx;
                  return (
                    <div key={st} className="flex flex-col items-center gap-2">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center ${
                          done ? 'bg-burgundy text-ivory' : 'bg-ivory-soft text-charcoal-light'
                        }`}
                      >
                        {idx === 4 ? <CheckCircle2 className="w-4 h-4" /> : idx >= 2 ? <Truck className="w-4 h-4" /> : <Package className="w-4 h-4" />}
                      </div>
                      <span className={`text-[10px] tracking-wider uppercase ${done ? 'font-semibold text-burgundy' : 'text-charcoal-light'}`}>
                        {st}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {order.trackingNumber && (
              <div className="p-4 rounded-2xl bg-ivory-soft text-sm flex justify-between">
                <span className="text-charcoal-muted">Courier Tracking ({order.courierName || 'Partner'})</span>
                <span className="font-semibold">{order.trackingNumber}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
