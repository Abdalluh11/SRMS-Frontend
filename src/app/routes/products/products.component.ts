import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize, forkJoin } from 'rxjs';
import {
  ApiEnvelope,
  KitchenDepartmentRecord,
  ProductManagementService,
  ProductRecord,
  ProductSizeRecord,
} from './product-management.service';

interface ProductSizeForm {
  id?: number;
  clientKey: string;
  sizeName: string;
  description: string;
  quantityInUnit: number;
  basePrice: number;
  costOfGoods: number;
}

interface ProductForm {
  id?: number;
  name: string;
  description: string;
  kitchenDepartmentId: number | null;
  sizes: ProductSizeForm[];
}

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './products.component.html',
  styleUrl: './products.component.scss',
})
export class ProductsComponent {
  private readonly productsService = inject(ProductManagementService);

  readonly products = signal<ProductRecord[]>([]);
  readonly departments = signal<KitchenDepartmentRecord[]>([]);
  readonly searchQuery = signal('');
  readonly departmentFilter = signal('all');
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly deletingId = signal<number | null>(null);
  readonly errorMessage = signal('');
  readonly noticeMessage = signal('');
  readonly formError = signal('');
  readonly dialogOpen = signal(false);
  readonly selectedImageName = signal('');

  form: ProductForm = this.newProductForm();
  private selectedImage: File | null = null;

  readonly filteredProducts = computed(() => {
    const query = this.searchQuery().trim().toLocaleLowerCase();
    const selectedDepartment = this.departmentFilter();
    return this.products().filter(product => {
      const matchesDepartment =
        selectedDepartment === 'all' || product.kitchenDepartmentId === Number(selectedDepartment);
      const searchable = [
        product.name,
        product.description,
        product.kitchenDepartmentName,
        ...product.sizes.flatMap(size => [size.sizeName, size.description]),
      ]
        .filter(Boolean)
        .join(' ')
        .toLocaleLowerCase();
      return matchesDepartment && (!query || searchable.includes(query));
    });
  });

