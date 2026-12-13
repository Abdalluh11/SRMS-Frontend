import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface DepartmentProductRecord {
  id: number;
  name: string;
  description?: string | null;
  imageUrl: string;
}

export interface KitchenDepartmentRecord {
  id: number;
  name: string;
  userName: string;
  email: string;
  kitchenId: number;
  kitchenName: string | null;
  subInventoryId: number;
  subInventoryName: string | null;
  isActive: boolean;
  products: DepartmentProductRecord[];
}

export interface KitchenOption {
  id: number;
  name: string;
  isActive: boolean;
}

export interface KitchenDepartmentOptions {
  kitchenDepartmentRoleId: number | null;
  kitchens: KitchenOption[];
}

export interface KitchenDepartmentCreatePayload {
  name: string;
  userName: string;
  email: string;
  password: string;
  confirmPassword: string;
  kitchenId: number;
}

export interface KitchenDepartmentUpdatePayload {
  name: string;
  userName: string;
  email: string;
  kitchenId: number;
  isActive: boolean;
}

export interface ApiEnvelope<T> {
  succeeded?: boolean;
  Succeeded?: boolean;
  data?: T;
  Data?: T;
  message?: string;
  Message?: string;
}

@Injectable({ providedIn: 'root' })
export class KitchenDepartmentManagementService {
  private readonly http = inject(HttpClient);
  private readonly basePath = '/KitchenDepartment/management';

  getDepartments(branchId?: number | null): Observable<ApiEnvelope<KitchenDepartmentRecord[]>> {
    return this.http.get<ApiEnvelope<KitchenDepartmentRecord[]>>(this.basePath, { params: this.branchParams(branchId) });
  }

  getOptions(branchId?: number | null): Observable<ApiEnvelope<KitchenDepartmentOptions | KitchenDepartmentOptions[]>> {
    return this.http.get<ApiEnvelope<KitchenDepartmentOptions | KitchenDepartmentOptions[]>>(`${this.basePath}/options`, { params: this.branchParams(branchId) });
  }

  createDepartment(payload: KitchenDepartmentCreatePayload): Observable<ApiEnvelope<string>> {
    return this.http.post<ApiEnvelope<string>>(this.basePath, payload);
  }

  updateDepartment(id: number, payload: KitchenDepartmentUpdatePayload): Observable<ApiEnvelope<string>> {
    return this.http.put<ApiEnvelope<string>>(`${this.basePath}/${id}`, payload);
  }

  deleteDepartment(id: number): Observable<ApiEnvelope<string>> {
    return this.http.delete<ApiEnvelope<string>>(`${this.basePath}/${id}`);
  }

  private branchParams(branchId?: number | null): HttpParams {
    return branchId == null ? new HttpParams() : new HttpParams().set('branchId', branchId);
  }
}
