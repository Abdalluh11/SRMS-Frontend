import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface ProductSizeRecord {
  id: number;
  sizeName: string;
  description: string;
  quantityInUnit: number;
  basePrice: number;
  costOfGoods: number;
}

export interface ProductRecord {
  id: number;
  name: string;
  description: string;
  imageUrl: string;
  kitchenDepartmentId: number;
  kitchenDepartmentName: string;
  sizes: ProductSizeRecord[];
}

export interface KitchenDepartmentRecord {
  id: number;
  name: string;
}

export interface ApiEnvelope<T> {
  succeeded: boolean;
  data: T;
  message?: string;
}

@Injectable({ providedIn: 'root' })
export class ProductManagementService {
  private readonly http = inject(HttpClient);
  private readonly basePath = '/products/management';

  getProducts(): Observable<ApiEnvelope<ProductRecord[]>> {
    return this.http.get<ApiEnvelope<ProductRecord[]>>(this.basePath);
  }

  getKitchenDepartments(): Observable<ApiEnvelope<KitchenDepartmentRecord[]>> {
    return this.http.get<ApiEnvelope<KitchenDepartmentRecord[]>>(
      `${this.basePath}/kitchen-departments`
    );
  }

  createProduct(form: FormData): Observable<ApiEnvelope<ProductRecord>> {
    return this.http.post<ApiEnvelope<ProductRecord>>(this.basePath, form);
  }

  updateProduct(id: number, form: FormData): Observable<ApiEnvelope<ProductRecord>> {
    return this.http.put<ApiEnvelope<ProductRecord>>(`${this.basePath}/${id}`, form);
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.basePath}/${id}`);
  }
}
