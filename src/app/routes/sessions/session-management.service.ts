import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface SessionRecord {
  id: number;
  userId: number;
  userName: string;
  email: string;
  userType: string;
  isActive: boolean | null;
  roleName: string | null;
  tableNumber: string;
  feedbackSourceId: number;
  status: boolean;
  createdAt: string;
}

export interface SessionCreatePayload {
  userName: string;
  email: string;
  password: string;
  confirmPassword: string;
  tableNumber: string;
}

export interface SessionUpdatePayload {
  tableNumber: string;
  status: boolean;
  isActive: boolean;
}

export interface ApiEnvelope<T> {
  succeeded?: boolean;
  Succeeded?: boolean;
  data?: T[];
  Data?: T[];
  message?: string;
  Message?: string;
  errors?: unknown;
  Errors?: unknown;
}

@Injectable({ providedIn: 'root' })
export class SessionManagementService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = '/Session';

  getSessions(): Observable<ApiEnvelope<SessionRecord>> {
    return this.http.get<ApiEnvelope<SessionRecord>>(this.endpoint);
  }

  createSession(payload: SessionCreatePayload): Observable<ApiEnvelope<string>> {
    return this.http.post<ApiEnvelope<string>>(this.endpoint, payload);
  }

  updateSession(id: number, payload: SessionUpdatePayload): Observable<ApiEnvelope<string>> {
    return this.http.put<ApiEnvelope<string>>(`${this.endpoint}/${id}`, payload);
  }

  deleteSession(id: number): Observable<ApiEnvelope<string>> {
    return this.http.delete<ApiEnvelope<string>>(`${this.endpoint}/${id}`);
  }
}
