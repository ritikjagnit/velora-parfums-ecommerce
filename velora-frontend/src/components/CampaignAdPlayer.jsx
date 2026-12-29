import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play, RotateCcw, ArrowRight } from 'lucide-react';

const AD_SCENES = [
  {
    id: 1,
    tag: 'Scene 01 · 30% Extrait de Parfum',
    headline: 'A scent that lingers.',
    sub: 'Smoky Cambodian oud, Kashmiri saffron, and warm amber crafted for 12+ hour presence.',
    image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1400&q=85',
    ctaLink: '/categories/extrait-de-parfum',
    ctaLabel: 'Shop Extraits',
  },
  {
    id: 2,
    tag: 'Scene 02 · Floral & Rose',
    headline: 'Midnight in Damascus.',
    sub: 'Velvety Damask rose wrapped in cashmere wood and dark plum.',
    image: 'https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=1400&q=85',
    ctaLink: '/categories/floral-rose',
    ctaLabel: 'Explore Florals',
  },
  {
    id: 3,
    tag: 'Scene 03 · Artisanal Attars',
    headline: 'Pure botanical oils.',
    sub: '100% alcohol-free attars aged in small batches for effortless layering.',
    image: 'https://images.unsplash.com/photo-1615634260167-c8cdede054de?auto=format&fit=crop&w=1400&q=85',
    ctaLink: '/categories/artisanal-attars',
    ctaLabel: 'Shop Attars',
  },
  {
    id: 4,
    tag: 'Scene 04 · Discovery Sets',
    headline: 'Find your signature.',
    sub: 'Six 5ml glass atomizers in a keepsake linen box with a ₹500 bottle voucher.',
    image: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=1400&q=85',
    ctaLink: '/categories/discovery-sets',
    ctaLabel: 'View Discovery Set',
  },
];

export default function CampaignAdPlayer() {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [videoAvailable, setVideoAvailable] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % AD_SCENES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [playing]);

  const scene = AD_SCENES[sceneIdx];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
      <div className="relative rounded-[2.4rem] overflow-hidden bg-burgundy-deep text-ivory aspect-[16/10] sm:aspect-[21/9] shadow-editorial border border-charcoal/10">
        {videoAvailable && (
          <video
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover z-10"
            onError={() => setVideoAvailable(false)}
          >
            <source src="/videos/velora-campaign.mp4" type="video/mp4" />
          </video>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={scene.id}
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: playing ? 1.01 : 1.04 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <img src={scene.image} alt={scene.headline} className="w-full h-full object-cover" />
          </motion.div>
        </AnimatePresence>

        <div className="absolute inset-0 bg-gradient-to-r from-burgundy-deep/90 via-burgundy-deep/55 to-burgundy-deep/20 z-10 pointer-events-none" />

        <div className="relative z-20 h-full p-6 sm:p-12 lg:p-14 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-ivory/10 backdrop-blur-sm border border-ivory/20 text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-champagne font-semibold">
              <span className={`w-1.5 h-1.5 rounded-full bg-champagne ${playing ? 'animate-pulse' : ''}`} />
              VELORA Atelier · {scene.tag}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="p-2.5 rounded-full bg-ivory/15 backdrop-blur-sm border border-ivory/20 hover:bg-ivory/25 transition-colors"
                aria-label={playing ? 'Pause reel' : 'Play reel'}
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSceneIdx(0);
                  setPlaying(true);
                }}
                className="p-2.5 rounded-full bg-ivory/15 backdrop-blur-sm border border-ivory/20 hover:bg-ivory/25 transition-colors"
                aria-label="Restart reel"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="max-w-xl space-y-3 sm:space-y-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={scene.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.45 }}
                className="space-y-2.5"
              >
                <h2 className="font-editorial text-3xl sm:text-5xl lg:text-6xl leading-tight">
                  {scene.headline}
                </h2>
                <p className="text-xs sm:text-sm text-ivory/85 max-w-md leading-relaxed">
                  {scene.sub}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
              <Link
                to={scene.ctaLink}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-champagne text-charcoal text-xs tracking-[0.15em] uppercase font-semibold hover:bg-ivory transition-colors"
              >
                {scene.ctaLabel} <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <div className="flex items-center gap-2">
                {AD_SCENES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSceneIdx(idx)}
                    aria-label={`Scene ${idx + 1}`}
                    className="w-8 sm:w-12 h-1 rounded-full bg-ivory/25 overflow-hidden"
                  >
                    <div
                      className={`h-full bg-champagne transition-all duration-300 ${
                        idx === sceneIdx ? 'w-full' : idx < sceneIdx ? 'w-full opacity-60' : 'w-0'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
