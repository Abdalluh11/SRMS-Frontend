import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface KitchenRecord {
  id: number;
  name: string;
  email: string;
  description: string;
  managerId: number;
  managerName: string | null;
  subInventoryId: number;
  subInventoryName: string | null;
  isActive: boolean;
}

export interface KitchenManagerOption {
  id: number;
  name: string;
  isActive: boolean;
}

export interface KitchenOptions {
  kitchenRoleId: number | null;
  managers: KitchenManagerOption[];
}

export interface KitchenCreatePayload {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  managerId: number;
  description: string;
}

export interface KitchenUpdatePayload {
  name: string;
  email: string;
  managerId: number;
  description: string;
  isActive: boolean;
}

export interface ApiEnvelope<T> {
  succeeded?: boolean;
  Succeeded?: boolean;
  data?: T;
  Data?: T;
  message?: string;
  Message?: string;
  errors?: unknown;
  Errors?: unknown;
}

@Injectable({ providedIn: 'root' })
export class KitchenManagementService {
  private readonly http = inject(HttpClient);
  private readonly basePath = '/Kitchen';

  getKitchens(branchId?: number | null): Observable<ApiEnvelope<KitchenRecord[]>> {
    return this.http.get<ApiEnvelope<KitchenRecord[]>>(this.basePath, { params: this.branchParams(branchId) });
  }

  getOptions(branchId?: number | null): Observable<ApiEnvelope<KitchenOptions | KitchenOptions[]>> {
    return this.http.get<ApiEnvelope<KitchenOptions | KitchenOptions[]>>(`${this.basePath}/Options`, { params: this.branchParams(branchId) });
  }

  createKitchen(payload: KitchenCreatePayload): Observable<ApiEnvelope<string>> {
    return this.http.post<ApiEnvelope<string>>(this.basePath, payload);
  }

  updateKitchen(id: number, payload: KitchenUpdatePayload): Observable<ApiEnvelope<unknown>> {
    return this.http.put<ApiEnvelope<unknown>>(`${this.basePath}/${id}`, payload);
  }

  deleteKitchen(id: number): Observable<ApiEnvelope<unknown>> {
    return this.http.delete<ApiEnvelope<unknown>>(`${this.basePath}/${id}`);
  }

  private branchParams(branchId?: number | null): HttpParams {
    return branchId == null ? new HttpParams() : new HttpParams().set('branchId', branchId);
  }
}
