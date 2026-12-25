import { cancelOrder as engineCancelOrder, createOrder as engineCreateOrder } from '../engine/orderEngine';
import { filterOrders } from '../engine/selectors';
import type {
  CreateOrderInput,
  CustomerTier,
  Order,
  OrderFilterOptions,
  PaymentMethodId,
  PaymentMethodOption,
} from '../engine/types';
import { PAYMENT_METHODS, QUICK_DEMO_ORDERS } from '../mocks/payments.mock';
import { mutateWorldState, readWorldState } from '../store/syncStore';
import { getNow, getServiceConfig, waitLatency } from './serviceConfig';

export interface MockPaymentResult {
  order: Order;
  method: PaymentMethodId;
  transactionRef: string;
  paidAt: number;
}

export interface CancelOrderResult {
  cancelled: boolean;
  reason?: string;
}

export const orderApi = {
  listPaymentMethods(): PaymentMethodOption[] {
    return PAYMENT_METHODS.map((m) => ({ ...m }));
  },

  async listOrders(filters?: OrderFilterOptions): Promise<Order[]> {
    const state = readWorldState();
    const list = filters ? filterOrders(state.orders, filters, getNow()) : [...state.orders];
    return list.map((order) => ({
      ...order,
      items: order.items.map((item) => ({ ...item })),
    }));
  },

  async createOrder(payload: CreateOrderInput): Promise<Order> {
    const now = getNow();
    return mutateWorldState((current) => {
      const { state, order } = engineCreateOrder(current, payload, now);
      return { state, result: order };
    });
  },

  async createQuickDemoOrder(tier: CustomerTier): Promise<Order> {
    const preset = QUICK_DEMO_ORDERS[tier];
    return orderApi.createOrder({
      customerId: preset.customerId,
      customerName: preset.customerName,
      customerTier: preset.customerTier,
      items: preset.items.map((item) => ({ ...item })),
      totalAmount: preset.totalAmount,
      notes: preset.notes,
    });
  },

  async processMockPayment(
    orderDraft: CreateOrderInput,
    method: PaymentMethodId
  ): Promise<MockPaymentResult> {
    await waitLatency(getServiceConfig().paymentLatencyMs);
    const paidAt = getNow();
    const order = await mutateWorldState((current) => {
      const { state, order: created } = engineCreateOrder(current, orderDraft, paidAt);
      return { state, result: created };
    });
    const transactionRef = `FM-${String(order.orderNumber).padStart(4, '0')}-${method.toUpperCase()}`;
    return {
      order,
      method,
      transactionRef,
      paidAt,
    };
  },

  async cancelOrder(orderNumber: number): Promise<CancelOrderResult> {
    const now = getNow();
    return mutateWorldState((current) => {
      const outcome = engineCancelOrder(current, orderNumber, now);
      return {
        state: outcome.state,
        result: {
          cancelled: outcome.cancelled,
          reason: outcome.reason,
        },
      };
    });
  },
};
