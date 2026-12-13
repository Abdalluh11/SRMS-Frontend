import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { AuthService } from '@core';
import { Order, OrderService } from '../../service/order.service';
import { BranchContextService } from './branch-context.service';
import { OrderContext, OrderSource, PaymentMethod } from './order-context.models';
import { PaymentMethodsResolver } from './payment-methods.resolver';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.scss',
})
export class OrdersComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);
  private readonly ordersService = inject(OrderService);
  private readonly paymentMethods = inject(PaymentMethodsResolver);
  private readonly branchContext = inject(BranchContextService);
  private readonly destroyRef = inject(DestroyRef);

  readonly orders = signal<Order[]>([]);
  readonly methods = signal<PaymentMethod[]>([]);
  readonly loading = signal(false);
  readonly errorMessage = signal('');
  readonly source = signal<OrderSource>('cashier');
  readonly branchId = this.branchContext.branchId;

  constructor() {
    this.route.queryParamMap
      .pipe(
        map(params => this.parseSource(params.get('source'))),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(source => {
        this.source.set(source);
        this.load();
      });
  }

  load(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.auth.user().pipe(
      map(user => user?.id == null ? null : String(user.id)),
      switchMap(userId => {
        const context: OrderContext = { branchId: this.branchId(), source: this.source(), userId };
        return forkJoin({
          orders: this.ordersService.getOrders(context),
          methods: this.paymentMethods.resolve(context).pipe(catchError(() => of([]))),
        });
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: result => {
        this.orders.set(result.orders);
        this.methods.set(result.methods);
        this.loading.set(false);
      },
      error: () => {
        this.orders.set([]);
        this.methods.set([]);
        this.errorMessage.set('تعذّر تحميل الطلبات. تحقق من اتصال الخادم ثم أعد المحاولة.');
        this.loading.set(false);
      },
    });
  }

  sourceLabel(): string {
    return { cashier: 'الكاشير', session: 'الجلسة', online: 'الإلكتروني' }[this.source()];
  }

  orderTotal(order: Order): number {
    return order.totalAmount ?? 0;
  }

  private parseSource(value: string | null): OrderSource {
    return value === 'session' || value === 'online' ? value : 'cashier';
  }
}
