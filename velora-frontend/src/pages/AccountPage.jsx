import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Package, Heart, MapPin, Shield, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { customerApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import { PageTransition } from '../animations/MotionPrimitives';

export default function AccountPage() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState([]);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    customerApi.getAddresses().then((res) => setAddresses(res.data || [])).catch(() => {});
  }, [isAuthenticated, navigate]);

  const handleDeleteAddress = async (id) => {
    try {
      await customerApi.deleteAddress(id);
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      showToast('Address removed');
    } catch {
      showToast('Unable to remove address', 'error');
    }
  };

  if (!user) return null;

  return (
    <PageTransition>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-charcoal/10">
          <div>
            <span className="text-xs tracking-[0.2em] uppercase text-burgundy font-semibold">Private Account</span>
            <h1 className="font-editorial text-4xl sm:text-5xl mt-1">Hello, {user.fullName}</h1>
            <p className="text-sm text-charcoal-muted mt-1">{user.email}</p>
          </div>
          <div className="flex items-center gap-3">
            {isAdmin && (
              <Link
                to="/admin"
                className="px-5 py-2.5 rounded-full bg-burgundy text-ivory text-xs tracking-[0.14em] uppercase"
              >
                Admin Dashboard
              </Link>
            )}
            <button
              onClick={async () => {
                await logout();
                navigate('/');
              }}
              className="px-5 py-2.5 rounded-full border border-charcoal/20 text-xs tracking-[0.14em] uppercase flex items-center gap-2 hover:bg-white transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link to="/orders" className="bg-white p-7 rounded-3xl border border-charcoal/10 hover:border-burgundy transition-colors">
            <Package className="w-6 h-6 text-burgundy mb-4" />
            <h2 className="font-editorial text-2xl">My Orders</h2>
            <p className="text-xs text-charcoal-muted mt-1">View private order history and tracking updates.</p>
          </Link>

          <Link to="/wishlist" className="bg-white p-7 rounded-3xl border border-charcoal/10 hover:border-burgundy transition-colors">
            <Heart className="w-6 h-6 text-burgundy mb-4" />
            <h2 className="font-editorial text-2xl">Wishlist</h2>
            <p className="text-xs text-charcoal-muted mt-1">Revisit your saved VELORA essentials.</p>
          </Link>

          <Link to="/track-order" className="bg-white p-7 rounded-3xl border border-charcoal/10 hover:border-burgundy transition-colors">
            <Shield className="w-6 h-6 text-burgundy mb-4" />
            <h2 className="font-editorial text-2xl">Track Order</h2>
            <p className="text-xs text-charcoal-muted mt-1">Check live dispatch status by order number.</p>
          </Link>
        </div>

        {addresses.length > 0 && (
          <div className="bg-white rounded-3xl p-7 border border-charcoal/10 space-y-4">
            <h3 className="font-editorial text-2xl flex items-center gap-2">
              <MapPin className="w-5 h-5 text-burgundy" /> Saved Addresses
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {addresses.map((addr) => (
                <div key={addr.id} className="p-4 rounded-2xl bg-ivory-soft border border-charcoal/10 flex justify-between gap-3">
                  <div className="text-sm">
                    <p className="font-medium">{addr.recipientName}</p>
                    <p className="text-xs text-charcoal-muted mt-1">
                      {addr.line1}, {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                  </div>
                  <button onClick={() => handleDeleteAddress(addr.id)} className="text-charcoal-light hover:text-burgundy">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
