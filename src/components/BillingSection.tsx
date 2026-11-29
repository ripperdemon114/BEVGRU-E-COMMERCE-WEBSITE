import React, { useEffect, useState } from 'react';
import {
  Plus,
  Minus,
  Trash2,
  Tag,
  Check,
  CreditCard,
  Smartphone,
  Banknote,
  ShieldCheck,
  ReceiptText,
  ArrowUpRight,
} from 'lucide-react';
import { DISCOVERY_PACK, FLAVOURS, type FlavourSpec } from '../data/flavours';
import {
  COD_HANDLING_FEE,
  calculateBillingSummary,
  formatCardExpiry,
  formatCardNumber,
  formatINR,
  validateBillingForm,
  type BillableCartItem,
  type BillingFormFields,
  type PaymentMethod,
} from '../lib/billingMath';
import type { MemberProfile } from './ShopDrawer';
import { CanSprite } from './CanSprite';

interface ConfirmedReceipt {
  orderId: string;
  placedAt: string;
  customerName: string;
  email: string;
  addressLine: string;
  paymentMethod: PaymentMethod;
  items: BillableCartItem[];
  subtotal: number;
  promoDiscount: number;
  promoCode: string | null;
  codFee: number;
  gstIncluded: number;
  grandTotal: number;
}

interface BillingSectionProps {
  activeFlavour: FlavourSpec;
  cart: BillableCartItem[];
  member: MemberProfile | null;
  highlightPulse: boolean;
  onAddToCart: (item: Omit<BillableCartItem, 'quantity'>) => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onContinueShopping?: () => void;
}

