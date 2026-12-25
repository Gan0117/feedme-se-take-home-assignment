import { Check } from 'lucide-react';

interface CheckoutStepperProps {
  currentStep: 1 | 2 | 3;
}

const STEPS = [
  { step: 1 as const, label: 'Cart' },
  { step: 2 as const, label: 'Checkout' },
  { step: 3 as const, label: 'Payment' },
];

export function CheckoutStepper({ currentStep }: CheckoutStepperProps) {
  return (
    <nav aria-label="Checkout progress" className="mb-7 max-w-2xl mx-auto">
      <ol className="flex items-center gap-2 sm:gap-4">
        {STEPS.map((item, idx) => {
          const isCompleted = item.step < currentStep;
          const isActive = item.step === currentStep;
          return (
            <li key={item.step} className="flex flex-1 items-center gap-2 sm:gap-3 last:flex-none">
              <div className="flex items-center gap-2 shrink-0">
                <span
                  aria-current={isActive ? 'step' : undefined}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-extrabold tabular-nums transition-colors ${
                    isActive
                      ? 'border-ink-primary bg-brand-gold text-ink-primary shadow-xs'
                      : isCompleted
                        ? 'border-status-complete-border bg-status-complete-bg text-status-complete-ink'
                        : 'border-border-subtle bg-surface-muted text-ink-secondary'
                  }`}
                >
                  {isCompleted ? <Check className="h-4 w-4" aria-hidden="true" /> : item.step}
                </span>
                <span
                  className={`text-xs sm:text-sm font-bold whitespace-nowrap ${
                    isActive ? 'text-ink-primary' : isCompleted ? 'text-status-complete-ink' : 'text-ink-secondary'
                  }`}
                >
                  {item.label}
                </span>
              </div>
              {idx < STEPS.length - 1 && (
                <div
                  className={`h-0.5 flex-1 min-w-4 rounded-full transition-colors ${
                    item.step < currentStep ? 'bg-status-complete-border' : 'bg-border-subtle'
                  }`}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