  readonly sizeCount = computed(() =>
    this.products().reduce((total, product) => total + product.sizes.length, 0)
  );
  readonly departmentCount = computed(
    () => new Set(this.products().map(product => product.kitchenDepartmentId)).size
  );

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    forkJoin({
      products: this.productsService.getProducts(),
      departments: this.productsService.getKitchenDepartments(),
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ products, departments }) => {
          this.products.set(this.unwrap(products) ?? []);
          this.departments.set(this.unwrap(departments) ?? []);
          if (this.departments().length === 0) {
            this.noticeMessage.set(
              'لا توجد أقسام مطبخ متاحة حاليًا؛ يمكنك مراجعة المنتجات لكن لن تتمكن من إضافة أو تعديل المنتجات حتى إضافة قسم.'
            );
          }
        },
        error: error => {
          this.products.set([]);
          this.departments.set([]);
          this.errorMessage.set(
            this.getErrorMessage(
              error,
              'تعذّر تحميل المنتجات والأقسام من الخادم. تحقق من تشغيل الـAPI ثم أعد المحاولة.'
            )
          );
        },
      });
  }

  openCreateDialog(): void {
    this.form = this.newProductForm();
    this.selectedImage = null;
    this.selectedImageName.set('');
    this.formError.set('');
    this.dialogOpen.set(true);
  }

  openEditDialog(product: ProductRecord): void {
    this.form = {
      id: product.id,
      name: product.name,
      description: product.description ?? '',
      kitchenDepartmentId: product.kitchenDepartmentId,
      sizes: product.sizes.map((size, index) => this.toFormSize(size, index)),
    };
    if (this.form.sizes.length === 0) this.form.sizes = [this.newSizeForm()];
    this.selectedImage = null;
    this.selectedImageName.set(
      product.imageUrl ? 'الصورة الحالية محفوظة ما لم تختر صورة جديدة' : ''
    );
    this.formError.set('');
    this.dialogOpen.set(true);
  }

  closeDialog(): void {
    if (this.saving()) return;
    this.dialogOpen.set(false);
  }

  addSize(): void {
    this.form = { ...this.form, sizes: [...this.form.sizes, this.newSizeForm()] };
  }

  removeSize(index: number): void {
    if (this.form.sizes.length <= 1) {
      this.formError.set('يجب أن يحتوي المنتج على حجم واحد على الأقل.');
      return;
    }
    this.form = {
      ...this.form,
      sizes: this.form.sizes.filter((_, sizeIndex) => sizeIndex !== index),
    };
    this.formError.set('');
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedImage = input.files?.[0] ?? null;
    this.selectedImageName.set(this.selectedImage?.name ?? '');
  }

  saveProduct(): void {
    this.formError.set('');
    if (!this.form.name.trim()) {
      this.formError.set('اسم المنتج مطلوب.');
      return;
    }
    if (!this.form.kitchenDepartmentId) {
      this.formError.set('اختر قسم المطبخ.');
      return;
    }
    if (this.form.sizes.length === 0) {
      this.formError.set('أضف حجمًا واحدًا على الأقل.');
      return;
    }
    if (
      this.form.sizes.some(
        size =>
          !size.sizeName.trim() ||
          size.quantityInUnit < 1 ||
          size.basePrice < 0 ||
          size.costOfGoods < 0 ||
          !Number.isInteger(size.basePrice) ||
          !Number.isInteger(size.costOfGoods)
      )
    ) {
      this.formError.set('أكمل اسم وكمية وسعر وتكلفة كل حجم بأعداد صحيحة غير سالبة.');
      return;
    }
    const names = this.form.sizes.map(size => size.sizeName.trim().toLocaleLowerCase());
    if (new Set(names).size !== names.length) {
      this.formError.set('لا يمكن تكرار اسم الحجم داخل المنتج نفسه.');
      return;
    }

    const payload = new FormData();
    payload.append('name', this.form.name.trim());
    payload.append('description', this.form.description.trim());
    payload.append('kitchenDepartmentId', String(this.form.kitchenDepartmentId));
    payload.append(
      'sizesJson',
      JSON.stringify(
        this.form.sizes.map(size => ({
          ...(size.id ? { id: size.id } : {}),
          sizeName: size.sizeName.trim(),
          description: size.description.trim(),
          quantityInUnit: Number(size.quantityInUnit),
          basePrice: Number(size.basePrice),
          costOfGoods: Number(size.costOfGoods),
        }))
      )
    );
    if (this.selectedImage)
      payload.append('imageFile', this.selectedImage, this.selectedImage.name);

    this.saving.set(true);
    const request = this.form.id
      ? this.productsService.updateProduct(this.form.id, payload)
      : this.productsService.createProduct(payload);

    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.dialogOpen.set(false);
        const message = this.form.id
          ? 'تم تحديث المنتج وأحجامه بنجاح.'
          : 'تمت إضافة المنتج وأحجامه بنجاح.';
        this.load();
        this.noticeMessage.set(message);
      },
      error: error =>
        this.formError.set(
          this.getErrorMessage(error, 'تعذّر حفظ المنتج. راجع البيانات ثم أعد المحاولة.')
        ),
    });
  }

  deleteProduct(product: ProductRecord): void {
    const confirmed = window.confirm(
      `سيتم إخفاء المنتج «${product.name}» من القائمة. هل تريد المتابعة؟`
    );
    if (!confirmed) return;

    this.deletingId.set(product.id);
    this.errorMessage.set('');
    this.noticeMessage.set('');
    this.productsService
      .deleteProduct(product.id)
      .pipe(finalize(() => this.deletingId.set(null)))
      .subscribe({
        next: () => {
          this.load();
          this.noticeMessage.set('تم حذف المنتج.');
        },
        error: error => this.errorMessage.set(this.getErrorMessage(error, 'تعذّر حذف المنتج.')),
      });
  }

  formatPrice(value: number): string {
    return new Intl.NumberFormat('ar', { maximumFractionDigits: 2 }).format(value);
  }

  trackSize(_index: number, size: ProductSizeForm): string {
    return size.clientKey;
  }

  private newProductForm(): ProductForm {
    return {
      name: '',
      description: '',
      kitchenDepartmentId: null,
      sizes: [this.newSizeForm()],
    };
  }

  private newSizeForm(): ProductSizeForm {
    return {
      clientKey: `new-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      sizeName: '',
      description: '',
      quantityInUnit: 1,
      basePrice: 0,
      costOfGoods: 0,
    };
  }

  private toFormSize(size: ProductSizeRecord, index: number): ProductSizeForm {
    return { ...size, clientKey: `size-${size.id}-${index}` };
  }

  private unwrap<T>(response: ApiEnvelope<T> | T): T {
    if (response && typeof response === 'object' && 'data' in response) {
      return response.data;
    }
    return response;
  }

  private getErrorMessage(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      const body = error.error as
        | { message?: unknown; title?: unknown; errors?: unknown }
        | string
        | null;
      if (typeof body === 'string' && body.trim()) return body;
      if (body && typeof body === 'object') {
        if (typeof body.message === 'string' && body.message.trim()) return body.message;
        if (typeof body.title === 'string' && body.title.trim()) return body.title;
        if (body.errors && typeof body.errors === 'object') {
          const first = Object.values(body.errors as Record<string, unknown>).flat()[0];
          if (typeof first === 'string') return first;
        }
      }
    }
    return fallback;
  }
}
