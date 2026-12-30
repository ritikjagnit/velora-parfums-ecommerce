import { useEffect, useState } from 'react';
import { Truck, X } from 'lucide-react';
import { adminApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatINR } from '../../utils/format';

const STATUSES = ['PENDING', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [editingOrder, setEditingOrder] = useState(null);
  const [form, setForm] = useState({ status: 'CONFIRMED', courierName: '', trackingNumber: '' });
  const { showToast } = useToast();

  const loadOrders = () => {
    adminApi.getOrders(0, 50).then((res) => setOrders(res.data?.content || [])).catch(() => {});
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const openManage = (order) => {
    setEditingOrder(order);
    setForm({
      status: order.status || 'PENDING',
      courierName: order.courierName || '',
      trackingNumber: order.trackingNumber || '',
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await adminApi.updateOrderStatus(editingOrder.id, form);
      showToast(`Order ${editingOrder.orderNumber} updated`);
      setEditingOrder(null);
      loadOrders();
    } catch {
      showToast('Failed to update order', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-4xl">Orders &amp; Fulfillment</h1>
        <p className="text-sm text-charcoal-muted">
          Review order details, assign courier tracking numbers, and update delivery status.
        </p>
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
              <th className="px-5 py-3.5">Tracking</th>
              <th className="px-5 py-3.5 text-right">Action</th>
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
                  <span className="px-2.5 py-1 rounded-full bg-ivory-soft text-xs font-medium">{o.status}</span>
                </td>
                <td className="px-5 py-3.5 text-xs text-charcoal-muted">
                  {o.trackingNumber ? `${o.courierName || 'Courier'}: ${o.trackingNumber}` : 'Not assigned'}
                </td>
                <td className="px-5 py-3.5 text-right">
                  <button
                    onClick={() => openManage(o)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-charcoal/15 text-xs hover:bg-burgundy hover:text-ivory hover:border-burgundy transition-colors"
                  >
                    <Truck className="w-3.5 h-3.5" /> Manage
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingOrder && (
        <div className="fixed inset-0 z-50 bg-charcoal/50 flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="bg-white rounded-3xl p-7 max-w-md w-full space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-2xl">Update {editingOrder.orderNumber}</h2>
              <button type="button" onClick={() => setEditingOrder(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-charcoal-muted mb-1">Order Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full bg-ivory border border-charcoal/15 rounded-xl px-3.5 py-2.5 text-sm"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-charcoal-muted mb-1">Courier Partner</label>
              <input
                value={form.courierName}
                onChange={(e) => setForm({ ...form, courierName: e.target.value })}
                placeholder="e.g. Delhivery, BlueDart, DTDC"
                className="w-full bg-ivory border border-charcoal/15 rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-charcoal-muted mb-1">Tracking Number (AWB)</label>
              <input
                value={form.trackingNumber}
                onChange={(e) => setForm({ ...form, trackingNumber: e.target.value })}
                placeholder="e.g. DLV987654321"
                className="w-full bg-ivory border border-charcoal/15 rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <button type="submit" className="w-full py-3 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-widest">
              Save &amp; Notify
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
