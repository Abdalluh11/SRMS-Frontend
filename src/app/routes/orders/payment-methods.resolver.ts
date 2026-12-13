import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { OrderContext, PaymentMethod, PaymentMethodResponse } from './order-context.models';

@Injectable({ providedIn: 'root' })
export class PaymentMethodsResolver {
  private readonly http = inject(HttpClient);
  private readonly endpoint = '/PaymentMethod';

  resolve(context: OrderContext): Observable<PaymentMethod[]> {
    let params = new HttpParams().set('source', context.source);
    if (context.branchId !== null) params = params.set('branchId', context.branchId);
    if (context.userId) params = params.set('userId', context.userId);

    return this.http.get<PaymentMethodResponse>(this.endpoint, { params }).pipe(
      map(response => this.extractMethods(response))
    );
  }

  private extractMethods(response: PaymentMethodResponse): PaymentMethod[] {
    if (Array.isArray(response)) return response;
    return response.data ?? response.Data ?? response.items ?? response.Items ?? [];
  }
}
