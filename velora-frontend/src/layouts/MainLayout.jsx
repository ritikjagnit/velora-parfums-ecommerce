import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CartDrawer from '../components/CartDrawer';
import { ScrollProgressBar } from '../animations/MotionPrimitives';

export default function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-ivory text-charcoal">
      <ScrollProgressBar />
      <Navbar />
      <CartDrawer />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
