import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

export type OrderSource = 'cashier' | 'session' | 'online';
export type PaymentOptionKind = 'bank' | 'pos' | 'delivery';

export interface PaymentOption {
  id: string;
  kind: PaymentOptionKind;
  name: string;
  bankId: number | null;
  posId: number | null;
  paymentMethodId: number | null;
  imageUrl: string | null;
  isDefault: boolean;
}

export interface SimulatedOrderPaymentRequest {
  source: OrderSource;
  items: Array<{ productId: number; productSizeId: number; quantity: number }>;
  payments: Array<{ optionId: string; amount: number }>;
}

export interface SimulatedOrderResult {
  orderId: number;
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  paymentStatus: string;
  isPaymentSimulated: boolean;
  simulationReference: string | null;
}

interface PaymentOptionsResponse {
  data?: PaymentOption[];
  Data?: PaymentOption[];
  succeeded?: boolean;
  Succeeded?: boolean;
  message?: string;
  Message?: string;
}

interface SimulatedOrderResultWire {
  orderId?: number;
  OrderId?: number;
  totalAmount?: number;
  TotalAmount?: number;
  paidAmount?: number;
  PaidAmount?: number;
  dueAmount?: number;
  DueAmount?: number;
  paymentStatus?: string;
  PaymentStatus?: string;
  isPaymentSimulated?: boolean;
  IsPaymentSimulated?: boolean;
  simulationReference?: string | null;
  SimulationReference?: string | null;
}

interface CreateOrderResponse {
  data?: SimulatedOrderResultWire[];
  Data?: SimulatedOrderResultWire[];
  succeeded?: boolean;
  Succeeded?: boolean;
  message?: string;
  Message?: string;
}

@Injectable({ providedIn: 'root' })
export class PaymentMethodService {
  private readonly http = inject(HttpClient);

  getPaymentOptions(source: OrderSource): Observable<PaymentOption[]> {
    return this.http
      .get<PaymentOptionsResponse>('/MenuOrder/PaymentOptions', { params: { source } })
      .pipe(map(response => response.data ?? response.Data ?? []));
  }

  simulateOrderPayment(request: SimulatedOrderPaymentRequest): Observable<SimulatedOrderResult> {
    return this.http.post<CreateOrderResponse>('/MenuOrder/SimulatePayment', request).pipe(
      map(response => {
        if (!(response.succeeded ?? response.Succeeded)) {
          throw new Error(response.message ?? response.Message ?? 'تعذّر حفظ الطلب.');
        }
        const result = (response.data ?? response.Data)?.[0];
        if (!result) {
          throw new Error('لم تُعِد الخادم نتيجة حفظ الطلب.');
        }

        return {
          orderId: result.orderId ?? result.OrderId ?? 0,
          totalAmount: result.totalAmount ?? result.TotalAmount ?? 0,
          paidAmount: result.paidAmount ?? result.PaidAmount ?? 0,
          dueAmount: result.dueAmount ?? result.DueAmount ?? 0,
          paymentStatus: result.paymentStatus ?? result.PaymentStatus ?? 'Pending',
          isPaymentSimulated: result.isPaymentSimulated ?? result.IsPaymentSimulated ?? false,
          simulationReference: result.simulationReference ?? result.SimulationReference ?? null,
        };
      })
    );
  }
}
