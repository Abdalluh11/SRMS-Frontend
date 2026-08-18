// user-view.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class UserViewService {
  constructor(private http: HttpClient) {}

  getAll() { return this.http.get<any[]>("/UsersView/GetAllUsers"); }

  getById(id: number) { return this.http.get<any>(`/UsersView/${id}`); }
}
