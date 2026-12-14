import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PosSale {
  id: number;
  paymentMethodId: number;
  accountId: number;
  description: string;
  type: string;
}
export type NewPosSale = Pick<PosSale, 'description' | 'type'>;
export interface PosCashier {
  id: number;
  cashierId: number;
  posId: number;
  startDate: string | null;
  endDate: string | null;
}
export interface OrderPayment {
  id: number;
  orderId: number;
  posId: number;
  paymentDate: string | null;
  description: string;
  amount: number;
}
export interface Choice {
  id: number;
  name?: string;
  type?: string;
}
export interface CashierChoice extends Choice {
  takeAwayFlag: boolean;
  localFlag: boolean;
}
export interface OrderChoice extends Choice {
  orderDate?: string | null;
  netAmount?: number | null;
}
export interface PosManagementData {
  posSales: PosSale[];
  assignments: PosCashier[];
  payments: OrderPayment[];
  paymentMethods: Choice[];
  accounts: Choice[];
  cashiers: CashierChoice[];
  orders: OrderChoice[];
}

@Injectable({ providedIn: 'root' })
export class PosManagementService {
  private readonly http = inject(HttpClient);
  private readonly base = '/PosManagement';

  getData(): Observable<PosManagementData> {
    return this.http.get<PosManagementData>(this.base);
  }
  createPos(payload: NewPosSale): Observable<PosSale> {
    return this.http.post<PosSale>(`${this.base}/Pos`, payload);
  }
  updatePos(id: number, payload: Omit<PosSale, 'id'>): Observable<PosSale> {
    return this.http.put<PosSale>(`${this.base}/Pos/${id}`, payload);
  }
  deletePos(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/Pos/${id}`);
  }
  createAssignment(payload: Omit<PosCashier, 'id'>): Observable<PosCashier> {
    return this.http.post<PosCashier>(`${this.base}/Assignments`, payload);
  }
  updateAssignment(id: number, payload: Omit<PosCashier, 'id'>): Observable<PosCashier> {
    return this.http.put<PosCashier>(`${this.base}/Assignments/${id}`, payload);
  }
  deleteAssignment(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/Assignments/${id}`);
  }
  createPayment(payload: Omit<OrderPayment, 'id'>): Observable<OrderPayment> {
    return this.http.post<OrderPayment>(`${this.base}/Payments`, payload);
  }
  updatePayment(id: number, payload: Omit<OrderPayment, 'id'>): Observable<OrderPayment> {
    return this.http.put<OrderPayment>(`${this.base}/Payments/${id}`, payload);
  }
  deletePayment(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/Payments/${id}`);
  }
}
