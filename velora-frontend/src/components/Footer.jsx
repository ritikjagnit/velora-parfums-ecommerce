import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, Lock } from 'lucide-react';
import { customerApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import { StaggerContainer, StaggerItem } from '../animations/MotionPrimitives';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await customerApi.subscribeNewsletter(email.trim());
      showToast(res.data?.message || 'Subscribed to VELORA Dispatches.');
      setEmail('');
    } catch (err) {
      showToast(err.response?.data?.message || 'Please enter a valid email address.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-burgundy-deep text-ivory pt-20 pb-10 border-t border-ivory/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-16 border-b border-ivory/15">
          {/* Brand & Newsletter */}
          <StaggerItem className="md:col-span-5 space-y-5">
            <Link to="/" className="font-editorial text-3xl tracking-[0.22em] uppercase block">
              VELORA
            </Link>
            <p className="text-sm text-ivory/75 max-w-sm leading-relaxed">
              Small-batch Extrait de Parfum and pure artisanal attars crafted with rare botanicals for lasting presence.
            </p>
            <form onSubmit={handleSubscribe} className="pt-2 max-w-md">
              <label className="block text-[11px] tracking-[0.18em] uppercase text-champagne mb-2.5">
                Atelier Dispatches — Limited Releases &amp; Scent Notes
              </label>
              <div className="flex items-center bg-ivory/10 border border-ivory/20 rounded-full p-1.5 focus-within:border-champagne transition-colors">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="flex-1 bg-transparent px-4 py-2 text-sm text-ivory placeholder:text-ivory/45 focus:outline-none"
                />
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  disabled={submitting}
                  type="submit"
                  className="px-5 py-2.5 rounded-full bg-champagne text-charcoal text-xs tracking-[0.14em] uppercase font-medium hover:bg-ivory transition-colors flex items-center gap-1.5"
                >
                  {submitting ? 'Joining' : 'Join'} <ArrowRight className="w-3.5 h-3.5" />
                </motion.button>
              </div>
            </form>
          </StaggerItem>

          {/* Shop Links */}
          <StaggerItem className="md:col-span-2 space-y-3">
            <h4 className="text-xs tracking-[0.18em] uppercase text-champagne font-sans font-semibold">Shop</h4>
            <ul className="space-y-2.5 text-sm text-ivory/75">
              <li><Link to="/shop" className="hover:text-champagne transition-colors">Shop All</Link></li>
              <li><Link to="/categories/extrait-de-parfum" className="hover:text-champagne transition-colors">Extrait de Parfum</Link></li>
              <li><Link to="/categories/oud-amber" className="hover:text-champagne transition-colors">Oud &amp; Amber</Link></li>
              <li><Link to="/categories/floral-rose" className="hover:text-champagne transition-colors">Floral &amp; Rose</Link></li>
              <li><Link to="/categories/artisanal-attars" className="hover:text-champagne transition-colors">Artisanal Attars</Link></li>
              <li><Link to="/categories/discovery-sets" className="hover:text-champagne transition-colors">Discovery Sets</Link></li>
            </ul>
          </StaggerItem>

          {/* Customer Care */}
          <StaggerItem className="md:col-span-2 space-y-3">
            <h4 className="text-xs tracking-[0.18em] uppercase text-champagne font-sans font-semibold">Care</h4>
            <ul className="space-y-2.5 text-sm text-ivory/75">
              <li><Link to="/track-order" className="hover:text-champagne transition-colors">Track Order</Link></li>
              <li><Link to="/shipping-returns" className="hover:text-champagne transition-colors">Shipping & Returns</Link></li>
              <li><Link to="/faq" className="hover:text-champagne transition-colors">FAQ</Link></li>
              <li><Link to="/about" className="hover:text-champagne transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-champagne transition-colors">Contact Us</Link></li>
            </ul>
          </StaggerItem>

          {/* Legal & Privacy */}
          <StaggerItem className="md:col-span-3 space-y-3">
            <h4 className="text-xs tracking-[0.18em] uppercase text-champagne font-sans font-semibold">Privacy & Legal</h4>
            <ul className="space-y-2.5 text-sm text-ivory/75">
              <li><Link to="/privacy-policy" className="hover:text-champagne transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-champagne transition-colors">Terms & Conditions</Link></li>
            </ul>
            <div className="pt-4 space-y-2 text-xs text-ivory/65">
              <p className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-champagne" /> IFRA-Compliant Fine Fragrance</p>
              <p className="flex items-center gap-2"><Lock className="w-4 h-4 text-champagne" /> Encrypted Checkout · Razorpay &amp; COD</p>
            </div>
          </StaggerItem>
        </StaggerContainer>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ivory/55">
          <p>© {new Date().getFullYear()} VELORA Parfums. All rights reserved.</p>
          <p>Designed &amp; crafted by <span className="text-champagne font-medium">Ritik Jagnit</span> · Hand-poured &amp; dispatched across India.</p>
        </div>
      </div>
    </footer>
  );
}
