import { useEffect, useState } from 'react';
import { adminApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function AdminOperationsPage() {
  const [tab, setTab] = useState('customers');
  const [customers, setCustomers] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [newCoupon, setNewCoupon] = useState({ code: '', discountType: 'PERCENTAGE', discountValue: 10, minOrderAmount: 499 });
  const { showToast } = useToast();

  const loadAll = () => {
    adminApi.getCustomers().then((r) => setCustomers(r.data || [])).catch(() => {});
    adminApi.getCoupons().then((r) => setCoupons(r.data || [])).catch(() => {});
    adminApi.getReviews().then((r) => setReviews(r.data || [])).catch(() => {});
    adminApi.getSubscribers().then((r) => setSubscribers(r.data || [])).catch(() => {});
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleToggleCustomer = async (id) => {
    await adminApi.toggleCustomerStatus(id);
    showToast('Customer status updated');
    loadAll();
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    await adminApi.createCoupon(newCoupon);
    showToast('Coupon created');
    setNewCoupon({ code: '', discountType: 'PERCENTAGE', discountValue: 10, minOrderAmount: 499 });
    loadAll();
  };

  const handleToggleReview = async (id) => {
    await adminApi.toggleReview(id);
    showToast('Review visibility updated');
    loadAll();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-4xl">Customers & Marketing</h1>
        <p className="text-sm text-charcoal-muted">Manage customer accounts, coupons, reviews, and newsletter subscribers.</p>
      </div>

      <div className="flex gap-2 border-b border-charcoal/10 pb-3">
        {['customers', 'coupons', 'reviews', 'subscribers'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-full text-xs uppercase tracking-wider ${
              tab === t ? 'bg-burgundy text-ivory' : 'bg-white border border-charcoal/15'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'customers' && (
        <div className="bg-white rounded-2xl border border-charcoal/10 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-charcoal-muted border-b border-charcoal/10 bg-ivory-soft">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Orders</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal/10">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="px-5 py-3 font-medium">{c.fullName}</td>
                  <td className="px-5 py-3 text-charcoal-muted">{c.email}</td>
                  <td className="px-5 py-3">{c.orderCount}</td>
                  <td className="px-5 py-3">
                    <button
                      onClick={() => handleToggleCustomer(c.id)}
                      className={`px-3 py-1 rounded-full text-xs ${
                        c.isActive ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-tint text-burgundy'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Disabled'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'coupons' && (
        <div className="space-y-6">
          <form onSubmit={handleCreateCoupon} className="bg-white p-5 rounded-2xl border border-charcoal/10 flex flex-wrap gap-3 items-end">
            <input
              required
              placeholder="CODE"
              value={newCoupon.code}
              onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })}
              className="bg-ivory border border-charcoal/15 rounded-xl px-3.5 py-2 text-sm"
            />
            <select
              value={newCoupon.discountType}
              onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value })}
              className="bg-ivory border border-charcoal/15 rounded-xl px-3.5 py-2 text-sm"
            >
              <option value="PERCENTAGE">Percentage</option>
              <option value="FLAT">Flat INR</option>
            </select>
            <input
              type="number"
              required
              placeholder="Value"
              value={newCoupon.discountValue}
              onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: Number(e.target.value) })}
              className="w-28 bg-ivory border border-charcoal/15 rounded-xl px-3.5 py-2 text-sm"
            />
            <button type="submit" className="px-5 py-2 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-wider">
              Add Coupon
            </button>
          </form>

          <div className="bg-white rounded-2xl border border-charcoal/10 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-charcoal-muted border-b border-charcoal/10 bg-ivory-soft">
                <tr>
                  <th className="px-5 py-3">Code</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Value</th>
                  <th className="px-5 py-3">Used</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal/10">
                {coupons.map((cp) => (
                  <tr key={cp.id}>
                    <td className="px-5 py-3 font-semibold">{cp.code}</td>
                    <td className="px-5 py-3">{cp.discountType}</td>
                    <td className="px-5 py-3">{cp.discountValue}</td>
                    <td className="px-5 py-3">{cp.usedCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'reviews' && (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="bg-white p-5 rounded-2xl border border-charcoal/10 flex justify-between items-center gap-4">
              <div>
                <p className="font-medium text-sm">{r.productName} · {r.reviewerName} ({r.rating}★)</p>
                <p className="text-xs text-charcoal-muted mt-1">{r.comment}</p>
              </div>
              <button
                onClick={() => handleToggleReview(r.id)}
                className={`px-3 py-1 rounded-full text-xs ${r.isApproved ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-tint text-burgundy'}`}
              >
                {r.isApproved ? 'Approved' : 'Hidden'}
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'subscribers' && (
        <div className="bg-white rounded-2xl p-6 border border-charcoal/10 space-y-2">
          {subscribers.length === 0 ? (
            <p className="text-sm text-charcoal-muted">No newsletter subscribers yet.</p>
          ) : (
            subscribers.map((s) => (
              <div key={s.id} className="text-sm py-2 border-b border-charcoal/10 last:border-0">
                {s.email}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
