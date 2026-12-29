import { Printer, X } from 'lucide-react';
import { formatINR } from '../utils/format';

export default function OrderInvoiceModal({ order, onClose }) {
  if (!order) return null;

  return (
    <div className="fixed inset-0 z-[90] bg-charcoal/55 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white text-charcoal w-full max-w-2xl rounded-3xl p-7 sm:p-10 shadow-editorial border border-charcoal/10 max-h-[90vh] overflow-y-auto space-y-6"
      >
        <div className="flex items-start justify-between border-b border-charcoal/10 pb-5">
          <div>
            <span className="font-editorial text-3xl tracking-[0.2em] uppercase text-burgundy">VELORA</span>
            <p className="text-xs text-charcoal-muted mt-1">Tax Invoice / Order Receipt</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="px-4 py-2 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-wider flex items-center gap-1.5 hover:bg-burgundy-deep"
            >
              <Printer className="w-3.5 h-3.5" /> Print / PDF
            </button>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-ivory-soft">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs uppercase tracking-wider text-charcoal-muted">Billed &amp; Shipped To</p>
            <p className="font-semibold mt-1">{order.recipientName}</p>
            <p className="text-charcoal-muted text-xs mt-0.5">
              {order.shippingLine1}{order.shippingLine2 ? `, ${order.shippingLine2}` : ''}
            </p>
            <p className="text-charcoal-muted text-xs">
              {order.city}, {order.state} - {order.pincode}
            </p>
            <p className="text-charcoal-muted text-xs">Phone: {order.phone}</p>
          </div>
          <div className="sm:text-right space-y-1">
            <p className="text-xs text-charcoal-muted">Order #: <span className="font-semibold text-charcoal">{order.orderNumber}</span></p>
            <p className="text-xs text-charcoal-muted">
              Date: <span className="text-charcoal">{order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN') : 'Today'}</span>
            </p>
            <p className="text-xs text-charcoal-muted">Payment: <span className="text-charcoal">{order.paymentMethod} ({order.paymentStatus})</span></p>
            <p className="text-xs text-charcoal-muted">Status: <span className="text-charcoal font-medium">{order.status}</span></p>
          </div>
        </div>

        <table className="w-full text-sm text-left border-t border-b border-charcoal/10">
          <thead className="text-xs uppercase text-charcoal-muted border-b border-charcoal/10">
            <tr>
              <th className="py-3">Item</th>
              <th className="py-3">Edition</th>
              <th className="py-3 text-center">Qty</th>
              <th className="py-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal/10">
            {(order.items || []).map((item) => (
              <tr key={item.id}>
                <td className="py-3 font-medium">{item.productName}</td>
                <td className="py-3 text-charcoal-muted">{item.packSize}</td>
                <td className="py-3 text-center">{item.quantity}</td>
                <td className="py-3 text-right tabular-nums">{formatINR(item.totalPrice)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="space-y-1.5 text-sm max-w-xs ml-auto">
          <div className="flex justify-between text-charcoal-muted">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatINR(order.subtotal)}</span>
          </div>
          {Number(order.discountAmount) > 0 && (
            <div className="flex justify-between text-burgundy">
              <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
              <span className="tabular-nums">-{formatINR(order.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between text-charcoal-muted">
            <span>Shipping</span>
            <span>{Number(order.shippingAmount) === 0 ? 'Free' : formatINR(order.shippingAmount)}</span>
          </div>
          <div className="flex justify-between font-semibold text-base pt-2 border-t border-charcoal/10">
            <span>Total Paid / Due</span>
            <span className="tabular-nums">{formatINR(order.totalAmount)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
