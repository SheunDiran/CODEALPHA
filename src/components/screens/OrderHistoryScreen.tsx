import React from 'react';
import { Package, ChevronRight, ArrowRight, Lock } from 'lucide-react';
import { Order, ScreenId } from '../../types/store';
import { formatNaira } from '../../data/mockData';

interface OrderHistoryScreenProps {
  orders: Order[];
  isLoggedIn: boolean;
  onSelectOrder: (order: Order) => void;
  onNavigate: (screen: ScreenId) => void;
}

export const OrderHistoryScreen: React.FC<OrderHistoryScreenProps> = ({
  orders,
  isLoggedIn,
  onSelectOrder,
  onNavigate
}) => {
  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-10">
      <div className="space-y-2 border-b border-[var(--dw-border)] pb-6">
        <span className="text-[11px] uppercase tracking-[0.24em] text-[var(--dw-accent)]">
          Client Wardrobe
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl text-[var(--dw-text)]">
          Order History
        </h1>
        <p className="text-xs text-[var(--dw-text-muted)]">
          Review previous selections, studio pickup records, and itemized receipts.
        </p>
      </div>

      {!isLoggedIn && orders.length === 0 ? (
        <div className="py-20 text-center space-y-5 border border-[var(--dw-border)] bg-[var(--dw-surface)] p-8 max-w-xl mx-auto">
          <Lock className="w-9 h-9 mx-auto text-[var(--dw-text-muted)] stroke-[1.3]" />
          <p className="font-serif italic text-3xl text-[var(--dw-text)]">
            Sign in to view your account orders
          </p>
          <p className="text-xs text-[var(--dw-text-muted)] leading-relaxed max-w-sm mx-auto">
            Order history is protected per client account. Sign in to access your past orders and pickup details.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="px-6 py-3.5 bg-[var(--dw-text)] text-[var(--dw-bg)] text-[11px] uppercase tracking-[0.2em] font-semibold inline-flex items-center gap-2 hover:opacity-90"
          >
            <span>Sign In</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="py-20 text-center space-y-5 border border-[var(--dw-border)] bg-[var(--dw-surface)] p-8 max-w-xl mx-auto">
          <Package className="w-9 h-9 mx-auto text-[var(--dw-text-muted)] stroke-[1.3]" />
          <p className="font-serif italic text-3xl text-[var(--dw-text)]">
            No orders recorded yet
          </p>
          <p className="text-xs text-[var(--dw-text-muted)] leading-relaxed max-w-sm mx-auto">
            Completed orders will appear here with itemized garment details and fulfillment status.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="px-6 py-3.5 bg-[var(--dw-text)] text-[var(--dw-bg)] text-[11px] uppercase tracking-[0.2em] font-semibold inline-flex items-center gap-2 hover:opacity-90"
          >
            <span>Explore Collection</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <button
              key={order.id}
              type="button"
              onClick={() => {
                onSelectOrder(order);
                onNavigate('order-detail');
              }}
              className="w-full text-left p-5 sm:p-6 bg-[var(--dw-surface)] border border-[var(--dw-border)] hover:border-[var(--dw-accent)] transition-colors space-y-4 block"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--dw-border)]">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold tabular-nums text-[var(--dw-text)]">
                    {order.orderReference}
                  </span>
                  <span className="text-xs text-[var(--dw-text-muted)]">
                    · {order.createdAt}
                  </span>
                </div>

                <span className="text-[11px] uppercase tracking-[0.18em] font-medium text-[var(--dw-accent)]">
                  {order.status}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="flex -space-x-2.5 overflow-hidden">
                    {order.items.slice(0, 3).map((item) => (
                      <div
                        key={item.id}
                        className="w-12 h-16 bg-[var(--dw-surface-subtle)] border-2 border-[var(--dw-surface)] overflow-hidden"
                      >
                        <img src={item.image} alt={item.productName} className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                  <div className="text-xs text-[var(--dw-text-muted)]">
                    <span className="text-[var(--dw-text)] font-medium">
                      {order.itemCount} {order.itemCount === 1 ? 'Piece' : 'Pieces'}
                    </span>
                    <span className="block text-[11px] truncate max-w-xs mt-0.5">
                      {order.items.map((i) => i.productName).join(', ')}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-[10px] text-[var(--dw-text-muted)] uppercase tracking-[0.16em] block">
                      Total
                    </span>
                    <span className="text-base font-medium text-[var(--dw-text)] tabular-nums">
                      {formatNaira(order.totalKobo)}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[var(--dw-text-muted)]" />
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
