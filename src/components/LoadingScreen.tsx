import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FLAVOURS } from '../data/flavours';
import { getLoaderFlavourIndex } from '../lib/navigation';
import { CanSprite } from './CanSprite';

interface LoadingScreenProps {
  visible: boolean;
  onComplete: () => void;
}

export function LoadingScreen({ visible, onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!visible) return;

    let rafId = 0;
    let done = false;
    const start = performance.now();
    const MIN_DURATION_MS = 1450;

    // Preload all 4 WebP sprite sheets in parallel while choreography runs
    let imagesLoaded = 0;
    const totalImages = FLAVOURS.length * 2;
    FLAVOURS.flatMap((fl) => [fl.sheetUrl, fl.canUrl]).forEach((src) => {
      const img = new Image();
      img.onload = () => {
        imagesLoaded += 1;
      };
      img.onerror = () => {
        imagesLoaded += 1;
      };
      img.src = src;
    });

    const finish = () => {
      if (done) return;
      done = true;
      setProgress(100);
      window.setTimeout(() => {
        onComplete();
      }, 220);
    };

    const tick = (now: number) => {
      if (done) return;
      const elapsed = now - start;
      const timeFrac = Math.min(1, elapsed / MIN_DURATION_MS);
      // Ease-out progression so it feels brisk and confident
      const eased = 1 - Math.pow(1 - timeFrac, 2.2);
      const assetBonus = (imagesLoaded / totalImages) * 12;
      const computed = Math.min(100, Math.round(eased * 88 + assetBonus));
      setProgress(computed);

      if (timeFrac >= 1 && (imagesLoaded >= totalImages || elapsed > 2100)) {
        finish();
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    const failsafe = window.setTimeout(finish, 2350);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(failsafe);
    };
  }, [visible, onComplete]);

  const activeIdx = getLoaderFlavourIndex(progress);
  const currentFlavour = FLAVOURS[activeIdx];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="bevgru-loader"
          data-testid="loading-screen"
          initial={{ y: '0%' }}
          exit={{
            y: '-100%',
            transition: { duration: 0.68, ease: [0.76, 0, 0.24, 1] },
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-between overflow-hidden px-6 py-10 text-white"
          style={{
            backgroundColor: currentFlavour.backdrop,
            transition: 'background-color 360ms ease',
          }}
          aria-live="polite"
          aria-label="Loading BEVGRU"
        >
          {/* Top Brand Header */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-3"
          >
            <img
              src="/assets/bevgru-logo.png"
              alt="BEVGRU"
              className="h-9 w-auto drop-shadow-sm"
            />
          </motion.div>

          {/* Center Animated Can Lineup & Flavour Pulse */}
          <div className="relative flex flex-col items-center">
            <div className="flex items-end justify-center gap-3 sm:gap-5">
              {FLAVOURS.map((fl, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <motion.div
                    key={fl.id}
                    initial={{ opacity: 0, y: 36, scale: 0.88 }}
                    animate={{
                      opacity: isActive ? 1 : 0.48,
                      y: isActive ? -14 : 4,
                      scale: isActive ? 1.1 : 0.92,
                    }}
                    transition={{
                      duration: 0.38,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="flex flex-col items-center"
                  >
                    <CanSprite flavourId={fl.id} heightPx={136} />
                  </motion.div>
                );
              })}
            </div>

            <div className="mt-7 h-9 overflow-hidden text-center">
              <AnimatePresence mode="wait">
                <motion.p
                  key={currentFlavour.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="text-lg font-bold tracking-wide text-white"
                  style={{ textShadow: '0 1px 6px rgba(90,70,40,0.2)' }}
                >
                  {currentFlavour.fullName}
                </motion.p>
              </AnimatePresence>
            </div>
            <p
              className="mt-1 text-xs font-medium tracking-widest text-white/90 uppercase"
              style={{ textShadow: '0 1px 6px rgba(90,70,40,0.18)' }}
            >
              Zero Sugar · Zero Caffeine · 8 B-Vitamins
            </p>
          </div>

          {/* Bottom Progress Bar & Percentage */}
          <div className="w-full max-w-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-white/95">
              <span style={{ textShadow: '0 1px 6px rgba(90,70,40,0.18)' }}>
                Chilling your cans
              </span>
              <span className="tabular-nums" style={{ textShadow: '0 1px 6px rgba(90,70,40,0.18)' }}>
                {progress}%
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/30">
              <motion.div
                className="h-full rounded-full bg-white"
                initial={{ width: '0%' }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.14, ease: 'linear' }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
