import { Link } from 'react-router-dom';
import { PageTransition, ParallaxImage } from '../animations/MotionPrimitives';

export default function AboutPage() {
  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 space-y-20">
        <div className="max-w-3xl space-y-5">
          <span className="text-xs tracking-[0.22em] uppercase text-burgundy font-semibold">About VELORA Parfums</span>
          <h1 className="font-editorial text-5xl sm:text-6xl leading-tight">
            Small-batch perfumery &amp; pure artisanal attars.
          </h1>
          <p className="text-lg text-charcoal-muted leading-relaxed">
            VELORA Parfums was created to bring high-concentration 30% Extrait de Parfum and traditional Indian attars into a modern, minimalist atelier—crafted for lasting presence in warm climates.
          </p>
        </div>

        <div className="aspect-[16/8] rounded-[2.2rem] overflow-hidden">
          <ParallaxImage
            src="https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=1600&q=85"
            alt="VELORA Parfums Atelier"
            className="w-full h-full"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-7 rounded-3xl bg-white border border-charcoal/10">
            <h2 className="font-editorial text-3xl text-burgundy">30% Concentration</h2>
            <p className="text-sm text-charcoal-muted mt-3 leading-relaxed">
              We macerate high-oil Extrait de Parfum and pure sandalwood-based attars for 12+ hour longevity.
            </p>
          </div>
          <div className="p-7 rounded-3xl bg-white border border-charcoal/10">
            <h2 className="font-editorial text-3xl text-burgundy">Try Before Unsealing</h2>
            <p className="text-sm text-charcoal-muted mt-3 leading-relaxed">
              Every full-size bottle ships with a complimentary 2ml sample vial so you can test the dry-down first.
            </p>
          </div>
          <div className="p-7 rounded-3xl bg-white border border-charcoal/10">
            <h2 className="font-editorial text-3xl text-burgundy">Gift-Ready Craft</h2>
            <p className="text-sm text-charcoal-muted mt-3 leading-relaxed">
              Heavy-glass flacons, magnetic caps, and linen keepsake boxes designed for effortless gifting.
            </p>
          </div>
        </div>

        <div className="text-center">
          <Link
            to="/shop"
            className="inline-block px-8 py-4 rounded-full bg-burgundy text-ivory text-xs tracking-[0.16em] uppercase font-semibold hover:bg-burgundy-deep transition-colors"
          >
            Explore the Collection
          </Link>
        </div>
      </div>
    </PageTransition>
  );
}
