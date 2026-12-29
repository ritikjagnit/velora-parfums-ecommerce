import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, Users, ArrowLeft, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout() {
  const { user, isAdmin, loading, logout } = useAuth();
  const navigate = useNavigate();

  if (loading) return <div className="p-12 text-center text-sm">Loading admin workspace...</div>;

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center p-6 text-center">
        <div className="bg-white rounded-3xl p-10 max-w-md border border-charcoal/10 shadow-editorial space-y-4">
          <h1 className="font-editorial text-3xl text-burgundy">Admin Access Required</h1>
          <p className="text-sm text-charcoal-muted">
            You must be signed in with an authorized administrator account to access the VELORA Admin Console.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link to="/login" className="px-6 py-3 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-widest">
              Sign In
            </Link>
            <Link to="/" className="px-6 py-3 rounded-full border border-charcoal/20 text-xs uppercase tracking-widest">
              Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
      isActive ? 'bg-burgundy text-ivory' : 'text-charcoal-muted hover:bg-ivory-soft hover:text-charcoal'
    }`;

  return (
    <div className="min-h-screen bg-[#F5F3EF] flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-charcoal/10 p-5 flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center justify-between pb-6 border-b border-charcoal/10">
            <div>
              <span className="font-editorial text-2xl tracking-[0.18em] uppercase text-burgundy">VELORA</span>
              <p className="text-[10px] tracking-[0.2em] uppercase text-charcoal-muted">Admin Console</p>
            </div>
          </div>
          <nav className="mt-6 space-y-1.5">
            <NavLink to="/admin" end className={navClass}>
              <LayoutDashboard className="w-4 h-4" /> Overview
            </NavLink>
            <NavLink to="/admin/products" className={navClass}>
              <Package className="w-4 h-4" /> Products
            </NavLink>
            <NavLink to="/admin/orders" className={navClass}>
              <ShoppingCart className="w-4 h-4" /> Orders
            </NavLink>
            <NavLink to="/admin/operations" className={navClass}>
              <Users className="w-4 h-4" /> Customers & Marketing
            </NavLink>
          </nav>
        </div>

        <div className="pt-6 border-t border-charcoal/10 space-y-2 mt-6">
          <p className="text-xs text-charcoal-muted truncate px-2">{user?.email}</p>
          <Link
            to="/"
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-charcoal-muted hover:bg-ivory-soft"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Storefront
          </Link>
          <button
            onClick={async () => {
              await logout();
              navigate('/login');
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-burgundy hover:bg-rose-tint/40"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 lg:p-10 overflow-x-hidden">
        <Outlet />
      </main>
    </div>
  );
}
