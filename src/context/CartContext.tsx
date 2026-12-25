import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CartItem, MenuItem } from '../engine/types';
import { TAX_RATE } from '../mocks/payments.mock';
import { systemApi } from '../services';

interface CartContextValue {
  items: CartItem[];
  notes: string;
  subtotal: number;
  tax: number;
  total: number;
  totalQuantity: number;
  addItem: (item: MenuItem) => void;
  updateQuantity: (menuItemId: string, quantity: number) => void;
  removeItem: (menuItemId: string) => void;
  setNotes: (notes: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [notes, setNotesState] = useState<string>('');

  const addItem = useCallback((item: MenuItem) => {
    setItems((prev) => {
      const idx = prev.findIndex((entry) => entry.menuItemId === item.id);
      if (idx === -1) {
        return [
          ...prev,
          {
            menuItemId: item.id,
            name: item.name,
            unitPrice: item.price,
            quantity: 1,
            visualKey: item.visualKey,
          },
        ];
      }
      return prev.map((entry, i) =>
        i === idx ? { ...entry, quantity: entry.quantity + 1 } : entry
      );
    });
  }, []);

  const updateQuantity = useCallback((menuItemId: string, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((entry) => entry.menuItemId !== menuItemId);
      }
      return prev.map((entry) =>
        entry.menuItemId === menuItemId ? { ...entry, quantity } : entry
      );
    });
  }, []);

  const removeItem = useCallback((menuItemId: string) => {
    setItems((prev) => prev.filter((entry) => entry.menuItemId !== menuItemId));
  }, []);

  const setNotes = useCallback((nextNotes: string) => {
    setNotesState(nextNotes.slice(0, 160));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setNotesState('');
  }, []);

  // Cross-tab Reset Demo always clears in-memory customer cart immediately.
  useEffect(() => {
    const unsubscribe = systemApi.subscribeReset(() => {
      setItems([]);
      setNotesState('');
    });
    return () => {
      unsubscribe();
    };
  }, []);

  const { subtotal, tax, total, totalQuantity } = useMemo(() => {
    const sub = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const roundedSub = Number(sub.toFixed(2));
    const roundedTax = Number((roundedSub * TAX_RATE).toFixed(2));
    const roundedTotal = Number((roundedSub + roundedTax).toFixed(2));
    const qty = items.reduce((sum, item) => sum + item.quantity, 0);
    return {
      subtotal: roundedSub,
      tax: roundedTax,
      total: roundedTotal,
      totalQuantity: qty,
    };
  }, [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      notes,
      subtotal,
      tax,
      total,
      totalQuantity,
      addItem,
      updateQuantity,
      removeItem,
      setNotes,
      clearCart,
    }),
    [items, notes, subtotal, tax, total, totalQuantity, addItem, updateQuantity, removeItem, setNotes, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
