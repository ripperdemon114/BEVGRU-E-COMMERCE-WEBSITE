export type PaymentMethod = 'upi' | 'card' | 'cod';

export interface BillableCartItem {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  quantity: number;
  accentColor: string;
  flavourId?: 'grape' | 'lemon' | 'passion' | 'apple' | 'variety';
}

export interface PromoResult {
  code: string | null;
  discount: number;
  label: string | null;
  error: string | null;
}

export interface BillingSummary {
  itemCount: number;
  subtotal: number;
  promoDiscount: number;
  promoCodeApplied: string | null;
  promoLabel: string | null;
  promoError: string | null;
  shippingFee: number;
  codFee: number;
  taxableValue: number;
  gstIncluded: number;
  grandTotal: number;
}

export interface BillingFormFields {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: PaymentMethod;
  upiId: string;
  cardNumber: string;
  cardExpiry: string;
  cardCvv: string;
}

export interface BillingValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof BillingFormFields, string>>;
}

export const COD_HANDLING_FEE = 49;
export const CUSTOM_BOX_SIZE = 6;
export const CUSTOM_BOX_PRICE = 949;
export const PACK_12_PRICE = 1749;

export function evaluatePromoCode(rawCode: string, subtotal: number): PromoResult {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { code: null, discount: 0, label: null, error: null };
  }
  if (subtotal <= 0) {
    return { code: null, discount: 0, label: null, error: 'Add items to your bag before applying a code.' };
  }

  if (code === 'BEVGRU10') {
    const discount = Math.round(subtotal * 0.1);
    return { code, discount, label: '10% Welcome Savings (BEVGRU10)', error: null };
  }

  if (code === 'FIRST100') {
    if (subtotal < 799) {
      return { code: null, discount: 0, label: null, error: 'FIRST100 requires a minimum order of ₹799.' };
    }
    return { code, discount: 100, label: '₹100 Instant Off (FIRST100)', error: null };
  }

  if (code === 'FREESHIP15') {
    if (subtotal < 1499) {
      return { code: null, discount: 0, label: null, error: 'FREESHIP15 applies on orders ₹1,499 and above.' };
    }
    const discount = Math.round(subtotal * 0.15);
    return { code, discount, label: '15% Multi-Pack Savings (FREESHIP15)', error: null };
  }

  return {
    code: null,
    discount: 0,
    label: null,
    error: `Code "${code}" is invalid. Try BEVGRU10 or FIRST100.`,
  };
}

/**
 * Computes itemized billing totals with GST-inclusive 18% breakdown and payment fees.
 */
export function calculateBillingSummary(
  items: readonly BillableCartItem[],
  promoCode: string,
  paymentMethod: PaymentMethod,
): BillingSummary {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const promo = evaluatePromoCode(promoCode, subtotal);
  const discountedSubtotal = Math.max(0, subtotal - promo.discount);

  const shippingFee = 0; // Prepaid free shipping across India
  const codFee = itemCount > 0 && paymentMethod === 'cod' ? COD_HANDLING_FEE : 0;
  const grandTotal = discountedSubtotal + shippingFee + codFee;

  // BEVGRU prices include 18% GST
  const taxableValue = Math.round((discountedSubtotal / 1.18) * 100) / 100;
  const gstIncluded = Math.round((discountedSubtotal - taxableValue) * 100) / 100;

  return {
    itemCount,
    subtotal,
    promoDiscount: promo.discount,
    promoCodeApplied: promo.code,
    promoLabel: promo.label,
    promoError: promo.error,
    shippingFee,
    codFee,
    taxableValue,
    gstIncluded,
    grandTotal,
  };
}

/**
 * Validates customer billing, shipping, and payment inputs strictly.
 */
export function validateBillingForm(fields: BillingFormFields): BillingValidationResult {
  const errors: Partial<Record<keyof BillingFormFields, string>> = {};

  if (fields.fullName.trim().length < 2) {
    errors.fullName = 'Enter your full name.';
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  const digitsPhone = fields.phone.replace(/\D/g, '');
  if (digitsPhone.length < 10 || digitsPhone.length > 12) {
    errors.phone = 'Enter a valid 10-digit mobile number.';
  }

  if (fields.address.trim().length < 6) {
    errors.address = 'Enter your street address and flat/house number.';
  }

  if (fields.city.trim().length < 2) {
    errors.city = 'Enter your city.';
  }

  if (fields.state.trim().length < 2) {
    errors.state = 'Enter your state.';
  }

  if (!/^\d{6}$/.test(fields.pincode.trim())) {
    errors.pincode = 'Enter a valid 6-digit PIN code.';
  }

  if (fields.paymentMethod === 'upi') {
    const upi = fields.upiId.trim();
    if (!/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(upi)) {
      errors.upiId = 'Enter a valid UPI ID (e.g. name@okaxis).';
    }
  } else if (fields.paymentMethod === 'card') {
    const cardDigits = fields.cardNumber.replace(/\D/g, '');
    if (cardDigits.length < 15 || cardDigits.length > 16) {
      errors.cardNumber = 'Enter a 16-digit card number.';
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(fields.cardExpiry.trim())) {
      errors.cardExpiry = 'Use MM/YY format.';
    }
    if (!/^\d{3,4}$/.test(fields.cardCvv.trim())) {
      errors.cardCvv = 'Enter 3 or 4 digit CVV.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(.{4})/g, '$1 ').trim();
}

export function formatCardExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function summarizeCustomBox(
  counts: Record<string, number>,
  labels: Record<string, string>,
): { totalCans: number; remaining: number; isComplete: boolean; description: string } {
  const entries = Object.entries(counts).filter(([, qty]) => qty > 0);
  const totalCans = entries.reduce((sum, [, qty]) => sum + qty, 0);
  const remaining = Math.max(0, CUSTOM_BOX_SIZE - totalCans);
  const description = entries
    .map(([id, qty]) => `${qty}× ${labels[id] ?? id}`)
    .join(' · ');

  return {
    totalCans,
    remaining,
    isComplete: totalCans === CUSTOM_BOX_SIZE,
    description: description || 'Select 6 cans to build your mix',
  };
}
