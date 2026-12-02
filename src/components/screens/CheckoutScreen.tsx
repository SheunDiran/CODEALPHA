import React, { useState, useRef } from 'react';
import { Check, ArrowRight, Lock, RefreshCw, ShoppingBag, AlertCircle } from 'lucide-react';
import { CartItem, ScreenId } from '../../types/store';
import { formatNaira } from '../../data/mockData';

export type ShippingOption = 'pickup' | 'express' | 'standard';

interface CheckoutScreenProps {
  items: CartItem[];
  onPlaceOrder: (orderData: {
    fullName: string;
    email: string;
    street: string;
    city: string;
    stateName: string;
    phone: string;
    shippingOption: ShippingOption;
    idempotencyKey: string;
  }) => Promise<void>;
  onNavigate: (screen: ScreenId) => void;
  onOpenAuthFromCheckout: () => void;
  isLoggedIn: boolean;
  userEmail: string;
}

export const CheckoutScreen: React.FC<CheckoutScreenProps> = ({
  items,
  onPlaceOrder,
  onNavigate,
  onOpenAuthFromCheckout,
  isLoggedIn,
  userEmail
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [fullName, setFullName] = useState('Oluwaseun Diran');
  const [email, setEmail] = useState(userEmail || 'seun@diranwears.com');
  const [street, setStreet] = useState('14 Alexander Avenue, Ikoyi');
  const [city, setCity] = useState('Lagos');
  const [stateName, setStateName] = useState('Lagos State');
  const [phone, setPhone] = useState('+234 803 456 7890');

  const [shippingMethod, setShippingMethod] = useState<ShippingOption>('pickup');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const idempotencyKeyRef = useRef<string>(`chk_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`);

  const subtotalKobo = items.reduce((acc, item) => acc + item.unitPriceKobo * item.quantity, 0);
  const qualifiesFreeCourier = subtotalKobo >= 10000000;

  const shippingKobo =
    shippingMethod === 'pickup'
      ? 0
      : qualifiesFreeCourier
      ? 0
      : shippingMethod === 'express'
      ? 500000
      : 800000;

  const totalKobo = subtotalKobo + shippingKobo;

  const deliveryLabel =
    shippingMethod === 'pickup'
      ? 'Ikoyi Atelier Studio Pickup (14 Alexander Ave)'
      : shippingMethod === 'express'
      ? 'Lagos Priority Atelier Courier (1–2 Days)'
      : 'Nationwide Express Air Cargo (2–4 Days)';

  const handleAuthorizeDemoPayment = async () => {
    if (items.length === 0 || isSubmitting) return;
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      await onPlaceOrder({
        fullName: fullName.trim(),
        email: email.trim(),
        street: street.trim(),
        city: city.trim(),
        stateName: stateName.trim(),
        phone: phone.trim(),
        shippingOption: shippingMethod,
        idempotencyKey: idempotencyKeyRef.current
      });
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to complete your order. Please verify your bag and try again.'
      );
      idempotencyKeyRef.current = `chk_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-5 py-20 text-center space-y-5">
        <ShoppingBag className="w-9 h-9 mx-auto text-[var(--dw-text-muted)] stroke-[1.3]" />
        <h1 className="font-serif text-3xl text-[var(--dw-text)]">Your bag is empty</h1>
        <p className="text-xs text-[var(--dw-text-muted)]">
          Add garments or personalized pieces to your bag before continuing to checkout.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('shop')}
          className="px-6 py-3.5 bg-[var(--dw-text)] text-[var(--dw-bg)] text-[11px] uppercase tracking-[0.2em] font-semibold"
        >
          Browse Collection
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--dw-border)] pb-6">
        <div>
          <span className="text-[11px] uppercase tracking-[0.24em] text-[var(--dw-accent)]">
            Order Processing
          </span>
          <h1 className="font-serif text-4xl text-[var(--dw-text)] mt-1">
            Checkout
          </h1>
        </div>

        <div className="flex items-center gap-2 text-xs">
          {[
            { num: 1 as const, label: '1. Details' },
            { num: 2 as const, label: '2. Delivery' },
            { num: 3 as const, label: '3. Review' }
          ].map((s, idx) => (
            <React.Fragment key={s.num}>
              <button
                type="button"
                onClick={() => setStep(s.num)}
                className={`px-3 py-1.5 transition-colors ${
                  step === s.num
                    ? 'bg-[var(--dw-text)] text-[var(--dw-bg)] font-medium'
                    : 'text-[var(--dw-text-muted)] hover:text-[var(--dw-text)]'
                }`}
              >
                {s.label}
              </button>
              {idx < 2 && <span className="text-[var(--dw-border)]">/</span>}
            </React.Fragment>
          ))}
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-900 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-6">
          {step === 1 && (
            <div className="bg-[var(--dw-surface)] p-6 sm:p-8 border border-[var(--dw-border)] space-y-5">
              <h2 className="font-serif text-2xl text-[var(--dw-text)] pb-3 border-b border-[var(--dw-border)]">
                Contact &amp; Address
              </h2>

              {!isLoggedIn && (
                <div className="p-3.5 bg-[var(--dw-surface-subtle)] border border-[var(--dw-border)] text-xs flex items-center justify-between gap-3">
                  <span className="text-[var(--dw-text-muted)]">
                    Checking out as guest.
                  </span>
                  <button
                    type="button"
                    onClick={onOpenAuthFromCheckout}
                    className="text-[var(--dw-accent)] font-medium hover:underline"
                  >
                    Sign in to sync orders &rarr;
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] uppercase tracking-[0.16em] text-[var(--dw-text-muted)] block">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="w-full bg-[var(--dw-bg)] border border-[var(--dw-border)] p-3 text-xs text-[var(--dw-text)] focus:outline-none focus:border-[var(--dw-accent)]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] uppercase tracking-[0.16em] text-[var(--dw-text-muted)] block">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full bg-[var(--dw-bg)] border border-[var(--dw-border)] p-3 text-xs text-[var(--dw-text)] focus:outline-none focus:border-[var(--dw-accent)]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] uppercase tracking-[0.16em] text-[var(--dw-text-muted)] block">
                  Street Address
                </label>
                <input
                  type="text"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  required
                  className="w-full bg-[var(--dw-bg)] border border-[var(--dw-border)] p-3 text-xs text-[var(--dw-text)] focus:outline-none focus:border-[var(--dw-accent)]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] uppercase tracking-[0.16em] text-[var(--dw-text-muted)] block">
                    City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                    className="w-full bg-[var(--dw-bg)] border border-[var(--dw-border)] p-3 text-xs text-[var(--dw-text)] focus:outline-none focus:border-[var(--dw-accent)]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] uppercase tracking-[0.16em] text-[var(--dw-text-muted)] block">
                    State
                  </label>
                  <select
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full bg-[var(--dw-bg)] border border-[var(--dw-border)] p-3 text-xs text-[var(--dw-text)] focus:outline-none focus:border-[var(--dw-accent)]"
                  >
                    <option value="Lagos State">Lagos State</option>
                    <option value="Abuja (FCT)">Abuja (FCT)</option>
                    <option value="Rivers State">Rivers State</option>
                    <option value="Oyo State">Oyo State</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] uppercase tracking-[0.16em] text-[var(--dw-text-muted)] block">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="w-full bg-[var(--dw-bg)] border border-[var(--dw-border)] p-3 text-xs text-[var(--dw-text)] focus:outline-none focus:border-[var(--dw-accent)]"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-6 py-3.5 bg-[var(--dw-text)] text-[var(--dw-bg)] text-[11px] uppercase tracking-[0.2em] font-semibold flex items-center gap-2 hover:opacity-90"
                >
                  <span>Continue to Delivery</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="bg-[var(--dw-surface)] p-6 sm:p-8 border border-[var(--dw-border)] space-y-5">
              <h2 className="font-serif text-2xl text-[var(--dw-text)] pb-3 border-b border-[var(--dw-border)]">
                Delivery &amp; Studio Pickup
              </h2>

              <div className="space-y-3">
                {[
                  {
                    id: 'pickup' as ShippingOption,
                    title: 'Ikoyi Atelier Studio Pickup',
                    subtitle: 'Collect & try on at 14 Alexander Avenue, Ikoyi (Tue–Sat)',
                    fee: 'FREE'
                  },
                  {
                    id: 'express' as ShippingOption,
                    title: 'Lagos Priority Atelier Courier',
                    subtitle: 'Garment-bag courier across Lagos · 1–2 business days',
                    fee: qualifiesFreeCourier ? 'FREE' : '₦5,000'
                  },
                  {
                    id: 'standard' as ShippingOption,
                    title: 'Nationwide Express Air Cargo',
                    subtitle: 'Insured door-to-door across Nigeria · 2–4 business days',
                    fee: qualifiesFreeCourier ? 'FREE' : '₦8,000'
                  }
                ].map((opt) => (
                  <label
                    key={opt.id}
                    className={`p-4 border flex items-center justify-between gap-4 cursor-pointer transition-colors ${
                      shippingMethod === opt.id
                        ? 'border-[var(--dw-accent)] bg-[var(--dw-surface-subtle)]'
                        : 'border-[var(--dw-border)]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="shipping"
                        checked={shippingMethod === opt.id}
                        onChange={() => setShippingMethod(opt.id)}
                        className="mt-1 accent-[var(--dw-accent)]"
                      />
                      <div>
                        <div className="font-medium text-xs text-[var(--dw-text)]">
                          {opt.title}
                        </div>
                        <div className="text-[11px] text-[var(--dw-text-muted)] mt-0.5">
                          {opt.subtitle}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-medium tabular-nums text-[var(--dw-text)] shrink-0">
                      {opt.fee}
                    </span>
                  </label>
                ))}
              </div>

              <div className="pt-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs text-[var(--dw-text-muted)] hover:text-[var(--dw-text)]"
                >
                  &larr; Back to Details
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-6 py-3.5 bg-[var(--dw-text)] text-[var(--dw-bg)] text-[11px] uppercase tracking-[0.2em] font-semibold flex items-center gap-2 hover:opacity-90"
                >
                  <span>Continue to Review</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="bg-[var(--dw-surface)] p-6 sm:p-8 border border-[var(--dw-border)] space-y-6">
              <h2 className="font-serif text-2xl text-[var(--dw-text)] pb-3 border-b border-[var(--dw-border)]">
                Review &amp; Demo Confirmation
              </h2>

              <div className="p-4 bg-[var(--dw-surface-subtle)] border border-[var(--dw-border)] space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--dw-accent)]">
                  <Lock className="w-4 h-4" />
                  <span>Demo Order Mode — No Real Payment Processed</span>
                </div>
                <p className="text-xs text-[var(--dw-text-muted)] leading-relaxed">
                  No card details or live financial charges are collected on this storefront demonstration. Submitting verifies stock and calculates all Naira totals on the server before persisting your order to the database.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1">
                  <span className="uppercase tracking-[0.16em] text-[10px] text-[var(--dw-text-muted)] block">
                    Recipient &amp; Address
                  </span>
                  <p className="text-[var(--dw-text)] leading-relaxed">
                    {fullName}
                    <br />
                    {shippingMethod === 'pickup' ? 'Ikoyi Studio Pickup · 14 Alexander Ave' : `${street}, ${city}, ${stateName}`}
                    <br />
                    {phone}
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="uppercase tracking-[0.16em] text-[10px] text-[var(--dw-text-muted)] block">
                    Fulfillment Method
                  </span>
                  <p className="text-[var(--dw-text)]">{deliveryLabel}</p>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-xs text-[var(--dw-text-muted)] hover:text-[var(--dw-text)]"
                >
                  &larr; Back to Delivery
                </button>

                <button
                  type="button"
                  onClick={handleAuthorizeDemoPayment}
                  disabled={isSubmitting}
                  className="px-7 py-4 bg-[var(--dw-accent)] text-[var(--dw-accent-ink)] hover:bg-[var(--dw-accent-hover)] text-[11px] uppercase tracking-[0.2em] font-semibold transition-colors flex items-center gap-2.5 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Confirming Order...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Confirm Demo Order ({formatNaira(totalKobo)})</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-[var(--dw-surface)] p-6 sm:p-8 border border-[var(--dw-border)] space-y-6 lg:sticky lg:top-24">
          <h2 className="font-serif text-2xl text-[var(--dw-text)] pb-3 border-b border-[var(--dw-border)]">
            Pieces ({items.reduce((acc, i) => acc + i.quantity, 0)})
          </h2>

          <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.id} className="flex items-start gap-3.5 text-xs">
                <div className="w-14 h-18 bg-[var(--dw-surface-subtle)] overflow-hidden shrink-0">
                  <img
                    src={item.productImage}
                    alt={item.productName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-serif text-base text-[var(--dw-text)] truncate">
                    {item.productName}
                  </h3>
                  <div className="text-[11px] text-[var(--dw-text-muted)]">
                    {item.colorName} · Size {item.size} · Qty {item.quantity}
                  </div>
                  {item.customization && (
                    <div className="text-[11px] text-[var(--dw-accent)] mt-0.5 truncate">
                      Custom: &ldquo;{item.customization.text}&rdquo; ({item.customization.placement.replace('-', ' ')})
                    </div>
                  )}
                </div>
                <span className="font-medium tabular-nums text-[var(--dw-text)] shrink-0">
                  {formatNaira(item.unitPriceKobo * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[var(--dw-border)] space-y-2.5 text-xs">
            <div className="flex items-center justify-between text-[var(--dw-text-muted)]">
              <span>Subtotal</span>
              <span className="tabular-nums text-[var(--dw-text)]">
                {formatNaira(subtotalKobo)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[var(--dw-text-muted)]">
              <span>Delivery</span>
              <span className="tabular-nums text-[var(--dw-text)]">
                {shippingKobo === 0 ? 'FREE' : formatNaira(shippingKobo)}
              </span>
            </div>
            <div className="pt-3 border-t border-[var(--dw-border)] flex items-center justify-between">
              <span className="font-serif text-xl text-[var(--dw-text)]">Total</span>
              <span className="text-2xl font-medium text-[var(--dw-accent)] tabular-nums">
                {formatNaira(totalKobo)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
