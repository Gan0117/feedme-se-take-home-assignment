import type { UserRole } from '../../engine/types';

interface RoleToggleProps {
  value: UserRole;
  onChange: (role: UserRole) => void;
  disabled?: boolean;
}

export function RoleToggle({ value, onChange, disabled = false }: RoleToggleProps) {
  const options: { role: UserRole; label: string }[] = [
    { role: 'CUSTOMER', label: 'Customer' },
    { role: 'MANAGER', label: 'Manager' },
  ];

  return (
    <div
      role="radiogroup"
      aria-label="Account role"
      className="grid grid-cols-2 rounded-full border border-border-subtle bg-surface-muted p-1 gap-1"
    >
      {options.map((opt) => {
        const active = value === opt.role;
        return (
          <button
            key={opt.role}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onChange(opt.role)}
            className={`rounded-full px-4 py-2 text-sm font-bold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-1 ${
              active
                ? 'border border-border-strong/80 bg-brand-gold text-ink-primary shadow-xs'
                : 'border border-transparent text-ink-secondary hover:text-ink-primary hover:bg-surface-canvas/60'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
