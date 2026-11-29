import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COD_HANDLING_FEE,
  calculateBillingSummary,
  evaluatePromoCode,
  formatCardExpiry,
  formatCardNumber,
  formatINR,
  summarizeCustomBox,
  validateBillingForm,
  type BillableCartItem,
  type BillingFormFields,
} from './billingMath';

const SAMPLE_ITEMS: BillableCartItem[] = [
  {
    id: 'pack6-grape',
    name: 'Hubba Grape (Pack of 6)',
    subtitle: '6 × 320 ml cans',
    price: 949,
    quantity: 1,
    accentColor: '#C2B0DC',
  },
  {
    id: 'pack6-lemon',
    name: 'Lemon Love (Pack of 6)',
    subtitle: '6 × 320 ml cans',
    price: 949,
    quantity: 1,
    accentColor: '#B4D58A',
  },
];

test('billing summary calculates subtotal, promo discount, COD fee, and GST breakdown', () => {
  const prepaid = calculateBillingSummary(SAMPLE_ITEMS, 'BEVGRU10', 'upi');
  assert.equal(prepaid.itemCount, 2);
  assert.equal(prepaid.subtotal, 1898);
  assert.equal(prepaid.promoCodeApplied, 'BEVGRU10');
  assert.equal(prepaid.promoDiscount, 190);
  assert.equal(prepaid.codFee, 0);
  assert.equal(prepaid.grandTotal, 1708);
  assert.ok(Math.abs(prepaid.taxableValue + prepaid.gstIncluded - 1708) < 0.02);

  const cod = calculateBillingSummary(SAMPLE_ITEMS, 'FIRST100', 'cod');
  assert.equal(cod.promoDiscount, 100);
  assert.equal(cod.codFee, COD_HANDLING_FEE);
  assert.equal(cod.grandTotal, 1898 - 100 + COD_HANDLING_FEE);
});

test('promo code evaluator handles thresholds and invalid codes', () => {
  const invalid = evaluatePromoCode('NOPE', 949);
  assert.equal(invalid.discount, 0);
  assert.ok(invalid.error?.includes('invalid'));

  const underMin = evaluatePromoCode('FREESHIP15', 949);
  assert.equal(underMin.discount, 0);
  assert.ok(underMin.error?.includes('1,499'));

  const valid15 = evaluatePromoCode('freeship15', 2000);
  assert.equal(valid15.discount, 300);
  assert.equal(valid15.error, null);
});

test('billing form validator rejects empty fields and enforces payment-specific rules', () => {
  const empty: BillingFormFields = {
    fullName: '',
    email: 'bad-email',
    phone: '123',
    address: '',
    city: '',
    state: '',
    pincode: '123',
    paymentMethod: 'upi',
    upiId: 'invalidupi',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
  };
  const res = validateBillingForm(empty);
  assert.equal(res.valid, false);
  assert.ok(res.errors.fullName);
  assert.ok(res.errors.email);
  assert.ok(res.errors.phone);
  assert.ok(res.errors.pincode);
  assert.ok(res.errors.upiId);

  const validUpi: BillingFormFields = {
    fullName: 'Riya Mehta',
    email: 'riya@example.com',
    phone: '9876543210',
    address: '42 Indiranagar 100ft Road',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560038',
    paymentMethod: 'upi',
    upiId: 'riya@okhdfcbank',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
  };
  assert.equal(validateBillingForm(validUpi).valid, true);

  const validCod: BillingFormFields = { ...validUpi, paymentMethod: 'cod', upiId: '' };
  assert.equal(validateBillingForm(validCod).valid, true);

  const badCard: BillingFormFields = {
    ...validUpi,
    paymentMethod: 'card',
    cardNumber: '4242',
    cardExpiry: '99/99',
    cardCvv: '1',
  };
  const cardRes = validateBillingForm(badCard);
  assert.equal(cardRes.valid, false);
  assert.ok(cardRes.errors.cardNumber);
  assert.ok(cardRes.errors.cardExpiry);
  assert.ok(cardRes.errors.cardCvv);
});

test('custom 6-pack box summarizer and formatters work accurately', () => {
  const partial = summarizeCustomBox(
    { grape: 2, lemon: 1 },
    { grape: 'Hubba Grape', lemon: 'Lemon Love' },
  );
  assert.equal(partial.totalCans, 3);
  assert.equal(partial.remaining, 3);
  assert.equal(partial.isComplete, false);
  assert.equal(partial.description, '2× Hubba Grape · 1× Lemon Love');

  const full = summarizeCustomBox(
    { grape: 2, lemon: 2, passion: 1, apple: 1 },
    { grape: 'Grape', lemon: 'Lemon', passion: 'Passion', apple: 'Apple' },
  );
  assert.equal(full.isComplete, true);
  assert.equal(full.remaining, 0);

  assert.equal(formatCardNumber('4242424242424242'), '4242 4242 4242 4242');
  assert.equal(formatCardExpiry('0828'), '08/28');
  assert.equal(formatINR(1749), '₹1,749');
});
