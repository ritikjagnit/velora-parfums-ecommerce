import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ShieldCheck,
  Package,
  Sparkles,
  Gift,
  ChevronDown,
  Lock,
  Check,
} from 'lucide-react';
import { productApi, customerApi } from '../services/api';
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from '../data/catalogData';
import ProductCard from '../components/ProductCard';
import CampaignAdPlayer from '../components/CampaignAdPlayer';
import ScentQuizModal from '../components/ScentQuizModal';
import { useCart } from '../context/CartContext';
import { formatINR, getPrimaryImage } from '../utils/format';
import {
  MagneticButton,
  MaskReveal,
  ParallaxImage,
  RevealText,
  StaggerContainer,
  StaggerItem,
} from '../animations/MotionPrimitives';
import { useToast } from '../context/ToastContext';

gsap.registerPlugin(ScrollTrigger);

const WHY_VELORA = [
  {
    icon: Sparkles,
    title: '30% Extrait Concentration',
    desc: 'High-oil parfum extraits and pure alcohol-free attars crafted for 12+ hour longevity on skin and fabric.',
  },
  {
    icon: Package,
    title: 'Complimentary 2ml Sample',
    desc: 'Every full-bottle order arrives with a matching 2ml glass tester vial so you can try the scent before unsealing.',
  },
  {
    icon: Gift,
    title: 'Keepsake Gift Packaging',
    desc: 'Heavy-glass flacons, magnetic linen boxes, and optional handwritten gift notes ready for any occasion.',
  },
  {
    icon: Lock,
    title: 'IFRA-Compliant Botanicals',
    desc: 'Small-batch blended with aged sandalwood, Damask rose, and fine perfumery oils.',
  },
];

const BENEFITS = [
  { label: '12+ Hour Sillage', detail: 'Extrait de Parfum & Attar oils designed to evolve gracefully from morning to midnight.' },
  { label: 'Alcohol-Free Attars', detail: 'Pure sandalwood-base attar oils gentle on skin and ideal for scent layering.' },
  { label: 'Try-Before-Unsealing', detail: 'Test the complimentary 2ml sample vial first before opening your full bottle.' },
  { label: 'Small-Batch Maceration', detail: 'Rested and filtered in small batches for smooth, rounded projection.' },
];

const FAQS_PREVIEW = [
  {
    q: 'How long do VELORA Extrait de Parfums and Attars last?',
    a: 'Our Extrait de Parfum editions carry a 28–30% fragrance oil concentration and typically last 10–12+ hours. Our alcohol-free Pure Attar oils last 12–16 hours close to the skin.',
  },
  {
    q: 'Can I try a scent before committing to a full bottle?',
    a: 'Yes. Every full-bottle order includes a complimentary 2ml sample vial, or you can start with the 6 × 5ml Atelier Discovery Set which includes a ₹500 voucher toward a full bottle.',
  },
  {
    q: 'Are your bottles and gift boxes ready for gifting?',
    a: 'All VELORA fragrances ship in heavy-glass flacons housed inside signature linen-textured keepsake boxes, with complimentary gift wrapping available at checkout.',
  },
];

