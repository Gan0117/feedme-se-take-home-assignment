import { useEffect, useRef } from 'react';
import { Button } from '../../components/Button';

interface RejectOrderPopoverProps {
  orderNumber: number;
  onConfirm: () => void;
  onCancel: () => void;
  isBusy: boolean;
}

/**
 * Lightweight inline confirm popover for rejecting queued PENDING orders.
 */
export function RejectOrderPopover({
  orderNumber,
  onConfirm,
  onCancel,
  isBusy,
}: RejectOrderPopoverProps) {
  const cancelRef = useRef<HTMLButtonElement | null>(null);
  const onCancelRef = useRef(onCancel);

  onCancelRef.current = onCancel;

  useEffect(() => {
    cancelRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCancelRef.current();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  return (
    <div
      role="dialog"
      aria-label={`Confirm rejecting Order #${orderNumber}`}
      className="inline-flex flex-wrap items-center justify-end gap-2 rounded-xl border border-brand-red/40 bg-status-cancelled-bg px-3 py-1.5"
    >
      <span className="text-xs font-bold text-status-cancelled-ink">
        Remove Order #{orderNumber}?
      </span>
      <button
        ref={cancelRef}
        type="button"
        disabled={isBusy}
        onClick={onCancel}
        className="rounded-full border border-border-strong bg-surface-canvas px-2.5 py-1 text-xs font-bold text-ink-primary hover:bg-surface-warm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red"
      >
        Cancel
      </button>
      <Button
        variant="destructive"
        size="sm"
        disabled={isBusy}
        onClick={onConfirm}
        className="px-3 py-1 text-xs"
      >
        Confirm Reject
      </Button>
    </div>
  );
}
