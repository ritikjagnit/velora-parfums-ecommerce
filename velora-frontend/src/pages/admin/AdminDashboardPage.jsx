import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, IndianRupee, Package, ShoppingBag, Users, Clock } from 'lucide-react';
import { adminApi } from '../../services/api';
import { formatINR } from '../../utils/format';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .getDashboard()
      .then((res) => setStats(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-sm text-charcoal-muted">Loading analytics...</div>;
  if (!stats) return <div className="text-sm text-burgundy">Unable to load dashboard stats.</div>;

  const kpis = [
    { label: 'Total Revenue', value: formatINR(stats.totalRevenue), icon: IndianRupee },
    { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag },
    { label: 'Pending Orders', value: stats.pendingOrders, icon: Clock },
    { label: 'Total Customers', value: stats.totalCustomers, icon: Users },
    { label: 'Active Products', value: stats.totalProducts, icon: Package },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-editorial text-4xl">Dashboard Overview</h1>
        <p className="text-sm text-charcoal-muted mt-1">Live store metrics from PostgreSQL.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="bg-white rounded-2xl p-5 border border-charcoal/10">
              <div className="flex items-center justify-between text-charcoal-muted">
                <span className="text-xs uppercase tracking-wider">{kpi.label}</span>
                <Icon className="w-4 h-4 text-burgundy" />
              </div>
              <p className="text-2xl font-semibold mt-3 tabular-nums">{kpi.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-8 bg-white rounded-2xl p-6 border border-charcoal/10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-editorial text-2xl">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs text-burgundy hover:underline">
              Manage all →
            </Link>
          </div>
          {stats.recentOrders?.length === 0 ? (
            <p className="text-sm text-charcoal-muted py-6">No orders placed yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase text-charcoal-muted border-b border-charcoal/10">
                  <tr>
                    <th className="py-2.5">Order #</th>
                    <th className="py-2.5">Recipient</th>
                    <th className="py-2.5">Status</th>
                    <th className="py-2.5 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-charcoal/10">
                  {stats.recentOrders.map((o) => (
                    <tr key={o.id}>
                      <td className="py-3 font-medium">{o.orderNumber}</td>
                      <td className="py-3">{o.recipientName}</td>
                      <td className="py-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-ivory-soft text-xs">{o.status}</span>
                      </td>
                      <td className="py-3 text-right tabular-nums">{formatINR(o.totalAmount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Low Stock Alert */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-6 border border-charcoal/10">
          <h2 className="font-editorial text-2xl flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-burgundy" /> Low Stock
          </h2>
          {stats.lowStockProducts?.length === 0 ? (
            <p className="text-sm text-charcoal-muted">All active products are well stocked.</p>
          ) : (
            <div className="space-y-3">
              {stats.lowStockProducts.map((p) => (
                <div key={p.id} className="flex justify-between items-center text-sm p-3 rounded-xl bg-ivory-soft">
                  <span className="truncate pr-2">{p.name}</span>
                  <span className="text-xs font-semibold text-burgundy shrink-0">{p.stockQuantity} left</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
