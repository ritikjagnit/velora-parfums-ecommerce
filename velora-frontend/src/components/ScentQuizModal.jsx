import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, X, ArrowRight, RotateCcw, ShoppingBag } from 'lucide-react';
import { FALLBACK_PRODUCTS } from '../data/catalogData';
import { useCart } from '../context/CartContext';
import { formatINR, getPrimaryImage } from '../utils/format';

const QUESTIONS = [
  {
    key: 'occasion',
    title: 'When will you wear it most?',
    options: [
      { value: 'day', label: 'Daily & Office', sub: 'Crisp, uplifting, effortless' },
      { value: 'evening', label: 'Evenings & Dinners', sub: 'Warm, magnetic, memorable' },
      { value: 'ritual', label: 'Layering & All-Day Ritual', sub: 'Skin-hugging & alcohol-free' },
    ],
  },
  {
    key: 'family',
    title: 'Which scent family draws you in?',
    options: [
      { value: 'oud-amber', label: 'Oud, Amber & Woods', sub: 'Smoky, resinous, sandalwood' },
      { value: 'floral-rose', label: 'Velvet Rose & Florals', sub: 'Damask rose, peony, musk' },
      { value: 'citrus-fresh', label: 'Citrus & Fresh', sub: 'Bergamot, neroli, vetiver' },
      { value: 'artisanal-attars', label: 'Pure Saffron & Attars', sub: 'Traditional botanical oils' },
    ],
  },
  {
    key: 'intensity',
    title: 'How bold should the projection be?',
    options: [
      { value: 'extrait', label: 'Statement 12+ Hour Trail', sub: '30% Extrait de Parfum' },
      { value: 'balanced', label: 'Balanced & Versatile', sub: 'Eau de Parfum (20–24%)' },
      { value: 'discovery', label: 'I want to try a few first', sub: 'Discovery tasting flight' },
    ],
  },
];

export default function ScentQuizModal({ open, onClose }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const { addToCart } = useCart();

  const handleSelect = (key, value) => {
    const next = { ...answers, [key]: value };
    setAnswers(next);
    setStep((s) => s + 1);
  };

  const reset = () => {
    setAnswers({});
    setStep(0);
  };

  const getRecommendations = () => {
    if (answers.intensity === 'discovery') {
      return FALLBACK_PRODUCTS.filter((p) => p.categorySlug === 'discovery-sets');
    }
    const byFamily = FALLBACK_PRODUCTS.filter((p) => p.categorySlug === answers.family);
    if (byFamily.length >= 2) return byFamily.slice(0, 2);
    const extra = FALLBACK_PRODUCTS.find((p) => p.slug === 'velora-noir-oud-extrait');
    return [...byFamily, ...(extra ? [extra] : [])].slice(0, 2);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] bg-charcoal/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-ivory text-charcoal w-full max-w-2xl rounded-[2rem] p-7 sm:p-10 shadow-editorial border border-charcoal/10 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-4 border-b border-charcoal/10">
              <span className="inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-burgundy font-semibold">
                <Sparkles className="w-4 h-4" /> VELORA Scent Quiz
              </span>
              <button onClick={onClose} className="p-1.5 rounded-full hover:bg-ivory-soft">
                <X className="w-5 h-5" />
              </button>
            </div>

            {step < QUESTIONS.length ? (
              <div className="pt-7 space-y-6">
                <div className="flex justify-between text-xs text-charcoal-muted">
                  <span>Question {step + 1} of {QUESTIONS.length}</span>
                  {step > 0 && (
                    <button onClick={() => setStep((s) => s - 1)} className="underline">
                      Back
                    </button>
                  )}
                </div>
                <h2 className="font-editorial text-3xl sm:text-4xl">{QUESTIONS[step].title}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {QUESTIONS[step].options.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => handleSelect(QUESTIONS[step].key, opt.value)}
                      className="text-left p-5 rounded-2xl bg-white border border-charcoal/10 hover:border-burgundy hover:shadow-card transition-all group"
                    >
                      <p className="font-editorial text-2xl group-hover:text-burgundy">{opt.label}</p>
                      <p className="text-xs text-charcoal-muted mt-1">{opt.sub}</p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="pt-7 space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs uppercase tracking-widest text-burgundy font-semibold">Your Match</span>
                    <h2 className="font-editorial text-3xl sm:text-4xl mt-1">Recommended For You</h2>
                  </div>
                  <button
                    onClick={reset}
                    className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-charcoal-muted hover:text-burgundy"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Retake
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {getRecommendations().map((prod) => (
                    <div key={prod.id} className="bg-white rounded-2xl p-4 border border-charcoal/10 flex flex-col justify-between">
                      <div>
                        <img
                          src={getPrimaryImage(prod)}
                          alt={prod.name}
                          className="w-full aspect-[4/3] object-cover rounded-xl bg-ivory-soft"
                        />
                        <h3 className="font-editorial text-2xl mt-3">{prod.name}</h3>
                        <p className="text-xs text-charcoal-muted mt-1 line-clamp-2">{prod.shortTagline}</p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-charcoal/10 flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm tabular-nums">
                          {formatINR(prod.discountedPrice || prod.price)}
                        </span>
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/product/${prod.slug}`}
                            onClick={onClose}
                            className="text-xs text-charcoal-muted hover:text-burgundy flex items-center gap-1"
                          >
                            View <ArrowRight className="w-3 h-3" />
                          </Link>
                          <button
                            onClick={() => {
                              addToCart(prod, prod.packSize, 1);
                              onClose();
                            }}
                            className="px-3.5 py-2 rounded-full bg-burgundy text-ivory text-[11px] uppercase tracking-wider flex items-center gap-1.5 hover:bg-burgundy-deep"
                          >
                            <ShoppingBag className="w-3 h-3" /> Add
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