export function BillingSection({
  activeFlavour,
  cart,
  member,
  highlightPulse,
  onAddToCart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onContinueShopping,
}: BillingSectionProps) {
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [fields, setFields] = useState<BillingFormFields>({
    fullName: member?.name ?? '',
    email: member?.email ?? '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    paymentMethod: 'upi',
    upiId: '',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof BillingFormFields, string>>>({});
  const [bagError, setBagError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ConfirmedReceipt | null>(null);

  useEffect(() => {
    if (!member) return;
    setFields((prev) => ({
      ...prev,
      fullName: prev.fullName || member.name,
      email: prev.email || member.email,
    }));
  }, [member]);

  const summary = calculateBillingSummary(cart, appliedPromo, fields.paymentMethod);

  const updateField = <K extends keyof BillingFormFields>(
    key: K,
    value: BillingFormFields[K],
  ) => {
    setFields((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleApplyPromo = (codeOverride?: string) => {
    const codeToTry = (codeOverride ?? promoInput).trim().toUpperCase();
    setPromoInput(codeToTry);
    setAppliedPromo(codeToTry);
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      setBagError('Add at least one BEVGRU pack to your bag before checking out.');
      return;
    }
    setBagError(null);

    const validation = validateBillingForm(fields);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    const orderNum = Math.floor(1000 + Math.random() * 9000);
    const nowLabel = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    setReceipt({
      orderId: `BVG-${orderNum}`,
      placedAt: nowLabel,
      customerName: fields.fullName.trim(),
      email: fields.email.trim(),
      addressLine: `${fields.address.trim()}, ${fields.city.trim()}, ${fields.state.trim()} — ${fields.pincode.trim()}`,
      paymentMethod: fields.paymentMethod,
      items: [...cart],
      subtotal: summary.subtotal,
      promoDiscount: summary.promoDiscount,
      promoCode: summary.promoCodeApplied,
      codFee: summary.codFee,
      gstIncluded: summary.gstIncluded,
      grandTotal: summary.grandTotal,
    });
    setErrors({});
    setAppliedPromo('');
    setPromoInput('');
    onClearCart();
  };

  const quickAddDiscovery = () => {
    setBagError(null);
    setReceipt(null);
    onAddToCart({
      id: DISCOVERY_PACK.id,
      name: DISCOVERY_PACK.name,
      subtitle: DISCOVERY_PACK.subtitle,
      price: DISCOVERY_PACK.price,
      accentColor: '#C2B0DC',
      flavourId: 'variety',
    });
  };

  const quickAddActive = () => {
    setBagError(null);
    setReceipt(null);
    onAddToCart({
      id: `pack6-${activeFlavour.id}`,
      name: `${activeFlavour.fullName} (Pack of 6)`,
      subtitle: '6 × 320 ml cans · Zero Sugar · Free Shipping',
      price: activeFlavour.pricePack6,
      accentColor: activeFlavour.backdrop,
      flavourId: activeFlavour.id,
    });
  };

  return (
    <section
      id="billing"
      data-testid="cart-tab-view"
      className="min-h-[calc(100vh-4rem)] bg-[#F4F1EA] py-10 text-neutral-900 sm:py-14"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-4 border-b border-neutral-300/80 pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold tracking-widest text-neutral-500 uppercase">
              Express Cart &amp; Checkout Studio
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl [text-wrap:balance]">
              Review your bag &amp; complete billing.
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <p className="text-xs font-medium text-neutral-600">
              Prepaid Free Shipping across India · All prices inclusive of 18% GST
            </p>
            {onContinueShopping && (
              <button
                type="button"
                onClick={onContinueShopping}
                className="text-xs font-semibold text-neutral-950 underline decoration-neutral-400 underline-offset-4 transition-colors hover:decoration-neutral-950"
              >
                Continue Shopping
              </button>
            )}
          </div>
        </div>

        {/* Confirmed Receipt State */}
        {receipt ? (
          <div
            className="mx-auto mt-10 max-w-2xl rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm sm:p-10"
            data-testid="order-receipt"
          >
            <div className="flex items-start justify-between gap-4 border-b border-neutral-200 pb-6">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
                  <Check className="h-4 w-4" />
                  Order Confirmed · Preparing Chilled Dispatch
                </div>
                <h3 className="mt-2 text-2xl font-bold text-neutral-950 tabular-nums">
                  Order #{receipt.orderId} Confirmed
                </h3>
                <p className="mt-1 text-sm text-neutral-600">
                  Tax invoice sent to {receipt.email} · {receipt.placedAt}
                </p>
              </div>
              <ReceiptText className="h-7 w-7 shrink-0 text-neutral-400" aria-hidden="true" />
            </div>

            <div className="mt-6 space-y-3 border-b border-neutral-200 pb-6">
              {receipt.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-sm">
                  <div>
                    <span className="font-semibold text-neutral-950">{item.name}</span>
                    <span className="ml-2 text-xs text-neutral-500 tabular-nums">
                      × {item.quantity}
                    </span>
                  </div>
                  <span className="font-semibold text-neutral-950 tabular-nums">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-2 text-sm text-neutral-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(receipt.subtotal)}</span>
              </div>
              {receipt.promoDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Promo ({receipt.promoCode})</span>
                  <span className="tabular-nums">−{formatINR(receipt.promoDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>18% GST Included</span>
                <span className="tabular-nums">₹{receipt.gstIncluded.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>
                  Shipping ({receipt.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Prepaid'})
                </span>
                <span className="tabular-nums">
                  {receipt.codFee > 0 ? formatINR(receipt.codFee) : 'FREE'}
                </span>
              </div>
              <div className="flex justify-between border-t border-neutral-200 pt-3 text-base font-bold text-neutral-950">
                <span>Total Paid</span>
                <span className="tabular-nums">{formatINR(receipt.grandTotal)}</span>
              </div>
            </div>

            <div className="mt-6 rounded-xl bg-[#FAF9F6] p-4 text-xs text-neutral-600">
              <p className="font-semibold text-neutral-900">Delivering to {receipt.customerName}</p>
              <p className="mt-1">{receipt.addressLine}</p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="rounded-lg bg-neutral-950 px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-neutral-800"
              >
                Start Another Order
              </button>
              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  onContinueShopping?.();
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 bg-white px-5 py-3 text-xs font-semibold text-neutral-900 hover:bg-neutral-50"
              >
                Explore All Flavours
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : (
          /* Main 2-Column Checkout & Billing Studio */
          <form
            onSubmit={handlePlaceOrder}
            noValidate
            className="mt-10 grid items-start gap-8 lg:grid-cols-12"
          >
            {/* Left 7 Columns: Bag + Shipping + Payment */}
            <div className="space-y-6 lg:col-span-7">
              {/* Step 01: Order Bag */}
              <div
                className={`rounded-2xl border bg-white p-6 transition-shadow duration-300 sm:p-7 ${
                  highlightPulse
                    ? 'border-neutral-950 shadow-md'
                    : 'border-neutral-200'
                }`}
              >
                <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
                  <h3 className="text-base font-bold text-neutral-950">
                    01. Your Order Bag
                    <span className="ml-2 text-xs font-medium text-neutral-500 tabular-nums">
                      ({summary.itemCount} {summary.itemCount === 1 ? 'pack' : 'packs'})
                    </span>
                  </h3>
                  {cart.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearCart}
                      className="text-xs font-medium text-neutral-500 underline underline-offset-4 hover:text-neutral-900"
                    >
                      Clear bag
                    </button>
                  )}
                </div>

                {cart.length === 0 ? (
                  <div className="py-8 text-center" data-testid="empty-cart-state">
                    <p className="text-sm font-medium text-neutral-700">
                      Your BEVGRU bag is currently empty.
                    </p>
                    <p className="mt-1 text-xs text-neutral-500">
                      Start by adding a starter pack below or browsing all four flavours in the Shop tab.
                    </p>
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                      {onContinueShopping && (
                        <button
                          type="button"
                          onClick={onContinueShopping}
                          className="rounded-lg bg-neutral-950 px-4 py-2.5 text-xs font-semibold text-white hover:bg-neutral-800"
                        >
                          Browse Shop
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={quickAddDiscovery}
                        className="rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-xs font-semibold text-neutral-900 hover:bg-neutral-50"
                      >
                        Add Discovery 4-Pack · {formatINR(DISCOVERY_PACK.price)}
                      </button>
                      <button
                        type="button"
                        onClick={quickAddActive}
                        className="rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-xs font-semibold text-neutral-900 hover:bg-neutral-50"
                      >
                        Add {activeFlavour.fullName} 6-Pack · {formatINR(activeFlavour.pricePack6)}
                      </button>
                    </div>
                  </div>
                ) : (
                  <ul className="divide-y divide-neutral-100">
                    {cart.map((item) => (
                      <li
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-4 py-4 sm:flex-nowrap"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-3.5">
                          <div
                            className="flex h-16 w-14 shrink-0 items-center justify-center rounded-xl"
                            style={{ backgroundColor: item.accentColor }}
                          >
                            {item.flavourId && item.flavourId !== 'variety' ? (
                              <CanSprite flavourId={item.flavourId} heightPx={52} />
                            ) : (
                              <div className="flex items-center -space-x-1.5">
                                <CanSprite flavourId="grape" heightPx={42} />
                                <CanSprite flavourId="lemon" heightPx={42} />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-neutral-950">{item.name}</p>
                            <p className="truncate text-xs text-neutral-500">{item.subtitle}</p>
                            <p className="mt-1 text-xs font-semibold text-neutral-700 tabular-nums">
                              {formatINR(item.price)} each
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-3">
                          <div className="inline-flex items-center rounded-lg border border-neutral-200 bg-[#FAF9F6]">
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${item.name} in billing bag`}
                              onClick={() => onUpdateQty(item.id, -1)}
                              className="inline-flex h-8 w-8 items-center justify-center text-neutral-700 hover:text-neutral-950"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-7 text-center text-xs font-bold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${item.name} in billing bag`}
                              onClick={() => onUpdateQty(item.id, 1)}
                              className="inline-flex h-8 w-8 items-center justify-center text-neutral-700 hover:text-neutral-950"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <span className="w-16 text-right text-sm font-bold text-neutral-950 tabular-nums">
                            {formatINR(item.price * item.quantity)}
                          </span>

                          <button
                            type="button"
                            aria-label={`Remove ${item.name}`}
                            onClick={() => onRemoveItem(item.id)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                {bagError && (
                  <p role="alert" className="mt-3 text-xs font-semibold text-red-600">
                    {bagError}
                  </p>
                )}

                {/* Quick Add Strip inside Bag */}
                {cart.length > 0 && (
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-neutral-100 pt-4">
                    <span className="text-xs font-medium text-neutral-500">Quick add:</span>
                    {FLAVOURS.map((fl) => (
                      <button
                        key={fl.id}
                        type="button"
                        onClick={() =>
                          onAddToCart({
                            id: `pack6-${fl.id}`,
                            name: `${fl.fullName} (Pack of 6)`,
                            subtitle: '6 × 320 ml cans · Zero Sugar · Free Shipping',
                            price: fl.pricePack6,
                            accentColor: fl.backdrop,
                            flavourId: fl.id,
                          })
                        }
                        className="rounded-md border border-neutral-200 bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-medium text-neutral-800 transition-colors hover:border-neutral-900 hover:bg-white"
                      >
                        + {fl.tabLabel} 6-Pack
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Step 02: Shipping & Billing Address */}
              <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-7">
                <h3 className="border-b border-neutral-100 pb-4 text-base font-bold text-neutral-950">
                  02. Shipping &amp; Billing Address
                </h3>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="bill-name"
                      className="block text-xs font-semibold text-neutral-700"
                    >
                      Full Name
                    </label>
                    <input
                      id="bill-name"
                      type="text"
                      value={fields.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      placeholder="Riya Mehta"
                      className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-950 focus:border-neutral-950 focus:outline-none"
                    />
                    {errors.fullName && (
                      <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="bill-email"
                      className="block text-xs font-semibold text-neutral-700"
                    >
                      Email for Tax Invoice
                    </label>
                    <input
                      id="bill-email"
                      type="email"
                      value={fields.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="riya@example.com"
                      className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-950 focus:border-neutral-950 focus:outline-none"
                    />
                    {errors.email && (
                      <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="bill-phone"
                      className="block text-xs font-semibold text-neutral-700"
                    >
                      Mobile Number (+91)
                    </label>
                    <input
                      id="bill-phone"
                      type="tel"
                      value={fields.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      placeholder="98765 43210"
                      className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-950 tabular-nums focus:border-neutral-950 focus:outline-none"
                    />
                    {errors.phone && (
                      <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="bill-pin"
                      className="block text-xs font-semibold text-neutral-700"
                    >
                      PIN Code
                    </label>
                    <input
                      id="bill-pin"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={fields.pincode}
                      onChange={(e) =>
                        updateField('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))
                      }
                      placeholder="560038"
                      className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-950 tabular-nums focus:border-neutral-950 focus:outline-none"
                    />
                    {errors.pincode && (
                      <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                        {errors.pincode}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="bill-address"
                      className="block text-xs font-semibold text-neutral-700"
                    >
                      Street Address &amp; Apartment
                    </label>
                    <input
                      id="bill-address"
                      type="text"
                      value={fields.address}
                      onChange={(e) => updateField('address', e.target.value)}
                      placeholder="Flat 402, Palm Grove Residency, 100ft Road"
                      className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-950 focus:border-neutral-950 focus:outline-none"
                    />
                    {errors.address && (
                      <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                        {errors.address}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="bill-city"
                      className="block text-xs font-semibold text-neutral-700"
                    >
                      City
                    </label>
                    <input
                      id="bill-city"
                      type="text"
                      value={fields.city}
                      onChange={(e) => updateField('city', e.target.value)}
                      placeholder="Bengaluru"
                      className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-950 focus:border-neutral-950 focus:outline-none"
                    />
                    {errors.city && (
                      <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                        {errors.city}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="bill-state"
                      className="block text-xs font-semibold text-neutral-700"
                    >
                      State
                    </label>
                    <input
                      id="bill-state"
                      type="text"
                      value={fields.state}
                      onChange={(e) => updateField('state', e.target.value)}
                      placeholder="Karnataka"
                      className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-950 focus:border-neutral-950 focus:outline-none"
                    />
                    {errors.state && (
                      <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                        {errors.state}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Step 03: Payment Method */}
              <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-7">
                <h3 className="border-b border-neutral-100 pb-4 text-base font-bold text-neutral-950">
                  03. Payment Method
                </h3>

                <div className="mt-5 grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Payment method">
                  {[
                    {
                      id: 'upi' as const,
                      title: 'UPI Instant',
                      meta: 'GPay · PhonePe · Free shipping',
                      icon: Smartphone,
                    },
                    {
                      id: 'card' as const,
                      title: 'Credit / Debit Card',
                      meta: 'Visa · Mastercard · RuPay',
                      icon: CreditCard,
                    },
                    {
                      id: 'cod' as const,
                      title: 'Cash on Delivery',
                      meta: `+₹${COD_HANDLING_FEE} COD handling`,
                      icon: Banknote,
                    },
                  ].map((opt) => {
                    const Icon = opt.icon;
                    const active = fields.paymentMethod === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => updateField('paymentMethod', opt.id)}
                        className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors ${
                          active
                            ? 'border-neutral-950 bg-[#FAF9F6]'
                            : 'border-neutral-200 bg-white hover:border-neutral-400'
                        }`}
                      >
                        <Icon className="h-4 w-4 text-neutral-900" aria-hidden="true" />
                        <span className="mt-2.5 text-sm font-bold text-neutral-950">
                          {opt.title}
                        </span>
                        <span className="mt-0.5 text-[11px] text-neutral-500">{opt.meta}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Method-Specific Inputs */}
                {fields.paymentMethod === 'upi' && (
                  <div className="mt-5">
                    <label
                      htmlFor="bill-upi"
                      className="block text-xs font-semibold text-neutral-700"
                    >
                      UPI ID
                    </label>
                    <input
                      id="bill-upi"
                      type="text"
                      value={fields.upiId}
                      onChange={(e) => updateField('upiId', e.target.value)}
                      placeholder="name@okhdfcbank"
                      className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-950 focus:border-neutral-950 focus:outline-none"
                    />
                    {errors.upiId && (
                      <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                        {errors.upiId}
                      </p>
                    )}
                  </div>
                )}

                {fields.paymentMethod === 'card' && (
                  <div className="mt-5 grid gap-4 sm:grid-cols-3">
                    <div className="sm:col-span-3">
                      <label
                        htmlFor="bill-card"
                        className="block text-xs font-semibold text-neutral-700"
                      >
                        Card Number
                      </label>
                      <input
                        id="bill-card"
                        type="text"
                        inputMode="numeric"
                        value={fields.cardNumber}
                        onChange={(e) => updateField('cardNumber', formatCardNumber(e.target.value))}
                        placeholder="4242 4242 4242 4242"
                        className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-950 tabular-nums focus:border-neutral-950 focus:outline-none"
                      />
                      {errors.cardNumber && (
                        <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                          {errors.cardNumber}
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="bill-expiry"
                        className="block text-xs font-semibold text-neutral-700"
                      >
                        Expiry (MM/YY)
                      </label>
                      <input
                        id="bill-expiry"
                        type="text"
                        inputMode="numeric"
                        value={fields.cardExpiry}
                        onChange={(e) => updateField('cardExpiry', formatCardExpiry(e.target.value))}
                        placeholder="08/28"
                        className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-950 tabular-nums focus:border-neutral-950 focus:outline-none"
                      />
                      {errors.cardExpiry && (
                        <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                          {errors.cardExpiry}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="bill-cvv"
                        className="block text-xs font-semibold text-neutral-700"
                      >
                        CVV
                      </label>
                      <input
                        id="bill-cvv"
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={fields.cardCvv}
                        onChange={(e) =>
                          updateField('cardCvv', e.target.value.replace(/\D/g, '').slice(0, 4))
                        }
                        placeholder="123"
                        className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-950 tabular-nums focus:border-neutral-950 focus:outline-none"
                      />
                      {errors.cardCvv && (
                        <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                          {errors.cardCvv}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {fields.paymentMethod === 'cod' && (
                  <p className="mt-5 rounded-xl bg-[#FAF9F6] p-4 text-xs leading-relaxed text-neutral-700">
                    Pay in cash or UPI upon delivery. A transparent ₹{COD_HANDLING_FEE} COD handling
                    fee applies—switch to Prepaid UPI or Card for free Pan-India delivery.
                  </p>
                )}
              </div>
            </div>

            {/* Right 5 Columns: Sticky Aesthetic Dark-Ink Invoice Summary */}
            <aside className="rounded-2xl bg-[#141413] p-6 text-white sm:p-8 lg:sticky lg:top-24 lg:col-span-5">
              <div className="flex items-center justify-between border-b border-white/15 pb-5">
                <div>
                  <p className="text-xs font-medium tracking-widest text-white/60 uppercase">
                    Live Tax Invoice
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-white">Billing Summary</h3>
                </div>
                <span className="text-xs font-medium text-white/70 tabular-nums">
                  {summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'}
                </span>
              </div>

              {/* Promo Code Input */}
              <div className="mt-5 border-b border-white/15 pb-5">
                <label htmlFor="promo-code" className="block text-xs font-medium text-white/75">
                  Promo Code
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    id="promo-code"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Enter BEVGRU10"
                    className="min-w-0 flex-1 rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyPromo()}
                    className="rounded-lg bg-white/15 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-white/25"
                  >
                    Apply
                  </button>
                </div>

                {/* Quick Apply Hints */}
                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] text-white/60">
                  <Tag className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Available:</span>
                  <button
                    type="button"
                    onClick={() => handleApplyPromo('BEVGRU10')}
                    className="font-semibold text-white/90 underline underline-offset-2 hover:text-white"
                  >
                    BEVGRU10 (10% off)
                  </button>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => handleApplyPromo('FIRST100')}
                    className="font-semibold text-white/90 underline underline-offset-2 hover:text-white"
                  >
                    FIRST100 (₹100 off)
                  </button>
                </div>

                {summary.promoError && (
                  <p role="alert" className="mt-2 text-xs text-rose-300">
                    {summary.promoError}
                  </p>
                )}
                {summary.promoLabel && (
                  <p className="mt-2 text-xs font-medium text-emerald-300">
                    Applied: {summary.promoLabel}
                  </p>
                )}
              </div>

              {/* Line-by-line Billing Breakdown */}
              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex items-center justify-between text-white/75">
                  <dt>Bag Subtotal</dt>
                  <dd className="font-medium text-white tabular-nums">
                    {formatINR(summary.subtotal)}
                  </dd>
                </div>

                {summary.promoDiscount > 0 && (
                  <div className="flex items-center justify-between text-emerald-300">
                    <dt>Promo Savings ({summary.promoCodeApplied})</dt>
                    <dd className="font-semibold tabular-nums">
                      −{formatINR(summary.promoDiscount)}
                    </dd>
                  </div>
                )}

                <div className="flex items-center justify-between text-white/75">
                  <dt>
                    Delivery ({fields.paymentMethod === 'cod' ? 'COD Handling' : 'Prepaid'})
                  </dt>
                  <dd className="font-medium text-white tabular-nums">
                    {summary.codFee > 0 ? formatINR(summary.codFee) : 'FREE'}
                  </dd>
                </div>

                <div className="space-y-1.5 border-t border-white/10 pt-3 text-xs text-white/55">
                  <div className="flex items-center justify-between">
                    <dt>Taxable Value</dt>
                    <dd className="tabular-nums">₹{summary.taxableValue.toFixed(2)}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt>GST (18% Inclusive)</dt>
                    <dd className="tabular-nums">₹{summary.gstIncluded.toFixed(2)}</dd>
                  </div>
                </div>

                <div className="flex items-baseline justify-between border-t border-white/20 pt-4">
                  <dt className="text-base font-semibold text-white">Grand Total</dt>
                  <dd className="text-2xl font-bold text-white tabular-nums">
                    {formatINR(summary.grandTotal)}
                  </dd>
                </div>
              </dl>

              <button
                type="submit"
                className="mt-6 w-full rounded-xl bg-white px-5 py-4 text-sm font-bold text-neutral-950 transition-colors hover:bg-neutral-200"
              >
                {fields.paymentMethod === 'cod'
                  ? `Place COD Order · ${formatINR(summary.grandTotal)}`
                  : `Buy Now & Pay ${formatINR(summary.grandTotal)}`}
              </button>

              <div className="mt-4 flex items-center justify-center gap-2 text-xs text-white/60">
                <ShieldCheck className="h-4 w-4 shrink-0 text-white/70" aria-hidden="true" />
                <span>Direct from BEVGRU LLP · Dispatched within 24 hrs</span>
              </div>
            </aside>
          </form>
        )}
      </div>
    </section>
  );
}
