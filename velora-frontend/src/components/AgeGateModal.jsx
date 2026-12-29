import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';

export default function AgeGateModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const verified = localStorage.getItem('velora_age_verified');
    if (!verified) {
      setOpen(true);
    }
  }, []);

  const handleConfirm = () => {
    localStorage.setItem('velora_age_verified', 'true');
    setOpen(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[85] bg-charcoal/70 backdrop-blur-md flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="bg-ivory text-charcoal max-w-md w-full rounded-3xl p-8 sm:p-10 shadow-editorial border border-charcoal/10 text-center"
          >
            <div className="w-11 h-11 rounded-full bg-burgundy/10 text-burgundy flex items-center justify-center mx-auto">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <p className="mt-5 text-[11px] tracking-[0.22em] uppercase text-charcoal-muted">VELORA · 18+ Wellness</p>
            <h2 className="font-editorial text-3xl mt-2">Welcome to VELORA</h2>
            <p className="mt-3 text-sm text-charcoal-muted leading-relaxed">
              This platform offers adult sexual wellness essentials. Please confirm that you are 18 years of age or older to continue.
            </p>
            <div className="mt-7 flex flex-col gap-3">
              <button
                onClick={handleConfirm}
                className="w-full py-3.5 rounded-full bg-burgundy text-ivory text-xs tracking-[0.16em] uppercase font-medium hover:bg-burgundy-deep transition-colors"
              >
                I am 18 or older — Enter
              </button>
              <a
                href="https://www.google.com"
                className="text-xs text-charcoal-muted hover:text-charcoal py-1.5"
              >
                Exit site
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
