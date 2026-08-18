import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { InventoryItem } from 'app/routes/models/models';
import { DispensingRequest } from 'app/routes/models/models';

@Injectable({
  providedIn: 'root'
})
export class InventoryService {

  constructor(private http: HttpClient) {}

  getInventory(): Observable<InventoryItem[]> {
    return this.http.get<InventoryItem[]>(`/inventory`);
  }

  updateInventory(productId: number, addedQuantity: number): Observable<any> {
    return this.http.put(`/inventory/${productId}`, { addedQuantity });
  }

  registerDispensing(request: DispensingRequest): Observable<any> {
    return this.http.post(`/inventory/dispensing`, request);
  }
}
