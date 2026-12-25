export const COOK_DURATION_MS = 10_000;
export const MAX_BOTS = 20;
export const EVENT_LOG_MAX_ENTRIES = 100;

export type CustomerTier = 'NORMAL' | 'VIP';
export type OrderStatus = 'PENDING' | 'COMPLETE' | 'CANCELLED';
export type BotStatus = 'IDLE' | 'COOKING';
export type UserRole = 'CUSTOMER' | 'MANAGER';

export interface OrderItem {
  id: string;
  name: string;
  unitPrice: number; // RM
  quantity: number;
}

export interface Order {
  orderNumber: number; // strictly increasing: 1, 2, 3, ...
  customerId: string;
  customerName: string;
  customerTier: CustomerTier;
  items: OrderItem[];
  totalAmount: number;
  notes?: string;
  status: OrderStatus;
  assignedBotId: number | null; // non-null iff status === 'PENDING' and currently cooking
  createdAt: number; // epoch ms
  completedAt: number | null; // exact bot.startedAt + bot.durationMs when COMPLETE
  cancelledAt: number | null; // epoch ms when CANCELLED
}

export interface Bot {
  id: number; // strictly increasing: 1, 2, 3, ...
  status: BotStatus;
  currentOrderId: number | null; // equals order.orderNumber when COOKING
  startedAt: number | null; // epoch ms when current order pickup began
  durationMs: number; // COOK_DURATION_MS (10_000)
}

export interface EventLogEntry {
  id: string;
  timestamp: number; // formatted as HH:MM:SS in UI
  message: string; // e.g. "Bot #1 picked up VIP Order #2 - Status: COOKING"
}

export interface WorldState {
  version: number; // incremented on every state mutation
  nextOrderNumber: number; // starts at 1
  nextBotId: number; // starts at 1
  orders: Order[];
  bots: Bot[];
  eventLog: EventLogEntry[]; // bounded ring buffer (latest 100 entries)
}

export type Clock = () => number;

export interface CreateOrderInput {
  customerId: string;
  customerName: string;
  customerTier: CustomerTier;
  items: OrderItem[];
  totalAmount: number;
  notes?: string;
}

export type MenuCategory = 'Burgers' | 'Breakfast' | 'Sides' | 'Drinks';

export type FoodVisualKey =
  | 'burger-classic'
  | 'burger-chicken'
  | 'burger-double'
  | 'breakfast-muffin'
  | 'breakfast-hashbrown'
  | 'breakfast-pancakes'
  | 'side-fries'
  | 'side-nuggets'
  | 'side-corn'
  | 'drink-iced-tea'
  | 'drink-coffee'
  | 'drink-cola'
  | 'drink-orange-juice';

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number; // RM
  description: string;
  visualKey: FoodVisualKey;
  popular?: boolean;
}

export interface CartItem {
  menuItemId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  visualKey: FoodVisualKey;
}

export type PaymentMethodId = 'card' | 'ewallet' | 'duitnow';

export interface PaymentMethodOption {
  id: PaymentMethodId;
  label: string;
  subtitle: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  password: string; // Mock-only demo credential (no real backend/auth)
  role: UserRole;
  tier: CustomerTier;
  isSeeded: boolean;
}

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  tier: CustomerTier;
  isSeeded: boolean;
}

export type DatePreset = 'ALL' | 'LAST_15M' | 'TODAY' | 'CUSTOM';
export type SortDirection = 'NEWEST' | 'OLDEST';

export interface OrderFilterOptions {
  datePreset?: DatePreset;
  fromTimestamp?: number | null;
  toTimestamp?: number | null;
  status?: 'ALL' | OrderStatus;
  tier?: 'ALL' | CustomerTier;
  sort?: SortDirection;
}

export interface DashboardKpis {
  totalBots: number;
  cookingBots: number;
  idleBots: number;
  pendingOrders: number;
  pendingVipOrders: number;
  pendingNormalOrders: number;
  completedOrders: number;
  cancelledOrders: number;
}
