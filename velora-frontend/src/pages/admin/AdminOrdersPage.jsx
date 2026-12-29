import { useEffect, useState } from 'react';
import { adminApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatINR } from '../../utils/format';

const STATUSES = ['PENDING', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const { showToast } = useToast();

  const loadOrders = () => {
    adminApi.getOrders(0, 50).then((res) => setOrders(res.data?.content || [])).catch(() => {});
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId, status) => {
    try {
      await adminApi.updateOrderStatus(orderId, { status });
      showToast(`Order updated to ${status}`);
      loadOrders();
    } catch {
      showToast('Failed to update order', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-4xl">Orders</h1>
        <p className="text-sm text-charcoal-muted">Review order details, update fulfillment status, and manage refunds.</p>
      </div>

      <div className="bg-white rounded-2xl border border-charcoal/10 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-charcoal-muted border-b border-charcoal/10 bg-ivory-soft">
            <tr>
              <th className="px-5 py-3.5">Order #</th>
              <th className="px-5 py-3.5">Customer</th>
              <th className="px-5 py-3.5">Payment</th>
              <th className="px-5 py-3.5">Total</th>
              <th className="px-5 py-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal/10">
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="px-5 py-3.5 font-medium">{o.orderNumber}</td>
                <td className="px-5 py-3.5">
                  <p>{o.recipientName}</p>
                  <p className="text-xs text-charcoal-muted">{o.city}, {o.pincode}</p>
                </td>
                <td className="px-5 py-3.5 text-xs">
                  {o.paymentMethod} ({o.paymentStatus})
                </td>
                <td className="px-5 py-3.5 tabular-nums font-medium">{formatINR(o.totalAmount)}</td>
                <td className="px-5 py-3.5">
                  <select
                    value={o.status}
                    onChange={(e) => handleStatusChange(o.id, e.target.value)}
                    className="bg-ivory border border-charcoal/15 rounded-full px-3 py-1.5 text-xs"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
