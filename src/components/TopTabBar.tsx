import { motion } from 'motion/react';
import { User } from 'lucide-react';
import type { AppTab } from '../lib/navigation';

interface TopTabBarProps {
  activeTab: AppTab;
  activeDrinkName: string;
  activeDrinkShortName: string;
  accentColor: string;
  cartCount: number;
  memberFirstName: string | null;
  onSelectTab: (tab: AppTab) => void;
  onOpenRegister: () => void;
}

export function TopTabBar({
  activeTab,
  activeDrinkName,
  activeDrinkShortName,
  accentColor,
  cartCount,
  memberFirstName,
  onSelectTab,
  onOpenRegister,
}: TopTabBarProps) {
  const navItems: { id: AppTab; desktopLabel: string; mobileLabel: string }[] = [
    { id: 'hero', desktopLabel: 'Hero', mobileLabel: 'Hero' },
    { id: 'shop', desktopLabel: 'Shop', mobileLabel: 'Shop' },
    { id: 'drink', desktopLabel: activeDrinkName, mobileLabel: activeDrinkShortName },
    {
      id: 'cart',
      desktopLabel: cartCount > 0 ? `Cart & Billing (${cartCount})` : 'Cart & Billing',
      mobileLabel: cartCount > 0 ? `Cart (${cartCount})` : 'Cart',
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200/90 bg-[#FAF9F6]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3.5 sm:gap-8 sm:px-8">
        {/* Zone 1: Brand Wordmark */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => onSelectTab('hero')}
          aria-label="BEVGRU Hero"
          className="inline-flex shrink-0 items-center whitespace-nowrap"
        >
          <img src="/assets/bevgru-logo.png" alt="BEVGRU" className="h-6 w-auto sm:h-7" />
        </motion.button>

        {/* Zone 2: Animated Page Tabs */}
        <nav
          className="flex min-w-0 items-center gap-0.5 sm:gap-2"
          aria-label="Primary sections"
          role="tablist"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                whileTap={{ scale: 0.96 }}
                onClick={() => onSelectTab(item.id)}
                className={`relative rounded-lg px-2 py-2 text-xs font-semibold whitespace-nowrap transition-colors sm:px-3.5 sm:text-sm ${
                  isActive ? 'text-neutral-950' : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                {isActive && (
                  <>
                    <motion.span
                      layoutId="storefront-tab-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-neutral-200/80"
                      aria-hidden="true"
                    />
                    <motion.span
                      layoutId="storefront-tab-accent"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute right-2.5 bottom-0.5 left-2.5 h-0.5 rounded-full"
                      style={{ backgroundColor: accentColor }}
                      aria-hidden="true"
                    />
                  </>
                )}
                <span className="relative z-10 sm:hidden">{item.mobileLabel}</span>
                <span className="relative z-10 hidden sm:inline">{item.desktopLabel}</span>
              </motion.button>
            );
          })}
        </nav>

        {/* Zone 3: Account Action */}
        <div className="flex shrink-0 items-center">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={onOpenRegister}
            aria-label={memberFirstName ? `Account: ${memberFirstName}` : 'Register'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-xs font-semibold text-neutral-900 whitespace-nowrap transition-colors hover:bg-neutral-100 sm:px-3.5"
          >
            <User className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">
              {memberFirstName ? memberFirstName : 'Register'}
            </span>
          </motion.button>
        </div>
      </div>
    </header>
  );
}
