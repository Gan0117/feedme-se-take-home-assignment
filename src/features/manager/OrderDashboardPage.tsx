import { useCallback, useMemo, useState } from 'react';
import { Button } from '../../components/Button';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { EmptyState } from '../../components/EmptyState';
import { EmptySearchSvg } from '../../components/icons/EmptyStateSvgs';
import { useToast, useWorldState } from '../../context';
import { filterOrders } from '../../engine/selectors';
import type { Order, OrderFilterOptions } from '../../engine/types';
import { orderApi } from '../../services';
import { OrderFilterToolbar } from './OrderFilterToolbar';
import { OrderTable } from './OrderTable';

const DEFAULT_FILTERS: Required<OrderFilterOptions> = {
  datePreset: 'ALL',
  fromTimestamp: null,
  toTimestamp: null,
  status: 'ALL',
  tier: 'ALL',
  sort: 'NEWEST',
};

export function OrderDashboardPage() {
  const { worldState, now, announce } = useWorldState();
  const { pushToast } = useToast();

  const [filters, setFilters] = useState<Required<OrderFilterOptions>>(DEFAULT_FILTERS);
  const [confirmingQueuedId, setConfirmingQueuedId] = useState<number | null>(null);
  const [cookingRejectTarget, setCookingRejectTarget] = useState<Order | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const filteredOrders = useMemo(
    () => filterOrders(worldState.orders, filters, now),
    [worldState.orders, filters, now]
  );

  const hasActiveFilters =
    filters.datePreset !== 'ALL' ||
    filters.status !== 'ALL' ||
    filters.tier !== 'ALL' ||
    filters.sort !== 'NEWEST';

  const handleCancelQueuedReject = useCallback(() => {
    setConfirmingQueuedId(null);
  }, []);

  const handleCancelCookingReject = useCallback(() => {
    setCookingRejectTarget(null);
  }, []);

  const executeReject = async (orderNumber: number) => {
    setIsBusy(true);
    try {
      const outcome = await orderApi.cancelOrder(orderNumber);
      if (outcome.cancelled) {
        pushToast(`Order #${orderNumber} marked CANCELLED`, 'info');
        announce(`Order number ${orderNumber} rejected and cancelled`);
      } else {
        pushToast(outcome.reason ?? `Order #${orderNumber} could not be cancelled`, 'error');
      }
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to reject order', 'error');
    } finally {
      setIsBusy(false);
      setConfirmingQueuedId(null);
      setCookingRejectTarget(null);
    }
  };

  const handleRequestReject = (order: Order) => {
    if (order.status !== 'PENDING') {
      return;
    }
    if (order.assignedBotId !== null) {
      setConfirmingQueuedId(null);
      setCookingRejectTarget(order);
    } else {
      setCookingRejectTarget(null);
      setConfirmingQueuedId(order.orderNumber);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink-primary">
          Order Dashboard
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Inspect all customer and walk-in orders, filter by time/status/tier, and reject active
          PENDING orders when needed.
        </p>
      </div>

      <OrderFilterToolbar
        filters={filters}
        onChange={setFilters}
        onClear={() => setFilters(DEFAULT_FILTERS)}
        shownCount={filteredOrders.length}
        totalCount={worldState.orders.length}
        hasActiveFilters={hasActiveFilters}
      />

      {filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-border-subtle bg-surface-canvas">
          <EmptyState
            illustration={<EmptySearchSvg />}
            title={
              worldState.orders.length === 0
                ? 'No orders yet'
                : 'No orders match these filters'
            }
            description={
              worldState.orders.length === 0
                ? 'Orders placed from Customer tabs or Manager quick triggers will appear here live.'
                : 'Adjust date range, status, or customer tier filters to view more orders.'
            }
            action={
              hasActiveFilters ? (
                <Button variant="secondary" onClick={() => setFilters(DEFAULT_FILTERS)}>
                  Clear Filters
                </Button>
              ) : undefined
            }
          />
        </div>
      ) : (
        <OrderTable
          orders={filteredOrders}
          worldState={worldState}
          now={now}
          confirmingQueuedOrderId={confirmingQueuedId}
          onRequestReject={handleRequestReject}
          onConfirmQueuedReject={(orderNumber) => void executeReject(orderNumber)}
          onCancelQueuedReject={handleCancelQueuedReject}
          isBusy={isBusy}
        />
      )}

      {/* Confirmation dialog strictly for rejecting actively cooking PENDING orders */}
      <ConfirmDialog
        open={cookingRejectTarget !== null}
        title={
          cookingRejectTarget ? `Reject Cooking Order #${cookingRejectTarget.orderNumber}?` : ''
        }
        description={
          cookingRejectTarget
            ? `Bot #${cookingRejectTarget.assignedBotId} is currently cooking this order. Rejecting it will abort cooking immediately, mark Order #${cookingRejectTarget.orderNumber} as CANCELLED, and assign Bot #${cookingRejectTarget.assignedBotId} to the next queued order (or set it IDLE).`
            : ''
        }
        confirmLabel="Reject Order"
        cancelLabel="Keep Cooking"
        isBusy={isBusy}
        onConfirm={() => {
          if (cookingRejectTarget) {
            void executeReject(cookingRejectTarget.orderNumber);
          }
        }}
        onCancel={handleCancelCookingReject}
      />
    </main>
  );
}
