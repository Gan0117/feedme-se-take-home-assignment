import { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { Button } from '../../components/Button';
import { DualToneRibbon } from '../../components/DualToneRibbon';
import { EmptyState } from '../../components/EmptyState';
import { EmptySearchSvg } from '../../components/icons/EmptyStateSvgs';
import { useAuth, useCart } from '../../context';
import type { MenuCategory, MenuItem } from '../../engine/types';
import { menuApi } from '../../services';
import { FloatingCartPill } from './FloatingCartPill';
import { ProductCard } from './ProductCard';
import { VipPriorityBanner } from './VipPriorityBanner';

export function MenuPage() {
  const { session } = useAuth();
  const { items: cartItems, totalQuantity, total, addItem, updateQuantity } = useCart();

  const categories = useMemo(() => menuApi.getCategories(), []);
  const [activeCategory, setActiveCategory] = useState<'ALL' | MenuCategory>('ALL');
  const [search, setSearch] = useState('');
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    void menuApi
      .listMenuItems({ category: activeCategory, search })
      .then((results) => {
        if (!cancelled) {
          setMenuItems(results);
          setIsLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [activeCategory, search]);

  const quantityMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of cartItems) {
      map.set(entry.menuItemId, entry.quantity);
    }
    return map;
  }, [cartItems]);

  const groupedItems = useMemo(() => {
    const groups = new Map<MenuCategory, MenuItem[]>();
    for (const category of categories) {
      const matching = menuItems.filter((item) => item.category === category);
      if (matching.length > 0) {
        groups.set(category, matching);
      }
    }
    return groups;
  }, [categories, menuItems]);

  const customerTier = session?.tier ?? 'NORMAL';

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 pb-28">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-primary">
            Order Menu
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Pick your favorites — every order is cooked fresh in 10.0s by our automated bots.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-80">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search burgers, fries, drinks..."
            aria-label="Search menu items"
            className="w-full rounded-full border border-border-subtle bg-surface-muted/50 py-2.5 pl-10 pr-9 text-sm text-ink-primary placeholder:text-ink-secondary/70 transition-colors hover:border-ink-primary/35 focus:border-ink-primary focus:bg-surface-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-1"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-ink-secondary hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* VIP --EXTEND--> Customer banner */}
      {customerTier === 'VIP' && <VipPriorityBanner className="mb-5" />}

      {/* Horizontal-scrollable Category Filter Chips */}
      <div
        className="mb-7 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
        role="group"
        aria-label="Filter menu by category"
      >
        {(['ALL', ...categories] as const).map((category) => {
          const active = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveCategory(category)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-bold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 ${
                active
                  ? 'border border-ink-primary bg-brand-gold text-ink-primary shadow-xs'
                  : 'border border-border-subtle bg-surface-canvas text-ink-secondary hover:border-ink-primary/35 hover:bg-surface-warm/60 hover:text-ink-primary'
              }`}
            >
              {category === 'ALL' ? 'All Items' : category}
            </button>
          );
        })}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((skeleton) => (
            <div
              key={skeleton}
              className="h-64 rounded-2xl border border-border-subtle bg-surface-muted motion-safe:animate-pulse"
              aria-hidden="true"
            />
          ))}
        </div>
      ) : menuItems.length === 0 ? (
        <div className="rounded-2xl border border-border-subtle bg-surface-canvas">
          <EmptyState
            illustration={<EmptySearchSvg />}
            title="No menu items match"
            description="Try a different keyword or reset category filters to browse the full menu."
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setSearch('');
                  setActiveCategory('ALL');
                }}
              >
                Clear Filters
              </Button>
            }
          />
        </div>
      ) : (
        <div className="space-y-9">
          {Array.from(groupedItems.entries()).map(([category, items]) => (
            <section key={category}>
              <DualToneRibbon title={category} count={items.length} className="mb-4" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {items.map((item) => (
                  <ProductCard
                    key={item.id}
                    item={item}
                    quantity={quantityMap.get(item.id) ?? 0}
                    onAdd={addItem}
                    onUpdateQuantity={updateQuantity}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <FloatingCartPill totalQuantity={totalQuantity} totalAmount={total} />
    </main>
  );
}
