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

interface PaymentOptionsResponse {
  data?: PaymentOption[];
  Data?: PaymentOption[];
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
}
