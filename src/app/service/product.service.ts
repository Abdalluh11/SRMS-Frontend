import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product } from 'app/routes/models/models';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  constructor(private http: HttpClient) { }

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`/products`);
  }

  getProduct(id: number): Observable<Product> {
    return this.http.get<Product>(`/products/${id}`);
  }

  createProduct(formData: FormData): Observable<Product> {
    const headers = new HttpHeaders({
      'Accept': 'application/json',
      'Accept-Charset': 'utf-8'
    });
    return this.http.post<Product>(`/products`, formData, { headers });
  }

  updateProduct(id: number, formData: FormData): Observable<any> {
    const headers = new HttpHeaders({
      'Accept': 'application/json',
      'Accept-Charset': 'utf-8'
    });
    return this.http.put(`/products/${id}`, formData, { headers });
  }

  deleteProduct(id: number): Observable<any> {
    return this.http.delete(`/products/${id}`);
  }
}
