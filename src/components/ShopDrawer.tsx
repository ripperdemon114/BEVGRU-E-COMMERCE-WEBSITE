import React, { useState } from 'react';
import { X, Plus, Minus, ExternalLink, Check, ArrowRight } from 'lucide-react';
import { DISCOVERY_PACK, FLAVOURS, type FlavourSpec } from '../data/flavours';
import type { BillableCartItem } from '../lib/billingMath';

export type CartItem = BillableCartItem;

export interface MemberProfile {
  name: string;
  email: string;
  favouriteFlavour: string;
}

interface ShopDrawerProps {
  mode: 'shop' | 'cart' | 'register' | null;
  activeFlavour: FlavourSpec;
  cart: CartItem[];
  member: MemberProfile | null;
  onClose: () => void;
  onSwitchMode: (mode: 'shop' | 'cart' | 'register') => void;
  onAddToCart: (item: Omit<CartItem, 'quantity'>) => void;
  onUpdateQty: (id: string, delta: number) => void;
  onClearCart: () => void;
  onProceedToBilling: () => void;
  onRegister: (profile: MemberProfile) => void;
}

export function ShopDrawer({
  mode,
  activeFlavour,
  cart,
  member,
  onClose,
  onSwitchMode,
  onAddToCart,
  onUpdateQty,
  onClearCart,
  onProceedToBilling,
  onRegister,
}: ShopDrawerProps) {
  const [orderPlacedId, setOrderPlacedId] = useState<string | null>(null);
  const [nameInput, setNameInput] = useState(member?.name ?? '');
  const [emailInput, setEmailInput] = useState(member?.email ?? '');
  const [favInput, setFavInput] = useState(member?.favouriteFlavour ?? activeFlavour.fullName);
  const [formError, setFormError] = useState<string | null>(null);

  if (!mode) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    const orderNo = `BVG-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderPlacedId(orderNo);
    onClearCart();
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = nameInput.trim();
    const trimmedEmail = emailInput.trim();
    if (!trimmedName) {
      setFormError('Please enter your name.');
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    setFormError(null);
    onRegister({
      name: trimmedName,
      email: trimmedEmail,
      favouriteFlavour: favInput,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={
        mode === 'shop'
          ? `Shop ${activeFlavour.fullName}`
          : mode === 'cart'
            ? 'Your BEVGRU Cart'
            : 'Register for BEVGRU'
      }
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setOrderPlacedId(null);
          onClose();
        }
      }}
    >
      <div className="relative flex h-full w-full max-w-md flex-col bg-white text-neutral-900 shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-5">
          <div>
            <p className="text-xs font-medium tracking-wider text-neutral-500 uppercase">
              BEVGRU · Zero Sugar · Zero Caffeine
            </p>
            <h2 className="mt-0.5 text-xl font-semibold text-neutral-950">
              {mode === 'shop' && activeFlavour.fullName}
              {mode === 'cart' && `Cart (${totalCount})`}
              {mode === 'register' && (member ? 'BEVGRU Account' : 'Create Account')}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setOrderPlacedId(null);
              onClose();
            }}
            aria-label="Close panel"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {mode === 'shop' && (
            <div className="space-y-6">
              {/* Highlighted active flavour */}
              <div
                className="flex items-center gap-5 rounded-xl p-5"
                style={{ backgroundColor: activeFlavour.backdrop }}
              >
                <div
                  className="h-28 w-14 shrink-0 bg-no-repeat"
                  style={{
                    backgroundImage: `url(${activeFlavour.sheetUrl})`,
                    backgroundSize: `${(2048 * 56) / activeFlavour.boxes[0].w}px ${(2048 * 56) / activeFlavour.boxes[0].w}px`,
                    backgroundPosition: `${(-activeFlavour.boxes[0].x * 56) / activeFlavour.boxes[0].w}px ${(-activeFlavour.boxes[0].y * 56) / activeFlavour.boxes[0].w}px`,
                  }}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1 text-white">
                  <p className="text-lg font-bold leading-tight drop-shadow-sm">
                    {activeFlavour.fullName}
                  </p>
                  <p className="mt-1 text-xs font-medium text-white/95 drop-shadow-sm">
                    {activeFlavour.volumeLabel}
                  </p>
                  <p className="mt-2 text-base font-semibold tabular-nums drop-shadow-sm">
                    ₹{activeFlavour.pricePack6}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm leading-relaxed text-neutral-700">{activeFlavour.tagline}</p>
                <p className="text-xs text-neutral-500">{activeFlavour.tastingNotes}</p>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart({
                      id: `pack6-${activeFlavour.id}`,
                      name: `${activeFlavour.fullName} (Pack of 6)`,
                      subtitle: '6 × 320 ml cans · Prepaid free shipping',
                      price: activeFlavour.pricePack6,
                      accentColor: activeFlavour.backdrop,
                    });
                    onSwitchMode('cart');
                  }}
                  className="w-full rounded-lg bg-neutral-950 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
                >
                  Add 6-Pack to Cart · ₹{activeFlavour.pricePack6}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onAddToCart({
                      id: DISCOVERY_PACK.id,
                      name: DISCOVERY_PACK.name,
                      subtitle: DISCOVERY_PACK.subtitle,
                      price: DISCOVERY_PACK.price,
                      accentColor: '#C2B0DC',
                    });
                    onSwitchMode('cart');
                  }}
                  className="w-full rounded-lg border border-neutral-300 bg-white px-5 py-3 text-sm font-semibold text-neutral-900 transition-colors hover:bg-neutral-50"
                >
                  Add Discovery 4-Pack (All Flavours) · ₹{DISCOVERY_PACK.price}
                </button>
              </div>

              <div className="border-t border-neutral-200 pt-5">
                <p className="text-xs font-medium text-neutral-500">
                  100% RDA of all 8 B-Vitamins · No Preservatives · No Artificial Colours
                </p>
                <a
                  href={activeFlavour.productUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-900 underline underline-offset-4 hover:text-neutral-600"
                >
                  View on bevgru.com
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          )}

          {mode === 'cart' && (
            <div className="space-y-5">
              {orderPlacedId ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950">
                  <div className="flex items-center gap-2 font-semibold">
                    <Check className="h-5 w-5 text-emerald-700" />
                    Order {orderPlacedId} Confirmed
                  </div>
                  <p className="mt-2 text-sm text-emerald-900/80">
                    Your chilled BEVGRU shipment is being prepared with free prepaid delivery.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setOrderPlacedId(null);
                      onSwitchMode('shop');
                    }}
                    className="mt-4 rounded-lg bg-neutral-950 px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800"
                  >
                    Continue Exploring Flavours
                  </button>
                </div>
              ) : cart.length === 0 ? (
                <div className="space-y-4 py-6 text-center">
                  <p className="text-sm text-neutral-600">Your cart is empty.</p>
                  <p className="text-xs text-neutral-500">
                    Start with the Discovery 4-Pack to try all four zero-sugar flavours.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onAddToCart({
                        id: DISCOVERY_PACK.id,
                        name: DISCOVERY_PACK.name,
                        subtitle: DISCOVERY_PACK.subtitle,
                        price: DISCOVERY_PACK.price,
                        accentColor: '#C2B0DC',
                      })
                    }
                    className="rounded-lg bg-neutral-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800"
                  >
                    Add Discovery 4-Pack · ₹{DISCOVERY_PACK.price}
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-neutral-200">
                  {cart.map((item) => (
                    <li key={item.id} className="flex items-start justify-between gap-4 py-4">
                      <div className="flex items-start gap-3">
                        <span
                          className="mt-1 h-4 w-4 shrink-0 rounded-full border border-black/10"
                          style={{ backgroundColor: item.accentColor }}
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-sm font-semibold text-neutral-950">{item.name}</p>
                          <p className="text-xs text-neutral-500">{item.subtitle}</p>
                          <p className="mt-1 text-sm font-medium text-neutral-900 tabular-nums">
                            ₹{item.price * item.quantity}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-300 text-neutral-700 hover:bg-neutral-100"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-300 text-neutral-700 hover:bg-neutral-100"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {/* Quick-add other flavours */}
              {!orderPlacedId && (
                <div className="border-t border-neutral-200 pt-5">
                  <p className="text-xs font-semibold tracking-wide text-neutral-500 uppercase">
                    Quick Add Flavour 6-Packs
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {FLAVOURS.map((fl) => (
                      <button
                        key={fl.id}
                        type="button"
                        onClick={() =>
                          onAddToCart({
                            id: `pack6-${fl.id}`,
                            name: `${fl.fullName} (Pack of 6)`,
                            subtitle: '6 × 320 ml cans · Free shipping',
                            price: fl.pricePack6,
                            accentColor: fl.backdrop,
                          })
                        }
                        className="flex items-center justify-between rounded-lg border border-neutral-200 px-3 py-2.5 text-left text-xs font-medium text-neutral-800 transition-colors hover:border-neutral-400 hover:bg-neutral-50"
                      >
                        <span className="truncate">{fl.fullName}</span>
                        <span className="ml-1 shrink-0 font-semibold tabular-nums">
                          +₹{fl.pricePack6}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {mode === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-4" noValidate>
              <p className="text-sm leading-relaxed text-neutral-600">
                Join BEVGRU for faster checkout, early flavour drops, and 10% off your first
                Discovery Variety Pack.
              </p>

              <div>
                <label
                  htmlFor="bevgru-name"
                  className="block text-xs font-semibold text-neutral-700"
                >
                  Full Name
                </label>
                <input
                  id="bevgru-name"
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="mt-1.5 w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm text-neutral-950 focus:border-neutral-900 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="bevgru-email"
                  className="block text-xs font-semibold text-neutral-700"
                >
                  Email Address
                </label>
                <input
                  id="bevgru-email"
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm text-neutral-950 focus:border-neutral-900 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="bevgru-fav"
                  className="block text-xs font-semibold text-neutral-700"
                >
                  Favourite Flavour
                </label>
                <select
                  id="bevgru-fav"
                  value={favInput}
                  onChange={(e) => setFavInput(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-950 focus:border-neutral-900 focus:outline-none"
                >
                  {FLAVOURS.map((fl) => (
                    <option key={fl.id} value={fl.fullName}>
                      {fl.fullName}
                    </option>
                  ))}
                </select>
              </div>

              {formError && (
                <p role="alert" className="text-xs font-medium text-red-600">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                className="w-full rounded-lg bg-neutral-950 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
              >
                {member ? 'Update Account' : 'Create BEVGRU Account'}
              </button>
            </form>
          )}
        </div>

        {/* Cart Footer */}
        {mode === 'cart' && cart.length > 0 && !orderPlacedId && (
          <div className="space-y-2.5 border-t border-neutral-200 px-6 py-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-neutral-600">Subtotal (Taxes & Shipping Included)</span>
              <span className="text-lg font-bold text-neutral-950 tabular-nums">₹{subtotal}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onProceedToBilling();
              }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-neutral-950 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
            >
              Proceed to Billing &amp; Checkout · ₹{subtotal}
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleCheckout}
              className="w-full rounded-lg border border-neutral-300 bg-white px-5 py-2.5 text-xs font-semibold text-neutral-900 transition-colors hover:bg-neutral-50"
            >
              Express 1-Tap Prepaid Order
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
