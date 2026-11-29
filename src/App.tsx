import { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FLAVOURS } from './data/flavours';
import type { BillableCartItem } from './lib/billingMath';
import { getTabDirection, type AppTab } from './lib/navigation';
import { LoadingScreen } from './components/LoadingScreen';
import { TopTabBar } from './components/TopTabBar';
import { HeroStage } from './components/HeroStage';
import { FlavourCatalog } from './components/FlavourCatalog';
import { DrinkDetailView } from './components/DrinkDetailView';
import { BillingSection } from './components/BillingSection';
import { StorefrontFooter } from './components/StorefrontFooter';
import { ShopDrawer, type MemberProfile } from './components/ShopDrawer';

function shouldShowInitialLoader(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  return params.get('autostart') !== '1' && !reduced;
}

const tabTransitionVariants = {
  enter: (direction: 1 | -1) => ({
    opacity: 0,
    x: direction * 96,
    scale: 0.985,
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
  },
  exit: (direction: 1 | -1) => ({
    opacity: 0,
    x: -direction * 72,
    scale: 0.985,
  }),
};

export default function App() {
  const [showLoader, setShowLoader] = useState<boolean>(shouldShowInitialLoader);
  const [activeTab, setActiveTab] = useState<AppTab>('hero');
  const [tabDirection, setTabDirection] = useState<1 | -1>(1);
  const [transitionPulseKey, setTransitionPulseKey] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [drawerMode, setDrawerMode] = useState<'shop' | 'cart' | 'register' | null>(null);
  const [billingPulse, setBillingPulse] = useState(false);
  const [cart, setCart] = useState<BillableCartItem[]>([]);
  const [member, setMember] = useState<MemberProfile | null>(null);

  const activeFlavour = FLAVOURS[activeIndex];
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const memberFirstName = member ? member.name.split(/\s+/)[0] : null;

  const handleLoaderComplete = useCallback(() => {
    setShowLoader(false);
  }, []);

  const switchTab = useCallback(
    (nextTab: AppTab) => {
      if (nextTab === activeTab) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const dir = getTabDirection(activeTab, nextTab);
      setTabDirection(dir === -1 ? -1 : 1);
      setTransitionPulseKey((k) => k + 1);
      setActiveTab(nextTab);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [activeTab],
  );

  const handleInspectDrink = useCallback(
    (idx: number) => {
      setActiveIndex(idx);
      switchTab('drink');
    },
    [switchTab],
  );

  const handleAddToCart = (newItem: Omit<BillableCartItem, 'quantity'>, qty = 1) => {
    const safeQty = Math.max(1, qty);
    setCart((prev) => {
      const existing = prev.find((i) => i.id === newItem.id);
      if (existing) {
        return prev.map((i) =>
          i.id === newItem.id ? { ...i, quantity: i.quantity + safeQty } : i,
        );
      }
      return [...prev, { ...newItem, quantity: safeQty }];
    });
  };

  const handleBuyNow = (item: Omit<BillableCartItem, 'quantity'>, qty = 1) => {
    handleAddToCart(item, qty);
    setDrawerMode(null);
    setBillingPulse(true);
    switchTab('cart');
    window.setTimeout(() => setBillingPulse(false), 1400);
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6]" data-active-tab={activeTab}>
      <LoadingScreen visible={showLoader} onComplete={handleLoaderComplete} />

      {/* Directional pastel sweep accent on top-level tab switches */}
      {transitionPulseKey > 0 && (
        <motion.div
          key={`tab-sweep-${transitionPulseKey}`}
          aria-hidden="true"
          initial={{ x: tabDirection === 1 ? '100%' : '-100%', opacity: 0.92 }}
          animate={{ x: tabDirection === 1 ? '-100%' : '100%', opacity: 0 }}
          transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed inset-x-0 top-0 z-50 h-1"
          style={{ backgroundColor: activeFlavour.backdrop }}
        />
      )}

      {activeTab !== 'hero' && (
        <TopTabBar
          activeTab={activeTab}
          activeDrinkName={activeFlavour.fullName}
          activeDrinkShortName={activeFlavour.tabLabel}
          accentColor={activeFlavour.backdrop}
          cartCount={cartCount}
          memberFirstName={memberFirstName}
          onSelectTab={switchTab}
          onOpenRegister={() => setDrawerMode('register')}
        />
      )}

      <main className="overflow-x-clip">
        <AnimatePresence mode="wait" custom={tabDirection} initial={false}>
          <motion.div
            key={activeTab}
            custom={tabDirection}
            variants={tabTransitionVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          >
            {activeTab === 'hero' && (
              <HeroStage
                activeIndex={activeIndex}
                cartCount={cartCount}
                memberFirstName={memberFirstName}
                isModalOpen={drawerMode !== null || showLoader}
                skipIntro={true}
                onActiveChange={setActiveIndex}
                onOpenCatalog={() => switchTab('shop')}
                onOpenShop={() => switchTab('drink')}
                onOpenCart={() => switchTab('cart')}
                onOpenRegister={() => setDrawerMode('register')}
              />
            )}

            {activeTab === 'shop' && (
              <>
                <FlavourCatalog
                  activeFlavourId={activeFlavour.id}
                  cart={cart}
                  onAddToCart={handleAddToCart}
                  onUpdateQty={handleUpdateQty}
                  onBuyNow={handleBuyNow}
                  onInspectDrink={handleInspectDrink}
                />
                <StorefrontFooter onSelectTab={switchTab} />
              </>
            )}

            {activeTab === 'drink' && (
              <>
                <DrinkDetailView
                  flavour={activeFlavour}
                  onSelectFlavourIndex={setActiveIndex}
                  onBackToShop={() => switchTab('shop')}
                  onAddToCart={handleAddToCart}
                  onBuyNow={handleBuyNow}
                />
                <StorefrontFooter onSelectTab={switchTab} />
              </>
            )}

            {activeTab === 'cart' && (
              <>
                <BillingSection
                  activeFlavour={activeFlavour}
                  cart={cart}
                  member={member}
                  highlightPulse={billingPulse}
                  onAddToCart={handleAddToCart}
                  onUpdateQty={handleUpdateQty}
                  onRemoveItem={handleRemoveItem}
                  onClearCart={handleClearCart}
                  onContinueShopping={() => switchTab('shop')}
                />
                <StorefrontFooter onSelectTab={switchTab} />
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <ShopDrawer
        mode={drawerMode}
        activeFlavour={activeFlavour}
        cart={cart}
        member={member}
        onClose={() => setDrawerMode(null)}
        onSwitchMode={(nextMode) => setDrawerMode(nextMode)}
        onAddToCart={handleAddToCart}
        onUpdateQty={handleUpdateQty}
        onClearCart={handleClearCart}
        onProceedToBilling={() => {
          setDrawerMode(null);
          switchTab('cart');
        }}
        onRegister={(profile) => setMember(profile)}
      />
    </div>
  );
}
