import { CommonModule } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { OrderSource, PaymentMethodService, PaymentOption } from './payment-method.service';

@Component({
  selector: 'app-menu-order',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './menu-order.component.html',
  styleUrl: './menu-order.component.scss',
})
export class MenuOrderComponent {
  private readonly paymentMethodService = inject(PaymentMethodService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly source = signal<OrderSource>('cashier');
  readonly paymentOptions = signal<PaymentOption[]>([]);
  readonly selectedPaymentOptionId = signal<string | null>(null);
  readonly bankSplitOptionId = signal<string | null>(null);
  readonly otherSplitOptionId = signal<string | null>(null);
  readonly splitMode = signal(false);
  readonly totalAmount = signal<number | null>(null);
  readonly bankSplitAmount = signal(0);
  readonly loading = signal(false);
  readonly errorMessage = signal('');

  readonly bankOptions = computed(() =>
    this.paymentOptions().filter(option => option.kind === 'bank')
  );
  readonly otherOptions = computed(() =>
    this.paymentOptions().filter(option => option.kind !== 'bank')
  );
  readonly sourceLabel = computed(() => {
    switch (this.source()) {
      case 'session':
        return 'طلب جلسة';
      case 'online':
        return 'طلب عبر الإنترنت';
      default:
        return 'طلب من شاشة الكاشير';
    }
  });
  readonly selectedPaymentOption = computed(
    () => this.paymentOptions().find(option => option.id === this.selectedPaymentOptionId()) ?? null
  );
  readonly cashierPosMissing = computed(
    () =>
      this.source() === 'cashier' && !this.paymentOptions().some(option => option.kind === 'pos')
  );
  readonly canSplit = computed(
    () => this.bankOptions().length > 0 && this.otherOptions().length > 0
  );
  readonly otherSplitAmount = computed(() =>
    Math.max(0, (this.totalAmount() ?? 0) - this.bankSplitAmount())
  );
  readonly splitIsValid = computed(() => {
    const total = this.totalAmount() ?? 0;
    return (
      this.splitMode() &&
      this.canSplit() &&
      total > 0 &&
      this.bankSplitAmount() > 0 &&
      this.bankSplitAmount() < total &&
      Boolean(this.bankSplitOptionId()) &&
      Boolean(this.otherSplitOptionId())
    );
  });

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      this.source.set(this.parseSource(params.get('source')));
      const total = Number(params.get('totalAmount'));
      if (Number.isFinite(total) && total > 0) {
        this.totalAmount.set(total);
      }
      this.loadPaymentOptions();
    });
  }

  loadPaymentOptions(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.paymentMethodService
      .getPaymentOptions(this.source())
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false))
      )
      .subscribe({
        next: options => {
          this.paymentOptions.set(options);
          const defaultOption =
            options.find(option => option.isDefault) ??
            options.find(option => option.kind === 'bank') ??
            options[0] ??
            null;
          this.selectedPaymentOptionId.set(defaultOption?.id ?? null);
          this.bankSplitOptionId.set(options.find(option => option.kind === 'bank')?.id ?? null);
          this.otherSplitOptionId.set(options.find(option => option.kind !== 'bank')?.id ?? null);
          this.splitMode.set(false);
          if (this.totalAmount() !== null && this.totalAmount()! > 1) {
            this.bankSplitAmount.set(Math.floor(this.totalAmount()! / 2));
          }
        },
        error: () => {
          this.paymentOptions.set([]);
          this.selectedPaymentOptionId.set(null);
          this.errorMessage.set(
            'تعذّر تحميل خيارات الدفع لهذا المصدر. تحقق من الاتصال والصلاحيات ثم أعد المحاولة.'
          );
        },
      });
  }

  changeSource(value: string): void {
    const source = this.parseSource(value);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { source },
      queryParamsHandling: 'merge',
    });
  }

  selectPaymentOption(option: PaymentOption): void {
    this.selectedPaymentOptionId.set(option.id);
  }

  setSplitMode(enabled: boolean): void {
    if (enabled && !this.canSplit()) {
      return;
    }

    this.splitMode.set(enabled);
    if (enabled) {
      this.bankSplitOptionId.set(this.bankOptions()[0]?.id ?? null);
      this.otherSplitOptionId.set(this.otherOptions()[0]?.id ?? null);
      const total = this.totalAmount() ?? 0;
      this.bankSplitAmount.set(total > 1 ? Math.floor(total / 2) : 0);
    }
  }

  setTotalAmount(value: string): void {
    const amount = Number(value);
    const total = Number.isFinite(amount) && amount > 0 ? amount : null;
    this.totalAmount.set(total);
    if (total === null) {
      this.bankSplitAmount.set(0);
      return;
    }
    if (this.bankSplitAmount() >= total) {
      this.bankSplitAmount.set(Math.max(0, total - 1));
    }
  }

  setBankSplitAmount(value: string): void {
    const amount = Number(value);
    const total = this.totalAmount() ?? 0;
    this.bankSplitAmount.set(Number.isFinite(amount) ? Math.min(total, Math.max(0, amount)) : 0);
  }

  optionKindLabel(kind: PaymentOption['kind']): string {
    switch (kind) {
      case 'bank':
        return 'دفع بنكي';
      case 'pos':
        return 'نقطة بيع';
      case 'delivery':
        return 'دفع عند التوصيل';
    }
  }

  private parseSource(value: string | null): OrderSource {
    if (value === 'session' || value === 'online') {
      return value;
    }
    return 'cashier';
  }
}
