import { CommonModule } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { InvoiceComponent } from '../invoice/invoice.component';
import { Product, ProductMenuOrder, ProductSize } from '../models/models';
import { MenuItemService } from 'app/service/menu-item.service';
import { ProductMenuService } from 'app/service/product.menu.service';
import {
  OrderSource,
  PaymentMethodService,
  PaymentOption,
  SimulatedOrderResult,
} from './payment-method.service';

@Component({
  selector: 'app-menu-order',
  standalone: true,
  imports: [CommonModule, FormsModule, InvoiceComponent],
  templateUrl: './menu-order.component.html',
  styleUrl: './menu-order.component.scss',
})
export class MenuOrderComponent {
  private readonly paymentMethodService = inject(PaymentMethodService);
  private readonly menuItemService = inject(MenuItemService);
  private readonly productMenuService = inject(ProductMenuService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private paymentOptionsRequestId = 0;
  private productSizesRequestId = 0;

  readonly KitchenDepartment$ = this.menuItemService.kitchenDepartment$;
  readonly productDepartment$ = this.menuItemService.productDepartment$;
  readonly cartItems = toSignal(this.productMenuService.productMenuOrder$, {
    initialValue: [] as ProductMenuOrder[],
  });

  readonly source = signal<OrderSource>('cashier');
  readonly paymentOptions = signal<PaymentOption[]>([]);
  readonly selectedPaymentOptionId = signal<string | null>(null);
  readonly bankSplitOptionId = signal<string | null>(null);
  readonly otherSplitOptionId = signal<string | null>(null);
  readonly splitMode = signal(false);
  readonly bankSplitAmount = signal(0);
  readonly paymentLoading = signal(false);
  readonly isSubmitting = signal(false);
  readonly menuLoading = signal(false);
  readonly sizesLoading = signal(false);
  readonly selectedProductSizes = signal<ProductSize[]>([]);
  readonly errorMessage = signal('');
  readonly menuErrorMessage = signal('');
  readonly successMessage = signal('');
  readonly paymentResult = signal<SimulatedOrderResult | null>(null);

  selectedDepartmentId: number | undefined;
  selectedProduct: Product | undefined;
  selectedSize: ProductSize | undefined;
  countSelected = 0;

  readonly totalAmount = computed(() =>
    this.cartItems().reduce((sum, item) => {
      return sum + (item.quantity || 0) * (item.productSize?.basePrice || 0);
    }, 0)
  );
  readonly totalQuantity = computed(() =>
    this.cartItems().reduce((sum, item) => sum + (item.quantity || 0), 0)
  );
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
    Math.max(0, this.totalAmount() - this.bankSplitAmount())
  );
  readonly splitIsValid = computed(() => {
    const total = this.totalAmount();
    return (
      this.splitMode() &&
      this.canSplit() &&
      total > 1 &&
      this.bankSplitAmount() > 0 &&
      this.bankSplitAmount() < total &&
      Boolean(this.bankSplitOptionId()) &&
      Boolean(this.otherSplitOptionId())
    );
  });
  readonly canSubmitPayment = computed(() => {
    if (
      this.isSubmitting() ||
      this.paymentLoading() ||
      this.totalAmount() <= 0 ||
      this.cartItems().length === 0
    ) {
      return false;
    }
    return this.splitMode() ? this.splitIsValid() : Boolean(this.selectedPaymentOptionId());
  });

