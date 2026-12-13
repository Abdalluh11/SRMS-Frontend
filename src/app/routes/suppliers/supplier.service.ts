import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Supplier {
  userId: number;
  userName: string;
  email: string;
  phoneNumber?: string;
  isActive: boolean;
  partyId?: number;
  partyType?: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  fullName?: string;
  supplierId?: number;
  supplierAccountId?: number;
  phones?: string;
  addresses?: string;
}

export interface SupplierForm {
  userName: string;
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  middleName: string;
  lastName: string;
  phone: string;
  city: string;
  street: string;
  apartmentNumber: string;
}

interface ApiResponse<T> {
  data: T;
  succeeded?: boolean;
  message?: string;
}

@Injectable({ providedIn: 'root' })
export class SupplierService {
  private readonly http = inject(HttpClient);

  getAll(): Observable<ApiResponse<Supplier[]>> {
    return this.http.get<ApiResponse<Supplier[]>>('/Supplier');
  }

  create(form: SupplierForm): Observable<ApiResponse<unknown>> {
    return this.http.post<ApiResponse<unknown>>('/Supplier', {
      ...form,
      userType: 'Party',
      partyTypePos: 'Supplier',
      roleId: 0,
    });
  }

  update(id: number, form: SupplierForm): Observable<ApiResponse<unknown>> {
    return this.http.put<ApiResponse<unknown>>(`/Supplier/${id}`, {
      id,
      userName: form.userName,
      email: form.email,
      phoneNumber: form.phone,
      firstName: form.firstName,
      middleName: form.middleName,
      lastName: form.lastName,
      city: form.city,
      street: form.street,
      apartmentNumber: form.apartmentNumber,
    });
  }

  delete(id: number): Observable<ApiResponse<unknown>> {
    return this.http.delete<ApiResponse<unknown>>(`/Supplier/${id}`);
  }
}
