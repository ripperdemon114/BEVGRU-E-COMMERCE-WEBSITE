import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FLAVOURS, FLOOR_SHADOWS, type FlavourSpec } from '../data/flavours';
import {
  AUTOPLAY_INTERVAL_MS,
  DESIGN_WIDTH,
  LAYER_PARALLAX_FACTORS,
  TRANSITION_DURATION_MS,
  USER_PAUSE_MS,
  classifySwipe,
  computeCoverage,
  computeIncomingOffsetPx,
  computeIncomingProgress,
  computeOutgoingOffsetPx,
  computeSpriteCrop,
  computeStepNavigation,
  computeTabNavigation,
  computeViewportScale,
  computeWordLayout,
  type LayerName,
  type WordLayout,
} from '../lib/sliderMath';

const LAYER_ORDER: readonly LayerName[] = ['word', 'shadow', 'bottle', 'fruit', 'corner'];

interface HeroStageProps {
  activeIndex: number;
  cartCount: number;
  memberFirstName: string | null;
  isModalOpen: boolean;
  skipIntro?: boolean;
  onActiveChange: (index: number) => void;
  onOpenCatalog: () => void;
  onOpenShop: () => void;
  onOpenCart: () => void;
  onOpenRegister: () => void;
}

function measureWordInkWidths(word: string): { normal: number; tight: number } {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { normal: word.length * 60, tight: word.length * 56 };
  }
  ctx.font = '700 100px "Poppins", system-ui, sans-serif';

  const measureWithSpacing = (em: number) => {
    const ctxAny = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
    const hadLetterSpacing = 'letterSpacing' in ctxAny;
    if (hadLetterSpacing) {
      ctxAny.letterSpacing = `${em}em`;
    }
    const m = ctx.measureText(word);
    const ink =
      typeof m.actualBoundingBoxLeft === 'number' && typeof m.actualBoundingBoxRight === 'number'
        ? m.actualBoundingBoxLeft + m.actualBoundingBoxRight
        : m.width;
    if (hadLetterSpacing) {
      return ink;
    }
    return ink + Math.max(0, word.length - 1) * em * 100;
  };

  return {
    normal: measureWithSpacing(0.005),
    tight: measureWithSpacing(-0.035),
  };
}

function createInitialWordLayouts(viewportW: number, viewportH: number): WordLayout[] {
  const scale = computeViewportScale(viewportW, viewportH);
  return FLAVOURS.map((fl) => {
    const approxNormal = fl.word.length * 56;
    const approxTight = fl.word.length * 52;
    return computeWordLayout(approxNormal, approxTight, viewportW, scale.u, scale.isMobile);
  });
}

