import React from 'react';
import { ArrowLeft, Printer } from 'lucide-react';
import { Order } from '../../types/store';
import { formatNaira } from '../../data/mockData';

interface OrderDetailScreenProps {
  order: Order;
  onBack: () => void;
}

export const OrderDetailScreen: React.FC<OrderDetailScreenProps> = ({
  order,
  onBack
}) => {
  const isDelivered = order.status === 'delivered';
  const isProcessing = order.status === 'processing' || order.status === 'dispatched';

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs text-[var(--dw-text-muted)] hover:text-[var(--dw-text)] transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Order History</span>
      </button>

      <div className="p-6 sm:p-8 bg-[var(--dw-surface)] border border-[var(--dw-border)] space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 border-b border-[var(--dw-border)] gap-3">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-serif text-2xl sm:text-3xl text-[var(--dw-text)] tabular-nums">
                {order.orderReference}
              </h1>
              <span className="text-[11px] uppercase tracking-[0.18em] font-medium text-[var(--dw-accent)]">
                {order.status}
              </span>
            </div>
            <div className="text-xs text-[var(--dw-text-muted)] mt-1">
              Recorded: {order.createdAt}
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 border border-[var(--dw-border)] text-xs text-[var(--dw-text)] hover:border-[var(--dw-text)] transition-colors self-start sm:self-auto"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Receipt</span>
          </button>
        </div>

        {/* Fulfillment Progress */}
        <div className="space-y-3">
          <span className="text-[11px] uppercase tracking-[0.18em] text-[var(--dw-text-muted)] block">
            Fulfillment Progress
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
            <div className="p-3 bg-[var(--dw-surface-subtle)] border border-[var(--dw-accent)] text-[var(--dw-accent)] font-medium">
              1. Ordered
            </div>
            <div className="p-3 bg-[var(--dw-surface-subtle)] border border-[var(--dw-accent)] text-[var(--dw-accent)] font-medium">
              2. Atelier Prep
            </div>
            <div
              className={`p-3 border ${
                isDelivered || isProcessing
                  ? 'bg-[var(--dw-surface-subtle)] border-[var(--dw-accent)] text-[var(--dw-accent)] font-medium'
                  : 'bg-[var(--dw-bg)] border-[var(--dw-border)] text-[var(--dw-text-muted)]'
              }`}
            >
              3. Dispatched / Ready
            </div>
            <div
              className={`p-3 border ${
                isDelivered
                  ? 'bg-[var(--dw-surface-subtle)] border-[var(--dw-accent)] text-[var(--dw-accent)] font-medium'
                  : 'bg-[var(--dw-bg)] border-[var(--dw-border)] text-[var(--dw-text-muted)]'
              }`}
            >
              4. Completed
            </div>
          </div>
        </div>

        {/* Items */}
        <div className="space-y-3">
          <span className="text-[11px] uppercase tracking-[0.18em] text-[var(--dw-text-muted)] block">
            Purchased Pieces ({order.items.length})
          </span>
          <div className="divide-y divide-[var(--dw-border)]">
            {order.items.map((item) => (
              <div key={item.id} className="py-4 flex items-start justify-between gap-4 text-xs">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-18 bg-[var(--dw-surface-subtle)] overflow-hidden shrink-0">
                    <img src={item.image} alt={item.productName} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h2 className="font-serif text-lg text-[var(--dw-text)]">
                      {item.productName}
                    </h2>
                    <div className="text-[11px] text-[var(--dw-text-muted)] mt-0.5 tabular-nums">
                      {item.colorName} · Size {item.size} · {formatNaira(item.priceAtPurchaseKobo)} &times; {item.quantity}
                    </div>
                    {item.customization && (
                      <div className="text-[11px] text-[var(--dw-accent)] mt-1">
                        Custom: &ldquo;{item.customization.text}&rdquo; ({item.customization.placement.replace('-', ' ')} · {item.customization.fontStyle} · {item.customization.inkColorName})
                      </div>
                    )}
                  </div>
                </div>
                <span className="font-medium tabular-nums text-sm text-[var(--dw-text)] shrink-0">
                  {formatNaira(item.subtotalKobo)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="pt-5 border-t border-[var(--dw-border)] grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
          <div className="space-y-1.5">
            <span className="text-[10px] uppercase tracking-[0.18em] text-[var(--dw-text-muted)] block">
              Fulfillment Destination
            </span>
            <div className="text-[var(--dw-text)] leading-relaxed">
              <strong className="font-medium">{order.shippingAddress.fullName}</strong>
              <br />
              {order.shippingAddress.street}
              <br />
              {order.shippingAddress.city}, {order.shippingAddress.state}
              <br />
              {order.shippingAddress.country} · {order.shippingAddress.phone}
            </div>
            <div className="text-[11px] text-[var(--dw-text-muted)] pt-1">
              Method: {order.deliveryMethod}
            </div>
          </div>

          <div className="space-y-2 sm:text-right">
            <div className="flex items-center justify-between text-[var(--dw-text-muted)]">
              <span>Subtotal</span>
              <span className="tabular-nums text-[var(--dw-text)]">{formatNaira(order.subtotalKobo)}</span>
            </div>
            <div className="flex items-center justify-between text-[var(--dw-text-muted)]">
              <span>Delivery</span>
              <span className="tabular-nums text-[var(--dw-text)]">
                {order.shippingKobo === 0 ? 'FREE' : formatNaira(order.shippingKobo)}
              </span>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-[var(--dw-border)]">
              <span className="font-serif text-lg text-[var(--dw-text)]">Total</span>
              <span className="text-2xl font-medium text-[var(--dw-accent)] tabular-nums">
                {formatNaira(order.totalKobo)}
              </span>
            </div>
            <div className="text-[11px] text-[var(--dw-text-muted)] pt-1">
              {order.paymentMethod}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