  constructor() {
    this.loadDepartments();
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      this.source.set(this.parseSource(params.get('source')));
      this.loadPaymentOptions();
    });
  }

  loadDepartments(): void {
    this.menuLoading.set(true);
    this.menuErrorMessage.set('');
    this.menuItemService
      .getDepartments()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: response => {
          const departments = response.data ?? [];
          const initialDepartment =
            departments.find(department => department.id === this.selectedDepartmentId) ??
            departments[0];
          if (initialDepartment) {
            this.selectedDepartmentId = initialDepartment.id;
            this.loadProductsByDepartment(initialDepartment.id);
          } else {
            this.menuLoading.set(false);
          }
        },
        error: () => {
          this.menuLoading.set(false);
          this.menuErrorMessage.set('تعذّر تحميل أقسام القائمة. تحقق من الاتصال ثم أعد المحاولة.');
        },
      });
  }

  onDepartmentChange(departmentId: number): void {
    this.productSizesRequestId++;
    this.sizesLoading.set(false);
    this.selectedProductSizes.set([]);
    this.selectedDepartmentId = departmentId;
    this.selectedProduct = undefined;
    this.selectedSize = undefined;
    this.countSelected = 0;
    this.loadProductsByDepartment(departmentId);
  }

  selectProductChange(product: Product): void {
    const requestId = ++this.productSizesRequestId;
    this.selectedSize = undefined;
    this.countSelected = 0;
    this.selectedProduct = product;
    this.selectedProductSizes.set([]);
    this.sizesLoading.set(true);
    this.menuErrorMessage.set('');
    this.menuItemService
      .getProductSizes(product.id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          if (requestId === this.productSizesRequestId) {
            this.sizesLoading.set(false);
          }
        })
      )
      .subscribe({
        next: response => {
          if (requestId === this.productSizesRequestId) {
            this.selectedProductSizes.set(response.data ?? []);
          }
        },
        error: () => {
          if (requestId === this.productSizesRequestId) {
            this.menuErrorMessage.set('تعذّر تحميل أحجام المنتج المحدد.');
          }
        },
      });
  }

  changeRadioButton(product: Product, productSize: ProductSize): void {
    this.selectedSize = productSize;
    const existingItem = this.productMenuService
      .getCart()
      .find(item => item.productId === product.id && item.productSizeId === productSize.id);
    this.countSelected = existingItem?.quantity ?? 0;
  }

  incrementQuantity(product: Product, productSize: ProductSize | undefined): void {
    if (!productSize || this.countSelected >= 1000) {
      return;
    }
    this.countSelected++;
    this.productMenuService.addToCart(product, productSize, 1);
  }

  decrementQuantity(product: Product, productSize: ProductSize | undefined): void {
    if (!productSize || this.countSelected <= 0) {
      return;
    }
    this.countSelected--;
    this.productMenuService.decrementQuantity(product, productSize);
  }

  setSelectedQuantity(value: string): void {
    const desiredQuantity = Math.max(0, Math.min(1000, Math.floor(Number(value) || 0)));
    const product = this.selectedProduct;
    const productSize = this.selectedSize;
    if (!product || !productSize) {
      this.countSelected = 0;
      return;
    }

    const currentQuantity =
      this.productMenuService
        .getCart()
        .find(item => item.productId === product.id && item.productSizeId === productSize.id)
        ?.quantity ?? 0;
    if (desiredQuantity > currentQuantity) {
      this.productMenuService.addToCart(product, productSize, desiredQuantity - currentQuantity);
    } else if (desiredQuantity < currentQuantity) {
      for (let quantity = currentQuantity; quantity > desiredQuantity; quantity--) {
        this.productMenuService.decrementQuantity(product, productSize);
      }
    }
    this.countSelected = desiredQuantity;
  }

  loadPaymentOptions(): void {
    const requestId = ++this.paymentOptionsRequestId;
    const source = this.source();
    this.paymentLoading.set(true);
    this.errorMessage.set('');
    this.paymentMethodService
      .getPaymentOptions(source)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          if (requestId === this.paymentOptionsRequestId) {
            this.paymentLoading.set(false);
          }
        })
      )
      .subscribe({
        next: options => {
          if (requestId !== this.paymentOptionsRequestId) {
            return;
          }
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
          if (this.totalAmount() > 1) {
            this.bankSplitAmount.set(Math.floor(this.totalAmount() / 2));
          }
        },
        error: () => {
          if (requestId !== this.paymentOptionsRequestId) {
            return;
          }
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
    this.successMessage.set('');
    this.paymentResult.set(null);
  }

  setSplitMode(enabled: boolean): void {
    if (enabled && !this.canSplit()) {
      return;
    }
    this.splitMode.set(enabled);
    this.successMessage.set('');
    this.paymentResult.set(null);
    if (enabled) {
      this.bankSplitOptionId.set(this.bankOptions()[0]?.id ?? null);
      this.otherSplitOptionId.set(this.otherOptions()[0]?.id ?? null);
      const total = this.totalAmount();
      this.bankSplitAmount.set(total > 1 ? Math.floor(total / 2) : 0);
    }
  }

  setBankSplitAmount(value: string): void {
    const amount = Math.floor(Number(value) || 0);
    const total = this.totalAmount();
    this.bankSplitAmount.set(Math.min(Math.max(0, amount), Math.max(0, total - 1)));
  }

  optionKindLabel(kind: PaymentOption['kind']): string {
    switch (kind) {
      case 'bank':
        return 'بوابة بنكية (محاكاة)';
      case 'pos':
        return 'نقطة بيع';
      case 'delivery':
        return 'الدفع عند التوصيل';
    }
  }

  productImageUrl(imageUrl: string | undefined): string {
    return imageUrl ? `http://localhost:5172${imageUrl}` : '';
  }

  submitPayment(): void {
    if (!this.canSubmitPayment()) {
      return;
    }

    const payments = this.splitMode()
      ? [
          { optionId: this.bankSplitOptionId()!, amount: this.bankSplitAmount() },
          { optionId: this.otherSplitOptionId()!, amount: this.otherSplitAmount() },
        ]
      : [{ optionId: this.selectedPaymentOptionId()!, amount: this.totalAmount() }];

    this.isSubmitting.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');
    this.paymentResult.set(null);
    this.paymentMethodService
      .simulateOrderPayment({
        source: this.source(),
        items: this.cartItems().map(item => ({
          productId: item.productId,
          productSizeId: item.productSizeId,
          quantity: item.quantity,
        })),
        payments,
      })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isSubmitting.set(false))
      )
      .subscribe({
        next: result => {
          this.paymentResult.set(result);
          if (result.dueAmount > 0 && result.paidAmount > 0) {
            const message = [
              `تم حفظ الطلب رقم ${result.orderId}. سُجل الجزء البنكي كمحاكاة تجريبية،`,
              `والمتبقي ${result.dueAmount} ريال مستحق عند التوصيل.`,
            ].join(' ');
            this.successMessage.set(message);
          } else if (result.dueAmount > 0) {
            this.successMessage.set(
              `تم حفظ الطلب رقم ${result.orderId}. الطلب غير مدفوع حاليًا، ويُحصّل المبلغ عند التوصيل.`
            );
          } else {
            const simulationNote = result.isPaymentSimulated
              ? ' نجاح الدفع البنكي محاكاة تجريبية فقط ولا يوجد خصم حقيقي.'
              : '';
            this.successMessage.set(
              `تم حفظ الطلب رقم ${result.orderId} وتأكيد الدفع بالكامل.${simulationNote}`
            );
          }
          this.productMenuService.clearCart();
          this.countSelected = 0;
          this.selectedProduct = undefined;
          this.selectedSize = undefined;
        },
        error: error => {
          this.errorMessage.set(
            error?.error?.message ??
              error?.error?.Message ??
              error?.message ??
              'تعذّر حفظ الطلب. لم يتم عرض نجاح الدفع.'
          );
        },
      });
  }

  private loadProductsByDepartment(departmentId: number): void {
    this.menuLoading.set(true);
    this.menuErrorMessage.set('');
    this.menuItemService
      .getProductsByDepartment(departmentId)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.menuLoading.set(false))
      )
      .subscribe({
        error: () => this.menuErrorMessage.set('تعذّر تحميل منتجات هذا القسم.'),
      });
  }

  private parseSource(value: string | null): OrderSource {
    if (value === 'session' || value === 'online') {
      return value;
    }
    return 'cashier';
  }
}