export default function HomePage() {
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [featured, setFeatured] = useState(FALLBACK_PRODUCTS.filter((p) => p.isFeatured));
  const [activeMoodSlug, setActiveMoodSlug] = useState('extrait-de-parfum');
  const [quizOpen, setQuizOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const { showToast } = useToast();
  const { addToCart } = useCart();

  const heroRef = useRef(null);
  const horizontalRef = useRef(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 70, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 70, damping: 20 });
  const moveImgX = useTransform(smoothX, [-0.5, 0.5], [-18, 18]);
  const moveImgY = useTransform(smoothY, [-0.5, 0.5], [-14, 14]);
  const moveBgX = useTransform(smoothX, [-0.5, 0.5], [14, -14]);

  const handleHeroMouseMove = (e) => {
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  useEffect(() => {
    Promise.all([productApi.getCategories(), productApi.getFeatured()])
      .then(([catRes, featRes]) => {
        if (catRes.data?.length) setCategories(catRes.data);
        if (featRes.data?.length) setFeatured(featRes.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      if (horizontalRef.current) {
        gsap.to('.gsap-marquee-track', {
          xPercent: -25,
          ease: 'none',
          scrollTrigger: {
            trigger: horizontalRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        });
      }
    });
    return () => ctx.revert();
  }, []);

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    try {
      const res = await customerApi.subscribeNewsletter(newsletterEmail.trim());
      showToast(res.data?.message || 'Subscribed to VELORA Atelier Dispatches.');
      setNewsletterEmail('');
    } catch {
      showToast('Please enter a valid email address.', 'error');
    }
  };

  return (
    <div className="overflow-hidden">
      {/* 3. FULL-SCREEN CINEMATIC HERO WITH FRAGRANCE LINEUP */}
      <section
        ref={heroRef}
        onMouseMove={handleHeroMouseMove}
        className="relative min-h-[92vh] bg-[#14090D] text-ivory flex flex-col justify-between overflow-hidden"
      >
        <div className="absolute inset-0 pointer-events-none">
          <img
            src="https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1600&q=85"
            alt=""
            className="w-full h-full object-cover opacity-25 grayscale contrast-125 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#14090D]/80 via-burgundy-deep/70 to-[#14090D]" />
        </div>

        <motion.div
          style={{ x: moveBgX }}
          animate={{ scale: [1, 1.08, 1], opacity: [0.22, 0.34, 0.22] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-32 -right-32 w-[520px] h-[520px] rounded-full bg-rose-muted/20 blur-3xl pointer-events-none"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 lg:pt-24 pb-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
          <div className="lg:col-span-7 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-champagne/30 bg-ivory/5 text-champagne text-[11px] tracking-[0.2em] uppercase"
            >
              <ShieldCheck className="w-3.5 h-3.5" /> VELORA Parfums · Small-Batch Extrait &amp; Attars
            </motion.div>

            <h1 className="font-editorial text-5xl sm:text-6xl lg:text-7xl xl:text-[82px] leading-[0.98] font-light">
              <RevealText delay={0.1}>Scent,</RevealText>
              <RevealText delay={0.22}>
                <span className="italic text-champagne">Unforgettable</span> Presence.
              </RevealText>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.35 }}
              className="text-base sm:text-lg text-ivory/80 max-w-xl leading-relaxed"
            >
              30% concentration Extrait de Parfum, aged Cambodian oud, velvety Damask rose, and alcohol-free artisanal attars—bottled for 12+ hour longevity.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.48 }}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              <Link to="/shop">
                <MagneticButton className="px-8 py-4 rounded-full bg-champagne text-charcoal text-xs tracking-[0.18em] uppercase font-semibold hover:bg-ivory transition-colors flex items-center gap-2.5 shadow-editorial">
                  Explore Fragrances <ArrowRight className="w-4 h-4" />
                </MagneticButton>
              </Link>
              <Link
                to="/categories/discovery-sets"
                className="px-7 py-4 rounded-full border border-ivory/30 text-ivory text-xs tracking-[0.18em] uppercase hover:bg-ivory/10 transition-colors"
              >
                Discovery Set
              </Link>
              <button
                type="button"
                onClick={() => setQuizOpen(true)}
                className="px-6 py-4 rounded-full border border-champagne/40 text-champagne text-xs tracking-[0.18em] uppercase hover:bg-champagne/10 transition-colors"
              >
                Take Scent Quiz
              </button>
            </motion.div>
          </div>

          <div className="lg:col-span-5 relative flex justify-center">
            <motion.div
              style={{ x: moveImgX, y: moveImgY }}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-sm"
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="aspect-[4/5] rounded-[2.2rem] overflow-hidden border border-ivory/15 shadow-editorial"
              >
                <img
                  src="https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1000&q=85"
                  alt="VELORA Noir Oud Extrait"
                  className="w-full h-full object-cover"
                />
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Bottom Horizontal Fragrance Lineup */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 w-full">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] tracking-[0.2em] uppercase text-champagne font-semibold">
              The Complete Fragrance Lineup
            </span>
            <Link to="/shop" className="text-[11px] tracking-[0.16em] uppercase text-ivory/70 hover:text-champagne">
              Shop All Editions →
            </Link>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 sm:gap-4">
            {[
              { name: 'Noir Oud', tag: 'Extrait 30%', img: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=600&q=80', slug: 'velora-noir-oud-extrait' },
              { name: 'Velvet Santal', tag: 'Sandalwood', img: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=600&q=80', slug: 'velora-velvet-santal' },
              { name: 'Amber Reserve', tag: 'Oud & Amber', img: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=600&q=80', slug: 'velora-amber-reserve' },
              { name: 'Rose de Nuit', tag: 'Damask Rose', img: 'https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=600&q=80', slug: 'velora-rose-de-nuit' },
              { name: 'Saffron Attar', tag: 'Pure Oil', img: 'https://images.unsplash.com/photo-1615634260167-c8cdede054de?auto=format&fit=crop&w=600&q=80', slug: 'velora-royal-saffron-attar' },
              { name: 'Atelier 6×5ml', tag: 'Discovery Set', img: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=600&q=80', slug: 'velora-atelier-discovery-set' },
            ].map((bottle, i) => (
              <motion.div
                key={bottle.slug}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.35 + i * 0.07 }}
              >
                <Link
                  to={`/product/${bottle.slug}`}
                  className="group block rounded-2xl overflow-hidden bg-ivory/5 border border-ivory/15 hover:border-champagne transition-all hover:-translate-y-1.5"
                >
                  <div className="aspect-[3/4] overflow-hidden">
                    <img
                      src={bottle.img}
                      alt={bottle.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-2.5 text-center bg-[#14090D]/90">
                    <p className="font-editorial text-sm sm:text-base text-ivory truncate">{bottle.name}</p>
                    <p className="text-[10px] tracking-[0.14em] uppercase text-champagne">{bottle.tag}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial GSAP Scroll Strip */}
      <div ref={horizontalRef} className="bg-ivory-soft border-y border-charcoal/10 py-4 overflow-hidden">
        <div className="gsap-marquee-track flex whitespace-nowrap gap-10 text-xs tracking-[0.24em] uppercase text-charcoal-muted font-medium">
          {Array.from({ length: 8 }).map((_, idx) => (
            <span key={idx} className="flex items-center gap-10">
              <span>30% Extrait de Parfum</span>
              <span className="text-burgundy">•</span>
              <span>Alcohol-Free Pure Attars</span>
              <span className="text-burgundy">•</span>
              <span>Complimentary 2ml Sample</span>
              <span className="text-burgundy">•</span>
              <span>IFRA-Compliant Oils</span>
              <span className="text-burgundy">•</span>
            </span>
          ))}
        </div>
      </div>

      {/* 4. FEATURED CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="text-xs tracking-[0.22em] uppercase text-burgundy font-semibold">Olfactory Families</span>
            <h2 className="font-editorial text-4xl sm:text-5xl mt-2">Curated by Scent Note</h2>
          </div>
          <Link to="/categories" className="text-xs tracking-[0.16em] uppercase text-charcoal hover:text-burgundy flex items-center gap-2">
            View All Categories <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.slice(0, 6).map((cat) => (
            <StaggerItem key={cat.slug}>
              <Link
                to={`/categories/${cat.slug}`}
                className="group relative block aspect-[4/3] rounded-3xl overflow-hidden bg-ivory-soft"
              >
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/20 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 text-ivory">
                  <h3 className="font-editorial text-3xl">{cat.name}</h3>
                  <p className="text-xs text-ivory/80 mt-1 line-clamp-1">{cat.description}</p>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      {/* 4B. SCENT & NOTE BAR */}
      <section className="bg-burgundy-deep text-ivory py-14 border-y border-ivory/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div>
              <span className="text-[11px] tracking-[0.22em] uppercase text-champagne font-semibold">
                Scent &amp; Note Bar
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl mt-1">
                Explore by Signature Accord
              </h2>
            </div>
            <Link
              to="/shop"
              className="text-xs tracking-[0.16em] uppercase text-champagne hover:underline underline-offset-4 shrink-0"
            >
              View All 9 Fragrances →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'Cambodian Oud', sub: 'Smoky & resinous', slug: 'velora-noir-oud-extrait' },
              { label: 'Mysore Santal', sub: 'Creamy sandalwood', slug: 'velora-velvet-santal' },
              { label: 'Spiced Amber', sub: 'Tonka & labdanum', slug: 'velora-amber-reserve' },
              { label: 'Damask Rose', sub: 'Velvety night floral', slug: 'velora-rose-de-nuit' },
              { label: 'Saffron Attar', sub: 'Alcohol-free pure oil', slug: 'velora-royal-saffron-attar' },
              { label: '6-Vial Discovery', sub: 'Try all 6 signatures', slug: 'velora-atelier-discovery-set' },
            ].map((item) => (
              <Link
                key={item.slug}
                to={`/product/${item.slug}`}
                className="group p-4 rounded-2xl bg-ivory/5 border border-ivory/15 hover:bg-champagne hover:text-charcoal transition-all duration-300"
              >
                <p className="font-editorial text-xl group-hover:text-charcoal">{item.label}</p>
                <p className="text-[11px] text-ivory/70 group-hover:text-charcoal-muted mt-1">{item.sub}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. BEST-SELLING FRAGRANCES */}
      <section className="bg-ivory-soft py-20 lg:py-28 border-y border-charcoal/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="text-xs tracking-[0.22em] uppercase text-burgundy font-semibold">Signature Edits</span>
              <h2 className="font-editorial text-4xl sm:text-5xl mt-2">Most Loved Fragrances</h2>
            </div>
            <Link to="/shop" className="text-xs tracking-[0.16em] uppercase text-charcoal hover:text-burgundy flex items-center gap-2">
              Shop All Fragrances <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="space-y-3">
                  <div className="aspect-[4/5] rounded-3xl skeleton-shimmer" />
                  <div className="h-4 w-2/3 rounded skeleton-shimmer" />
                  <div className="h-4 w-1/3 rounded skeleton-shimmer" />
                </div>
              ))}
            </div>
          ) : (
            <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {featured.slice(0, 8).map((product) => (
                <StaggerItem key={product.id}>
                  <ProductCard product={product} />
                </StaggerItem>
              ))}
            </StaggerContainer>
          )}
        </div>
      </section>

      {/* 5B. CAMPAIGN FILM REEL */}
      <CampaignAdPlayer />

      {/* 6. BRAND STORY SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6">
            <MaskReveal className="rounded-[2.2rem] overflow-hidden aspect-[4/5]">
              <ParallaxImage
                src="https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=1000&q=85"
                alt="VELORA Parfums Atelier"
                className="w-full h-full"
              />
            </MaskReveal>
          </div>
          <div className="lg:col-span-6 space-y-6 lg:pl-8">
            <span className="text-xs tracking-[0.22em] uppercase text-burgundy font-semibold">The VELORA Atelier</span>
            <h2 className="font-editorial text-4xl sm:text-5xl leading-tight">
              Fine perfumery crafted for Indian weather and lasting presence.
            </h2>
            <p className="text-charcoal-muted leading-relaxed">
              Most designer fragrances fade within hours in warm climates. VELORA macerates high-concentration 30% Extrait de Parfum and pure sandalwood-based attars in small batches so your scent stays close from morning to midnight.
            </p>
            <p className="text-charcoal-muted leading-relaxed">
              Every bottle is paired with a complimentary 2ml tester vial so you can wear it on skin before unsealing your full flacon.
            </p>
            <div className="pt-2">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase font-semibold text-burgundy hover:underline underline-offset-4"
              >
                Read Our Story <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. WHY CHOOSE VELORA */}
      <section className="bg-burgundy-deep text-ivory py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-14">
            <span className="text-xs tracking-[0.22em] uppercase text-champagne">Why VELORA</span>
            <h2 className="font-editorial text-4xl sm:text-5xl mt-2">
              Built on concentration, craft, and longevity.
            </h2>
          </div>
          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_VELORA.map((item) => {
              const Icon = item.icon;
              return (
                <StaggerItem key={item.title}>
                  <div className="p-7 rounded-3xl bg-ivory/5 border border-ivory/10 h-full hover:bg-ivory/10 transition-colors">
                    <div className="w-11 h-11 rounded-2xl bg-champagne/15 text-champagne flex items-center justify-center mb-5">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-editorial text-2xl">{item.title}</h3>
                    <p className="mt-2.5 text-sm text-ivory/75 leading-relaxed">{item.desc}</p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      {/* 8. INTERACTIVE SCENT FINDER, COMPARISON & BENEFITS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 space-y-16">
        {(() => {
          const activeProduct =
            FALLBACK_PRODUCTS.find((p) => p.categorySlug === activeMoodSlug) || FALLBACK_PRODUCTS[0];
          return (
            <div className="bg-white rounded-[2.4rem] p-7 sm:p-12 border border-charcoal/10 shadow-editorial grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 space-y-6">
                <span className="text-xs tracking-[0.22em] uppercase text-burgundy font-semibold">
                  Fragrance Finder
                </span>
                <h2 className="font-editorial text-4xl sm:text-5xl leading-tight">
                  Choose Your Signature Scent
                </h2>
                <div className="flex flex-wrap gap-2">
                  {[
                    { slug: 'extrait-de-parfum', label: '30% Extrait Oud' },
                    { slug: 'oud-amber', label: 'Warm Amber' },
                    { slug: 'floral-rose', label: 'Velvet Rose' },
                    { slug: 'citrus-fresh', label: 'Crisp Citrus' },
                    { slug: 'artisanal-attars', label: 'Pure Attar Oil' },
                  ].map((tab) => (
                    <button
                      key={tab.slug}
                      onClick={() => setActiveMoodSlug(tab.slug)}
                      className={`px-4 py-2 rounded-full text-xs tracking-wider uppercase transition-all ${
                        activeMoodSlug === tab.slug
                          ? 'bg-burgundy text-ivory shadow-sm'
                          : 'bg-ivory-soft text-charcoal-muted hover:text-charcoal'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <div className="space-y-2 pt-2">
                  <h3 className="font-editorial text-3xl text-charcoal">{activeProduct.name}</h3>
                  <p className="text-sm text-charcoal-muted leading-relaxed">{activeProduct.description}</p>
                </div>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    onClick={() => addToCart(activeProduct, activeProduct.packSize, 1)}
                    className="px-7 py-3.5 rounded-full bg-burgundy text-ivory text-xs tracking-[0.16em] uppercase font-semibold hover:bg-burgundy-deep transition-colors"
                  >
                    Add {activeProduct.packSize} · {formatINR(activeProduct.discountedPrice || activeProduct.price)}
                  </button>
                  <Link
                    to={`/product/${activeProduct.slug}`}
                    className="text-xs tracking-[0.15em] uppercase font-semibold text-burgundy hover:underline underline-offset-4"
                  >
                    View Notes &amp; Specs →
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-6">
                <div className="aspect-[4/3] rounded-3xl overflow-hidden bg-ivory-soft">
                  <img
                    src={getPrimaryImage(activeProduct)}
                    alt={activeProduct.name}
                    className="w-full h-full object-cover transition-all duration-500"
                  />
                </div>
              </div>
            </div>
          );
        })()}

        {/* Side-by-Side Fragrance Comparison */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-charcoal/10 overflow-x-auto">
          <div className="mb-5">
            <span className="text-xs tracking-[0.2em] uppercase text-burgundy font-semibold">Quick Comparison</span>
            <h3 className="font-editorial text-3xl mt-1">Compare Concentration &amp; Longevity</h3>
          </div>
          <table className="w-full text-sm text-left min-w-[600px]">
            <thead className="text-xs uppercase text-charcoal-muted border-b border-charcoal/10">
              <tr>
                <th className="py-3 pr-4">Edition</th>
                <th className="py-3 px-4">Concentration</th>
                <th className="py-3 px-4">Key Notes</th>
                <th className="py-3 px-4">Longevity</th>
                <th className="py-3 pl-4 text-right">Starting At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal/10">
              <tr>
                <td className="py-3.5 pr-4 font-medium">VELORA Noir Oud Extrait</td>
                <td className="py-3.5 px-4 text-charcoal-muted">Extrait (30%)</td>
                <td className="py-3.5 px-4 text-charcoal-muted">Oud, Saffron, Vanilla</td>
                <td className="py-3.5 px-4 text-charcoal-muted">12+ Hours</td>
                <td className="py-3.5 pl-4 text-right font-semibold tabular-nums">₹2,899</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-medium">VELORA Velvet Santal</td>
                <td className="py-3.5 px-4 text-charcoal-muted">Extrait (28%)</td>
                <td className="py-3.5 px-4 text-charcoal-muted">Sandalwood, Cardamom</td>
                <td className="py-3.5 px-4 text-charcoal-muted">10–12 Hours</td>
                <td className="py-3.5 pl-4 text-right font-semibold tabular-nums">₹2,699</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-medium">VELORA Rose de Nuit</td>
                <td className="py-3.5 px-4 text-charcoal-muted">EDP (22%)</td>
                <td className="py-3.5 px-4 text-charcoal-muted">Damask Rose, Cashmere</td>
                <td className="py-3.5 px-4 text-charcoal-muted">8–10 Hours</td>
                <td className="py-3.5 pl-4 text-right font-semibold tabular-nums">₹2,299</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-medium">VELORA Royal Saffron Attar</td>
                <td className="py-3.5 px-4 text-charcoal-muted">Pure Oil (Alcohol-Free)</td>
                <td className="py-3.5 px-4 text-charcoal-muted">Saffron, Rose Otto</td>
                <td className="py-3.5 px-4 text-charcoal-muted">14+ Hours</td>
                <td className="py-3.5 pl-4 text-right font-semibold tabular-nums">₹1,599</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-medium">Atelier Discovery Set</td>
                <td className="py-3.5 px-4 text-charcoal-muted">6 × 5ml Assorted</td>
                <td className="py-3.5 px-4 text-charcoal-muted">All 6 Signature Scents</td>
                <td className="py-3.5 px-4 text-charcoal-muted">+ ₹500 Voucher</td>
                <td className="py-3.5 pl-4 text-right font-semibold tabular-nums">₹1,399</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="text-xs tracking-[0.22em] uppercase text-burgundy font-semibold">Craft &amp; Detail</span>
            <h2 className="font-editorial text-4xl sm:text-5xl">Every detail considered.</h2>
            <p className="text-charcoal-muted leading-relaxed">
              From French-glass atomizers to heavy magnetic caps and aged botanical oils, every element is built for ritual.
            </p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {BENEFITS.map((b) => (
              <div key={b.label} className="p-6 rounded-3xl bg-white border border-charcoal/10 shadow-card">
                <div className="w-7 h-7 rounded-full bg-rose-tint text-burgundy flex items-center justify-center mb-4">
                  <Check className="w-4 h-4" />
                </div>
                <h3 className="font-editorial text-2xl">{b.label}</h3>
                <p className="mt-1.5 text-sm text-charcoal-muted">{b.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. GIFT-READY DELIVERY SECTION */}
      <section className="bg-champagne-soft border-y border-champagne/40 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs tracking-[0.22em] uppercase text-burgundy font-semibold">Gift-Ready Unboxing</span>
            <h2 className="font-editorial text-4xl sm:text-5xl">Try the 2ml vial before unsealing.</h2>
            <p className="text-charcoal-muted max-w-2xl leading-relaxed">
              Ordering a fragrance online should never feel like a gamble. Every full-size bottle ships with a complimentary 2ml tester vial so you can experience the dry-down on skin before opening the sealed box.
            </p>
          </div>
          <div className="lg:col-span-5 flex lg:justify-end">
            <Link
              to="/shipping-returns"
              className="px-7 py-4 rounded-full bg-burgundy text-ivory text-xs tracking-[0.16em] uppercase font-medium hover:bg-burgundy-deep transition-colors"
            >
              Read Shipping &amp; Returns
            </Link>
          </div>
        </div>
      </section>

      {/* 10. GENUINE REVIEWS NOTE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <span className="text-xs tracking-[0.22em] uppercase text-burgundy font-semibold">Verified Community</span>
        <h2 className="font-editorial text-4xl sm:text-5xl mt-2">Honest Impressions Only</h2>
        <p className="mt-3 text-charcoal-muted max-w-xl mx-auto text-sm leading-relaxed">
          We publish only genuine reviews submitted by customers on each fragrance page. Explore any scent to read or share your experience.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase font-semibold text-burgundy hover:underline underline-offset-4"
        >
          Browse Fragrances <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      {/* 11. FAQ PREVIEW */}
      <section className="bg-ivory-soft py-20 border-t border-charcoal/5">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <span className="text-xs tracking-[0.22em] uppercase text-burgundy font-semibold">Questions</span>
            <h2 className="font-editorial text-4xl sm:text-5xl mt-2">Frequently Asked</h2>
          </div>
          <div className="space-y-3">
            {FAQS_PREVIEW.map((faq, idx) => (
              <div key={faq.q} className="bg-white rounded-2xl border border-charcoal/10 overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 font-medium text-sm sm:text-base"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${openFaq === idx ? 'rotate-180 text-burgundy' : ''}`} />
                </button>
                {openFaq === idx && (
                  <div className="px-6 pb-5 text-sm text-charcoal-muted leading-relaxed">{faq.a}</div>
                )}
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link to="/faq" className="text-xs tracking-[0.16em] uppercase text-burgundy font-semibold hover:underline">
              View All FAQs →
            </Link>
          </div>
        </div>
      </section>

      {/* 12. NEWSLETTER SUBSCRIPTION */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-20">
        <div className="bg-white rounded-[2.2rem] p-8 sm:p-14 border border-charcoal/10 shadow-editorial text-center">
          <span className="text-xs tracking-[0.22em] uppercase text-burgundy font-semibold">Stay in the Know</span>
          <h2 className="font-editorial text-4xl sm:text-5xl mt-2">Atelier Dispatches</h2>
          <p className="mt-3 text-sm text-charcoal-muted max-w-md mx-auto">
            Early access to limited small-batch macerations, seasonal attars, and private releases.
          </p>
          <form onSubmit={handleNewsletter} className="mt-7 max-w-md mx-auto flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email"
              className="flex-1 bg-ivory border border-charcoal/15 rounded-full px-5 py-3.5 text-sm focus:outline-none focus:border-burgundy"
            />
            <button
              type="submit"
              className="px-7 py-3.5 rounded-full bg-burgundy text-ivory text-xs tracking-[0.16em] uppercase font-medium hover:bg-burgundy-deep transition-colors"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>
      <ScentQuizModal open={quizOpen} onClose={() => setQuizOpen(false)} />
    </div>
  );
}
