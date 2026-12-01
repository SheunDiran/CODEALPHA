import React from 'react';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { Order, ScreenId } from '../../types/store';
import { formatNaira } from '../../data/mockData';

interface OrderConfirmationScreenProps {
  order: Order;
  onNavigate: (screen: ScreenId) => void;
  onSelectOrder: (order: Order) => void;
}

export const OrderConfirmationScreen: React.FC<OrderConfirmationScreenProps> = ({
  order,
  onNavigate,
  onSelectOrder
}) => {
  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-10">
      <div className="text-center space-y-3">
        <div className="w-12 h-12 rounded-full bg-[var(--dw-surface-subtle)] text-[var(--dw-accent)] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-7 h-7 stroke-[1.6]" />
        </div>
        <span className="text-[11px] uppercase tracking-[0.24em] text-[var(--dw-accent)] block">
          Order Recorded
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl text-[var(--dw-text)]">
          Thank you for choosing Diran Wears
        </h1>
        <p className="text-xs sm:text-sm text-[var(--dw-text-muted)] max-w-md mx-auto leading-relaxed">
          Your demonstration order has been saved to your local order history with complete garment details and Naira pricing.
        </p>
      </div>

      <div className="p-6 sm:p-8 bg-[var(--dw-surface)] border border-[var(--dw-border)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[var(--dw-border)] gap-2">
          <div>
            <span className="text-[10px] text-[var(--dw-text-muted)] uppercase tracking-[0.2em] block">
              Order Reference
            </span>
            <div className="text-lg font-semibold tabular-nums text-[var(--dw-text)] mt-0.5">
              {order.orderReference}
            </div>
          </div>
          <span className="text-[11px] uppercase tracking-[0.18em] font-medium text-[var(--dw-accent)]">
            Status: {order.status}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="p-3 bg-[var(--dw-surface-subtle)] border border-[var(--dw-accent)] text-[var(--dw-accent)] font-medium">
            1. Recorded
          </div>
          <div className="p-3 bg-[var(--dw-bg)] border border-[var(--dw-border)] text-[var(--dw-text-muted)]">
            2. Atelier Prep
          </div>
          <div className="p-3 bg-[var(--dw-bg)] border border-[var(--dw-border)] text-[var(--dw-text-muted)]">
            3. Ready / Dispatched
          </div>
        </div>

        <div className="space-y-3">
          <div className="text-xs uppercase tracking-[0.16em] text-[var(--dw-text-muted)]">
            Order Pieces ({order.items.length})
          </div>
          <div className="divide-y divide-[var(--dw-border)]">
            {order.items.map((item) => (
              <div key={item.id} className="py-3.5 flex items-start justify-between gap-4 text-xs">
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-16 bg-[var(--dw-surface-subtle)] overflow-hidden shrink-0">
                    <img src={item.image} alt={item.productName} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h2 className="font-serif text-base text-[var(--dw-text)]">
                      {item.productName}
                    </h2>
                    <div className="text-[11px] text-[var(--dw-text-muted)] mt-0.5">
                      {item.colorName} · Size {item.size} · Qty {item.quantity}
                    </div>
                    {item.customization && (
                      <div className="text-[11px] text-[var(--dw-accent)] mt-0.5">
                        Custom: &ldquo;{item.customization.text}&rdquo; ({item.customization.placement.replace('-', ' ')})
                      </div>
                    )}
                  </div>
                </div>
                <span className="font-medium tabular-nums text-[var(--dw-text)] shrink-0">
                  {formatNaira(item.subtotalKobo)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--dw-border)] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1">
            <span className="text-[var(--dw-text-muted)] uppercase tracking-[0.18em] text-[10px] block">
              Fulfillment Details
            </span>
            <div className="text-[var(--dw-text)] leading-relaxed">
              {order.shippingAddress.fullName}
              <br />
              {order.shippingAddress.street}
              <br />
              {order.shippingAddress.city}, {order.shippingAddress.state}
              <br />
              {order.shippingAddress.phone}
            </div>
          </div>

          <div className="space-y-1 sm:text-right">
            <span className="text-[var(--dw-text-muted)] uppercase tracking-[0.18em] text-[10px] block">
              Order Total
            </span>
            <div className="text-2xl font-medium text-[var(--dw-accent)] tabular-nums">
              {formatNaira(order.totalKobo)}
            </div>
            <div className="text-[11px] text-[var(--dw-text-muted)]">
              {order.deliveryMethod}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => {
            onSelectOrder(order);
            onNavigate('order-detail');
          }}
          className="w-full sm:w-auto px-7 py-3.5 bg-[var(--dw-text)] text-[var(--dw-bg)] text-[11px] uppercase tracking-[0.2em] font-semibold hover:opacity-90 flex items-center justify-center gap-2"
        >
          <span>View Order Detail</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onNavigate('shop')}
          className="w-full sm:w-auto px-7 py-3.5 border border-[var(--dw-border)] text-[11px] uppercase tracking-[0.2em] font-semibold text-[var(--dw-text)] hover:border-[var(--dw-text)] transition-colors"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
};
