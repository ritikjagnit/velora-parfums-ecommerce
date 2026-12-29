import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, FileText } from 'lucide-react';
import { orderApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/format';
import OrderInvoiceModal from '../components/OrderInvoiceModal';
import { PageTransition } from '../animations/MotionPrimitives';

export default function OrdersPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    orderApi
      .getMyOrders()
      .then((res) => setOrders(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isAuthenticated, navigate]);

  return (
    <PageTransition>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <span className="text-xs tracking-[0.2em] uppercase text-burgundy font-semibold">Private History</span>
        <h1 className="font-editorial text-4xl sm:text-5xl mt-1 mb-10">My Orders</h1>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div key={n} className="h-32 rounded-3xl skeleton-shimmer" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-charcoal/10">
            <Package className="w-10 h-10 text-burgundy mx-auto mb-3" />
            <p className="font-editorial text-3xl">No orders yet</p>
            <Link to="/shop" className="mt-5 inline-block px-7 py-3 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-widest">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-3xl p-6 sm:p-7 border border-charcoal/10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-charcoal/10">
                  <div>
                    <p className="text-xs text-charcoal-muted">Order Number</p>
                    <p className="font-semibold">{order.orderNumber}</p>
                  </div>
                  <div>
                    <p className="text-xs text-charcoal-muted">Status</p>
                    <span className="inline-block px-3 py-1 rounded-full bg-ivory-soft text-xs font-medium">
                      {order.status}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs text-charcoal-muted">Total</p>
                    <p className="font-semibold tabular-nums">{formatINR(order.totalAmount)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setInvoiceOrder(order)}
                      className="px-4 py-2 rounded-full border border-charcoal/20 text-xs uppercase tracking-wider hover:bg-ivory-soft transition-colors flex items-center gap-1.5"
                    >
                      <FileText className="w-3.5 h-3.5" /> Invoice
                    </button>
                    <Link
                      to={`/track-order?order=${order.orderNumber}`}
                      className="px-4 py-2 rounded-full border border-charcoal/20 text-xs uppercase tracking-wider hover:bg-burgundy hover:text-ivory hover:border-burgundy transition-colors"
                    >
                      Track
                    </Link>
                  </div>
                </div>

                <div className="space-y-2">
                  {(order.items || []).map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span>
                        {item.productName} <span className="text-charcoal-muted">({item.packSize} × {item.quantity})</span>
                      </span>
                      <span className="tabular-nums">{formatINR(item.totalPrice)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
        <OrderInvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
      </div>
    </PageTransition>
  );
}
