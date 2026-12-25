import type { CustomerTier, OrderItem, PaymentMethodOption } from '../engine/types';

export const PAYMENT_METHODS: PaymentMethodOption[] = [
  {
    id: 'card',
    label: 'Card •••• 5869',
    subtitle: 'Instant mock card authorization',
  },
  {
    id: 'ewallet',
    label: 'E-Wallet',
    subtitle: 'Fast balance deduction simulation',
  },
  {
    id: 'duitnow',
    label: 'DuitNow QR',
    subtitle: 'Instant QR payment confirmation',
  },
];

export interface QuickDemoOrderPreset {
  customerId: string;
  customerName: string;
  customerTier: CustomerTier;
  items: OrderItem[];
  totalAmount: number;
  notes: string;
}

export const QUICK_DEMO_ORDERS: Record<CustomerTier, QuickDemoOrderPreset> = {
  NORMAL: {
    customerId: 'walkin-normal',
    customerName: 'Walk-in Guest',
    customerTier: 'NORMAL',
    items: [
      { id: 'burger-classic', name: 'Classic Beef Burger', unitPrice: 12.9, quantity: 1 },
      { id: 'side-fries', name: 'Crinkle-Cut Fries', unitPrice: 6.5, quantity: 1 },
    ],
    totalAmount: 19.4,
    notes: 'Quick demo order (Manager control bar)',
  },
  VIP: {
    customerId: 'walkin-vip',
    customerName: 'Walk-in VIP Member',
    customerTier: 'VIP',
    items: [
      { id: 'burger-double', name: 'Double Cheddar Melt', unitPrice: 18.9, quantity: 1 },
      { id: 'drink-iced-tea', name: 'Iced Lemon Tea', unitPrice: 5.9, quantity: 1 },
    ],
    totalAmount: 24.8,
    notes: 'VIP priority quick demo order (Manager control bar)',
  },
};

export const TAX_RATE = 0.06; // 6% SST simulation
