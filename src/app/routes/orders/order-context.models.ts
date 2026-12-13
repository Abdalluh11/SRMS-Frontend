export type OrderSource = 'cashier' | 'session' | 'online';

export interface OrderContext {
  branchId: number | null;
  source: OrderSource;
  userId: string | null;
}

export interface PaymentMethod {
  id: number | string;
  name: string;
  code?: string | null;
  isActive?: boolean;
}

export type PaymentMethodResponse = PaymentMethod[] | { data?: PaymentMethod[]; Data?: PaymentMethod[]; items?: PaymentMethod[]; Items?: PaymentMethod[] };
