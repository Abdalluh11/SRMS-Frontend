
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, tap } from 'rxjs/operators';

export interface Order {
  id?: number;
  orderNumber: string;
  orderDate: Date;
  orderType: 'DineIn' | 'Takeaway' | 'Delivery' | 'Party';
  orderStatus: 'Pending' | 'Confirmed' | 'Preparing' | 'Ready' | 'Served' | 'Completed' | 'Cancelled';

  userId: string;
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;

  tableNumber?: string;
  partyId?: number;

  items: OrderItem[];

  subtotal: number;
  taxAmount: number;
  deliveryFee: number;
  discountAmount: number;
  totalAmount: number;

  paymentMethodId?: number;
  paymentStatus: 'Pending' | 'Paid' | 'Refunded';

  notes?: string;
  createdDate: Date;
}

export interface OrderItem {
  id?: number;
  productId: number;
  productName: string;
  sizeId: number;
  sizeDescription: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  specialInstructions?: string;
}

export interface CreateOrderRequest {
  orderType: string;
  userId: string;
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  tableNumber?: string;
  partyId?: number;
  items: OrderItem[];
  notes?: string;
  paymentMethodId?: number;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private apiUrl = 'http://localhost:5172/orders';

  private orders = new BehaviorSubject<Order[]>([]);
  orders$ = this.orders.asObservable();

  private currentOrder = new BehaviorSubject<Order | null>(null);
  currentOrder$ = this.currentOrder.asObservable();

  constructor(private http: HttpClient) {
    this.loadOrders();
  }


  loadOrders(): void {
    this.http.get<Order[]>(this.apiUrl).subscribe({
      next: (orders) => this.orders.next(orders),
      error: (err) => console.error('Error loading orders:', err)
    });
  }


  getOrdersByUser(userId: string): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiUrl}/user/${userId}`);
  }


  getOrderById(id: number): Observable<Order> {
    return this.http.get<Order>(`${this.apiUrl}/${id}`);
  }

  getOrderByNumber(orderNumber: string): Observable<Order> {
    return this.http.get<Order>(`${this.apiUrl}/number/${orderNumber}`);
  }


  createOrder(request: CreateOrderRequest): Observable<Order> {
    return this.http.post<Order>(this.apiUrl, request).pipe(
      tap(order => {
        const currentOrders = this.orders.getValue();
        this.orders.next([order, ...currentOrders]);
      })
    );
  }


  updateOrderStatus(id: number, status: string): Observable<Order> {
    return this.http.patch<Order>(`${this.apiUrl}/${id}/status`, { status }).pipe(
      tap(order => this.updateOrderInList(order))
    );
  }

  cancelOrder(id: number, reason: string): Observable<Order> {
    return this.http.post<Order>(`${this.apiUrl}/${id}/cancel`, { reason }).pipe(
      tap(order => this.updateOrderInList(order))
    );
  }

  deleteOrder(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        const currentOrders = this.orders.getValue().filter(o => o.id !== id);
        this.orders.next(currentOrders);
      })
    );
  }

  generateOrderNumber(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `ORD-${year}${month}${day}-${random}`;
  }


  setCurrentOrder(order: Order | null): void {
    this.currentOrder.next(order);
  }


  private updateOrderInList(updatedOrder: Order): void {
    const currentOrders = this.orders.getValue();
    const index = currentOrders.findIndex(o => o.id === updatedOrder.id);
    if (index > -1) {
      currentOrders[index] = updatedOrder;
      this.orders.next([...currentOrders]);
    }
  }
}