export function HeroStage({
  activeIndex,
  cartCount,
  memberFirstName,
  isModalOpen,
  skipIntro = false,
  onActiveChange,
  onOpenCatalog,
  onOpenShop,
  onOpenCart,
  onOpenRegister,
}: HeroStageProps) {
  const [revealPhase, setRevealPhase] = useState<'pre' | 'revealing' | 'done'>(() => {
    if (skipIntro || typeof window === 'undefined') return 'done';
    const params = new URLSearchParams(window.location.search);
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (params.get('autostart') === '1' || reduced) return 'done';
    return 'pre';
  });

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined'
      ? computeViewportScale(window.innerWidth, window.innerHeight).isMobile
      : false,
  );
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [wordLayouts, setWordLayouts] = useState<WordLayout[]>(() =>
    typeof window !== 'undefined'
      ? createInitialWordLayouts(window.innerWidth, window.innerHeight)
      : createInitialWordLayouts(1440, 900),
  );
  const [underlineStyle, setUnderlineStyle] = useState<{
    left: number;
    width: number;
    animate: boolean;
  }>({ left: 0, width: 0, animate: false });

  // DOM refs for zero-React-rerender 60fps transitions
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const layerRefs = useRef<Record<number, Partial<Record<LayerName, HTMLDivElement | null>>>>({});
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const frameWidthRef = useRef<number>(DESIGN_WIDTH);
  const activeIndexRef = useRef<number>(activeIndex);
  const transitioningRef = useRef<boolean>(false);
  const rafRef = useRef<number | null>(null);
  const lastInteractionRef = useRef<number>(0);
  const pointerDownRef = useRef<{ x: number; y: number } | null>(null);
  const isModalOpenRef = useRef<boolean>(isModalOpen);

  useEffect(() => {
    isModalOpenRef.current = isModalOpen;
  }, [isModalOpen]);

  const setLayerRef = useCallback(
    (slideIdx: number, layer: LayerName) => (el: HTMLDivElement | null) => {
      if (!layerRefs.current[slideIdx]) {
        layerRefs.current[slideIdx] = {};
      }
      layerRefs.current[slideIdx][layer] = el;
    },
    [],
  );

  const syncUnderline = useCallback((index: number, animate: boolean) => {
    const tab = tabRefs.current[index];
    if (!tab) return;
    setUnderlineStyle({
      left: tab.offsetLeft,
      width: tab.offsetWidth,
      animate,
    });
  }, []);

  const layoutScene = useCallback(
    (animateUnderline = false) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const scale = computeViewportScale(w, h);
      frameWidthRef.current = scale.frameWidthPx;

      const root = document.documentElement;
      root.style.setProperty('--u', `${scale.u}px`);
      root.style.setProperty('--n', `${scale.n}px`);
      root.style.setProperty('--fy', `${scale.frameOffsetY}px`);

      setIsMobile(scale.isMobile);

      const nextLayouts = FLAVOURS.map((fl) => {
        const measured = measureWordInkWidths(fl.word);
        return computeWordLayout(measured.normal, measured.tight, w, scale.u, scale.isMobile);
      });
      setWordLayouts(nextLayouts);

      requestAnimationFrame(() => {
        syncUnderline(activeIndexRef.current, animateUnderline);
      });
    },
    [syncUnderline],
  );

  const resetSlideStyles = useCallback((visibleIdx: number) => {
    FLAVOURS.forEach((_, idx) => {
      const slideEl = slideRefs.current[idx];
      if (!slideEl) return;
      slideEl.style.clipPath = '';
      if (idx === visibleIdx) {
        slideEl.classList.remove('is-hidden');
        slideEl.style.visibility = 'visible';
        slideEl.style.zIndex = '2';
      } else {
        slideEl.classList.add('is-hidden');
        slideEl.style.visibility = 'hidden';
        slideEl.style.zIndex = '0';
      }
      const layers = layerRefs.current[idx];
      if (layers) {
        for (const name of LAYER_ORDER) {
          const el = layers[name];
          if (el) {
            el.style.transition = '';
            el.style.transform = '';
          }
        }
      }
    });
  }, []);

  const goToSlide = useCallback(
    (targetIndex: number, direction: 1 | -1, isUserTriggered: boolean) => {
      if (isUserTriggered) {
        lastInteractionRef.current = Date.now();
      }
      if (transitioningRef.current) return;
      const currentIdx = activeIndexRef.current;
      if (targetIndex === currentIdx) return;

      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      // Immediately update active tab & underline
      activeIndexRef.current = targetIndex;
      onActiveChange(targetIndex);
      syncUnderline(targetIndex, !reduced);

      if (reduced) {
        resetSlideStyles(targetIndex);
        return;
      }

      const slideA = slideRefs.current[currentIdx];
      const slideB = slideRefs.current[targetIndex];
      const layersA = layerRefs.current[currentIdx];
      const layersB = layerRefs.current[targetIndex];

      if (!slideA || !slideB || !layersA || !layersB) {
        resetSlideStyles(targetIndex);
        return;
      }

      transitioningRef.current = true;
      setIsTransitioning(true);

      // Prepare A on top (z=2), B underneath (z=1), others hidden
      FLAVOURS.forEach((_, idx) => {
        const el = slideRefs.current[idx];
        if (!el) return;
        if (idx === currentIdx) {
          el.classList.remove('is-hidden');
          el.style.visibility = 'visible';
          el.style.zIndex = '2';
          el.style.clipPath = 'inset(0 0% 0 0)';
        } else if (idx === targetIndex) {
          el.classList.remove('is-hidden');
          el.style.visibility = 'visible';
          el.style.zIndex = '1';
          el.style.clipPath = '';
        } else {
          el.classList.add('is-hidden');
          el.style.visibility = 'hidden';
          el.style.zIndex = '0';
          el.style.clipPath = '';
        }
      });

      const frameW = frameWidthRef.current;

      // Clear any opening transitions & position B at incoming start
      for (const name of LAYER_ORDER) {
        const aEl = layersA[name];
        const bEl = layersB[name];
        if (aEl) {
          aEl.style.transition = 'none';
          aEl.style.transform = 'translate3d(0px, 0px, 0px)';
        }
        if (bEl) {
          bEl.style.transition = 'none';
          const startX = computeIncomingOffsetPx(direction, 0, name, frameW);
          bEl.style.transform = `translate3d(${startX}px, 0px, 0px)`;
        }
      }

      const startTime = performance.now();

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const t = elapsed / TRANSITION_DURATION_MS;
        const c = computeCoverage(t);
        const k = computeIncomingProgress(t);
        const currentFrameW = frameWidthRef.current;

        const pct = (c * 100).toFixed(4);
        slideA.style.clipPath =
          direction === 1 ? `inset(0 ${pct}% 0 0)` : `inset(0 0 0 ${pct}%)`;

        const outX = computeOutgoingOffsetPx(direction, c, currentFrameW);
        for (const name of LAYER_ORDER) {
          const aEl = layersA[name];
          if (aEl) {
            aEl.style.transform = `translate3d(${outX}px, 0px, 0px)`;
          }
          const bEl = layersB[name];
          if (bEl) {
            const inX = computeIncomingOffsetPx(direction, k, name, currentFrameW);
            bEl.style.transform = `translate3d(${inX}px, 0px, 0px)`;
          }
        }

        if (t < 1 || k < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
          transitioningRef.current = false;
          setIsTransitioning(false);
          resetSlideStyles(targetIndex);
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [onActiveChange, resetSlideStyles, syncUnderline],
  );

  // Initial mount: layout, wait for fonts, run opening sequence
  useEffect(() => {
    resetSlideStyles(activeIndexRef.current);
    layoutScene(false);

    const handleResize = () => layoutScene(false);
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    const params = new URLSearchParams(window.location.search);
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const shouldSkipIntro = skipIntro || params.get('autostart') === '1' || reduced;

    let cancelled = false;
    let failsafeTimer: number | null = null;
    let doneTimer: number | null = null;

    const finishReveal = () => {
      if (cancelled) return;
      const slide0Layers = layerRefs.current[0];
      if (slide0Layers) {
        for (const name of LAYER_ORDER) {
          const el = slide0Layers[name];
          if (el) {
            el.style.transition = '';
            el.style.transform = '';
          }
        }
      }
      setRevealPhase('done');
    };

    const runOpening = () => {
      if (cancelled) return;
      layoutScene(false);

      if (shouldSkipIntro) {
        finishReveal();
        return;
      }

      const slide0Layers = layerRefs.current[0];
      const frameW = frameWidthRef.current;

      if (slide0Layers) {
        for (const name of LAYER_ORDER) {
          const el = slide0Layers[name];
          if (el) {
            el.style.transition = 'none';
            el.style.transform = `translate3d(${LAYER_PARALLAX_FACTORS[name] * frameW}px, 0px, 0px)`;
          }
        }
      }

      // Force style flush then trigger 900ms layer glide + staggered UI rises
      requestAnimationFrame(() => {
        if (cancelled) return;
        if (slide0Layers) {
          for (const name of LAYER_ORDER) {
            const el = slide0Layers[name];
            if (el) {
              el.style.transition = 'transform 900ms cubic-bezier(0.22, 0.8, 0.3, 1)';
              el.style.transform = 'translate3d(0px, 0px, 0px)';
            }
          }
        }
        setRevealPhase('revealing');
        doneTimer = window.setTimeout(finishReveal, 1750);
      });
    };

    if (!shouldSkipIntro) {
      failsafeTimer = window.setTimeout(finishReveal, 3000);
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(runOpening);
    } else {
      runOpening();
    }

    return () => {
      cancelled = true;
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      if (failsafeTimer !== null) window.clearTimeout(failsafeTimer);
      if (doneTimer !== null) window.clearTimeout(doneTimer);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [layoutScene, resetSlideStyles, skipIntro]);

  // Sync hero slide if parent changes activeIndex externally (e.g. from Catalog or Nutrition panel)
  useEffect(() => {
    if (activeIndex === activeIndexRef.current) return;
    const nav = computeTabNavigation(activeIndexRef.current, activeIndex);
    if (nav) {
      goToSlide(nav.targetIndex, nav.direction, true);
    }
  }, [activeIndex, goToSlide]);

  // Autoplay every 2600ms when visible, in view, and 6s past last user interaction
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      if (window.scrollY > window.innerHeight * 0.5) return;
      if (isModalOpenRef.current) return;
      if (transitioningRef.current) return;
      if (Date.now() - lastInteractionRef.current < USER_PAUSE_MS) return;

      const { targetIndex, direction } = computeStepNavigation(
        activeIndexRef.current,
        1,
        FLAVOURS.length,
      );
      goToSlide(targetIndex, direction, false);
    }, AUTOPLAY_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [goToSlide]);

  // Keyboard navigation (ArrowLeft / ArrowRight when hero is in view and not typing in an input)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isModalOpenRef.current) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const { targetIndex, direction } = computeStepNavigation(
          activeIndexRef.current,
          1,
          FLAVOURS.length,
        );
        goToSlide(targetIndex, direction, true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const { targetIndex, direction } = computeStepNavigation(
          activeIndexRef.current,
          -1,
          FLAVOURS.length,
        );
        goToSlide(targetIndex, direction, true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goToSlide]);

  // Pointer swipe/drag anywhere on stage
  useEffect(() => {
    const onPointerUp = (e: PointerEvent) => {
      const start = pointerDownRef.current;
      pointerDownRef.current = null;
      if (!start || isModalOpenRef.current) return;

      const swipeDir = classifySwipe(e.clientX - start.x, e.clientY - start.y);
      if (swipeDir !== 0) {
        const { targetIndex, direction } = computeStepNavigation(
          activeIndexRef.current,
          swipeDir,
          FLAVOURS.length,
        );
        goToSlide(targetIndex, direction, true);
      }
    };

    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', () => {
      pointerDownRef.current = null;
    });
    return () => {
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [goToSlide]);

  const handleStagePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (isModalOpen) return;
    pointerDownRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleTabClick = (idx: number) => {
    const nav = computeTabNavigation(activeIndexRef.current, idx);
    if (!nav) {
      lastInteractionRef.current = Date.now();
      return;
    }
    goToSlide(nav.targetIndex, nav.direction, true);
  };

  const handleStep = (delta: 1 | -1) => {
    const { targetIndex, direction } = computeStepNavigation(
      activeIndexRef.current,
      delta,
      FLAVOURS.length,
    );
    goToSlide(targetIndex, direction, true);
  };

  const uiRevealClass =
    revealPhase === 'pre'
      ? 'ui-reveal is-pre-reveal'
      : revealPhase === 'revealing'
        ? 'ui-reveal is-revealing'
        : 'ui-reveal';

  const activeFlavour = FLAVOURS[activeIndex];

  return (
    <div
      id="top"
      className={`hero-shell${isMobile ? ' is-mobile' : ''}`}
      data-active-flavour={activeFlavour.id}
      data-active-name={activeFlavour.fullName}
      data-transitioning={isTransitioning ? 'true' : 'false'}
      data-mobile={isMobile ? 'true' : 'false'}
    >
      {/* Full-viewport stage holding all 4 stacked flavour slides */}
      <div
        className="hero-stage"
        data-testid="hero-stage"
        onPointerDown={handleStagePointerDown}
      >
        {FLAVOURS.map((flavour: FlavourSpec, idx: number) => {
          const wordLayout = wordLayouts[idx];
          const canCrop = computeSpriteCrop(flavour.boxes[0], flavour.can.w);
          const sharpPieces = flavour.pieces.filter((p) => p.layer === 'fruit');
          const cornerPieces = flavour.pieces.filter((p) => p.layer === 'corner');

          return (
            <section
              key={flavour.id}
              ref={(el) => {
                slideRefs.current[idx] = el;
              }}
              className="hero-slide"
              style={{ backgroundColor: flavour.backdrop }}
              aria-label={`${flavour.fullName} — ${flavour.tagline}`}
              aria-hidden={idx !== activeIndex}
              data-testid={`slide-${flavour.id}`}
            >
              <div className="hero-frame">
                {/* Layer 1: Giant flavour word */}
                <div ref={setLayerRef(idx, 'word')} className="hero-layer hero-layer-word">
                  <h1
                    className="hero-word"
                    style={{
                      fontSize: `calc(${wordLayout.fontSizeDesignPx} * var(--u))`,
                      letterSpacing: `${wordLayout.letterSpacingEm}em`,
                      top: `calc(${wordLayout.topDesignPx} * var(--u))`,
                    }}
                  >
                    {flavour.word}
                  </h1>
                </div>

                {/* Layer 2: Floor shadows */}
                <div
                  ref={setLayerRef(idx, 'shadow')}
                  className="hero-layer hero-layer-shadow"
                  aria-hidden="true"
                >
                  {FLOOR_SHADOWS.map((sh) => (
                    <div
                      key={sh.id}
                      className="hero-shadow-ellipse"
                      style={{
                        left: `calc(${sh.cx - sh.w / 2} * var(--u))`,
                        top: `calc(${sh.cy - sh.h / 2} * var(--u))`,
                        width: `calc(${sh.w} * var(--u))`,
                        height: `calc(${sh.h} * var(--u))`,
                      }}
                    />
                  ))}
                </div>

                {/* Layer 3: Centered BEVGRU 320ml can (never bobs) */}
                <div ref={setLayerRef(idx, 'bottle')} className="hero-layer hero-layer-bottle">
                  <div
                    className="hero-can"
                    role="img"
                    aria-label={`BEVGRU ${flavour.fullName} 320 ml zero sugar can`}
                    style={{
                      left: `calc(${flavour.can.x} * var(--u))`,
                      top: `calc(${flavour.can.y} * var(--u))`,
                      width: `calc(${canCrop.widthDesignPx} * var(--u))`,
                      height: `calc(${canCrop.heightDesignPx} * var(--u))`,
                      backgroundImage: `url(${flavour.sheetUrl})`,
                      backgroundSize: `calc(${canCrop.bgSizeDesignPx} * var(--u)) calc(${canCrop.bgSizeDesignPx} * var(--u))`,
                      backgroundPosition: `calc(${canCrop.bgPosXDesignPx} * var(--u)) calc(${canCrop.bgPosYDesignPx} * var(--u))`,
                    }}
                  />
                </div>

                {/* Layer 4: Five sharp mid-size floating fruit pieces */}
                <div
                  ref={setLayerRef(idx, 'fruit')}
                  className="hero-layer hero-layer-fruit"
                  aria-hidden="true"
                >
                  {sharpPieces.map((piece) => {
                    const crop = computeSpriteCrop(flavour.boxes[piece.itemIndex], piece.w);
                    return (
                      <div
                        key={piece.id}
                        className={`hero-fruit-outer${piece.mirror ? ' is-mirrored' : ''}`}
                        style={{
                          left: `calc(${piece.x} * var(--u))`,
                          top: `calc(${piece.y} * var(--u))`,
                          width: `calc(${crop.widthDesignPx} * var(--u))`,
                          height: `calc(${crop.heightDesignPx} * var(--u))`,
                        }}
                      >
                        <div
                          className="hero-fruit-inner"
                          style={
                            {
                              backgroundImage: `url(${flavour.sheetUrl})`,
                              backgroundSize: `calc(${crop.bgSizeDesignPx} * var(--u)) calc(${crop.bgSizeDesignPx} * var(--u))`,
                              backgroundPosition: `calc(${crop.bgPosXDesignPx} * var(--u)) calc(${crop.bgPosYDesignPx} * var(--u))`,
                              '--rot': `${piece.rot}deg`,
                              '--dur': `${piece.durationSec}s`,
                              '--delay': `${piece.delaySec}s`,
                            } as React.CSSProperties
                          }
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Layer 5: Two large blurred foreground corner fruit pieces */}
                <div
                  ref={setLayerRef(idx, 'corner')}
                  className="hero-layer hero-layer-corner"
                  aria-hidden="true"
                >
                  {cornerPieces.map((piece) => {
                    const crop = computeSpriteCrop(flavour.boxes[piece.itemIndex], piece.w);
                    return (
                      <div
                        key={piece.id}
                        className={`hero-fruit-outer${piece.mirror ? ' is-mirrored' : ''}`}
                        style={{
                          left: `calc(${piece.x} * var(--u))`,
                          top: `calc(${piece.y} * var(--u))`,
                          width: `calc(${crop.widthDesignPx} * var(--u))`,
                          height: `calc(${crop.heightDesignPx} * var(--u))`,
                        }}
                      >
                        <div
                          className="hero-fruit-inner"
                          style={
                            {
                              backgroundImage: `url(${flavour.sheetUrl})`,
                              backgroundSize: `calc(${crop.bgSizeDesignPx} * var(--u)) calc(${crop.bgSizeDesignPx} * var(--u))`,
                              backgroundPosition: `calc(${crop.bgPosXDesignPx} * var(--u)) calc(${crop.bgPosYDesignPx} * var(--u))`,
                              '--rot': `${piece.rot}deg`,
                              '--dur': `${piece.durationSec}s`,
                              '--delay': `${piece.delaySec}s`,
                            } as React.CSSProperties
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Fixed UI Layer (uses --n units, pinned to viewport edges) */}
      <div className="hero-ui">
        <header className="hero-header">
          <a
            href="#"
            className={`hero-logo ${uiRevealClass}`}
            style={{ '--reveal-delay': '250ms' } as React.CSSProperties}
            aria-label="BEVGRU Home"
            onClick={(e) => {
              e.preventDefault();
              handleTabClick(0);
            }}
          >
            <img
              src="/assets/bevgru-logo.png"
              alt="BEVGRU"
              className="hero-logo-img"
              draggable={false}
            />
          </a>

          <nav
            className={`hero-tabs ${uiRevealClass}`}
            style={{ '--reveal-delay': '330ms' } as React.CSSProperties}
            aria-label="BEVGRU Flavours"
          >
            {FLAVOURS.map((flavour, idx) => (
              <button
                key={flavour.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                className="hero-tab"
                aria-current={idx === activeIndex ? 'true' : undefined}
                onClick={() => handleTabClick(idx)}
              >
                {flavour.tabLabel}
              </button>
            ))}
            <span
              className={`hero-tab-underline${underlineStyle.animate ? '' : ' no-transition'}`}
              style={{
                width: `${underlineStyle.width}px`,
                transform: `translateX(${underlineStyle.left}px)`,
              }}
              aria-hidden="true"
            />
          </nav>

          <div
            className={`hero-account ${uiRevealClass}`}
            style={{ '--reveal-delay': '410ms' } as React.CSSProperties}
          >
            <button
              type="button"
              className="hero-account-btn"
              onClick={() => {
                lastInteractionRef.current = Date.now();
                onOpenCatalog();
              }}
            >
              Shop
            </button>
            <span className="hero-account-sep hero-ui-text-shadow" aria-hidden="true">
              |
            </span>
            <button
              type="button"
              className="hero-account-btn"
              onClick={() => {
                lastInteractionRef.current = Date.now();
                onOpenCart();
              }}
            >
              {cartCount > 0 ? `Cart (${cartCount})` : 'Cart'}
            </button>
            <span className="hero-account-sep hero-ui-text-shadow" aria-hidden="true">
              |
            </span>
            <button
              type="button"
              className="hero-account-btn"
              onClick={() => {
                lastInteractionRef.current = Date.now();
                onOpenRegister();
              }}
            >
              {memberFirstName ? memberFirstName : 'Register'}
            </button>
          </div>
        </header>

        {/* Previous flavour arrow */}
        <button
          type="button"
          className={`hero-arrow hero-arrow-prev ${uiRevealClass}`}
          style={{ '--reveal-delay': '490ms' } as React.CSSProperties}
          aria-label="Previous flavour"
          onClick={() => handleStep(-1)}
        >
          <svg
            className="hero-arrow-icon"
            viewBox="0 0 28 28"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M24 14H4 M12 6l-8 8 8 8" />
          </svg>
        </button>

        {/* Bottom-center SHOP NOW link */}
        <a
          href={activeFlavour.productUrl}
          className={`hero-shop-now ${uiRevealClass}`}
          style={{ '--reveal-delay': '570ms' } as React.CSSProperties}
          onClick={(e) => {
            e.preventDefault();
            lastInteractionRef.current = Date.now();
            onOpenShop();
          }}
        >
          SHOP NOW
        </a>

        {/* Next flavour arrow */}
        <button
          type="button"
          className={`hero-arrow hero-arrow-next ${uiRevealClass}`}
          style={{ '--reveal-delay': '650ms' } as React.CSSProperties}
          aria-label="Next flavour"
          onClick={() => handleStep(1)}
        >
          <svg
            className="hero-arrow-icon"
            viewBox="0 0 28 28"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 14h20 M16 6l8 8-8 8" />
          </svg>
        </button>
      </div>
    </div>
  );
}
