import {
  Component,
  OnInit,
  signal,
  computed,
  inject,
  DestroyRef,
  input,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, finalize } from 'rxjs/operators';
import { of } from 'rxjs';
import { CrudService } from 'app/routes/crud-page-requirement/crud-service';

// واجهة عامة يجب أن تتوفر في أي مودل يتم تمريره
export interface BaseModel {
  id?: number;
  name: string;
  [key: string]: any;
}

@Component({
  selector: 'app-generic-crud',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './generic-crud.component.html',
  styleUrls: ['./generic-crud.component.scss'],
})
export class GenericCrudComponent<T extends BaseModel> implements OnInit {
  // === Inputs (مدخلات لتخصيص المكون حسب الشاشة) ===
  /** خدمة الـ Crud الخاصة بالكيان المراد إدارته */
  readonly crudService = input.required<CrudService<T>>();

  /** اسم الكيان بالعربي (مثال: "قسم", "مدينة", "تصنيف") */
  readonly entityName = input<string>('العنصر');

  /** أيقونة العنوان */
  readonly headerIcon = input<string>('bi-collection');

  private destroyRef = inject(DestroyRef);

  // إدارة الحالة باستخدام Signals
  items = signal<T[]>([]);
  loading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  searchQuery = signal('');

  // إعدادات الترقيم
  pageNumber = signal<number>(1);
  pageSize = signal<number>(5);
  totalCount = signal<number>(0);
  totalPages = signal<number>(0);

  // بيانات النموذج وحالته (نستخدم type assertion للـ Generic)
  formData = signal<T>({ name: '' } as T);
  isEditMode = signal<boolean>(false);

  ngOnInit() {
    this.loadPaginatedData();
  }

  // التحقق الذكي من صحة النموذج
  isFormValid = computed(() => this.formData().name?.trim().length >= 2);

  // الفلترة الديناميكية
  filteredItems = computed(() => {
    const query = this.searchQuery().toLowerCase();
    return this.items().filter(r => r.name?.toLowerCase().includes(query));
  });

  // جلب البيانات بأسلوب مرن
  loadPaginatedData() {
    this.loading.set(true);
    this.clearAlerts();

    this.crudService()
      .getWithPagination(this.pageNumber(), this.pageSize())
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false)),
        catchError(error => {
          this.showError(error.message || 'حدث خطأ أثناء تحميل البيانات');
          return of({
            data: [],
            currentPage: 0,
            totalPages: 0,
            totalCount: 0,
            pageSize: 0,
            hasPreviousPage: false,
            hasNextPage: false,
            succeeded: false,
            message: error.message,
          });
        })
      )
      .subscribe({
        next: (res: any) => {
          if (res.succeeded) {
            this.items.set(res.data);
            this.totalCount.set(res.totalCount);
            this.totalPages.set(res.totalPages);
          } else {
            this.showError('فشل في جلب البيانات من الخادم.');
          }
        },
      });
  }

  // حفظ أو تعديل البيانات
  save() {
    if (!this.isFormValid()) {
      this.showError(`يرجى إدخال ${this.entityName()} صحيح (حرفين على الأقل).`);
      return;
    }

    this.loading.set(true);
    this.clearAlerts();

    const operation = this.isEditMode()
      ? this.crudService().edit(this.formData())
      : this.crudService().create(this.formData());

    operation
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false)),
        catchError(error => {
          this.showError(error.message || 'حدث خطأ أثناء معالجة الطلب');
          return of({
            succeeded: false,
            message: error.message,
            data: null,
            statusCode: 500,
            errors: null,
          });
        })
      )
      .subscribe({
        next: (res: any) => {
          if (res.succeeded) {
            this.showSuccess(
              res.message ||
                (this.isEditMode()
                  ? `تم تحديث ${this.entityName()} بنجاح!`
                  : `تم إضافة ${this.entityName()} بنجاح!`)
            );

            // === هنا الإضافة الذكية للمصفوفة مباشرة بدون انتظار ===
            if (this.isEditMode()) {
              // إذا كان تعديل، نقوم بتحديث العنصر داخل المصفوفة الحالية
              this.items.update(items =>
                items.map(item => (item.id === res.data.id ? res.data : item))
              );
            } else {
              // إذا كان إضافة جديدة، نقوم بوضعه في "أول" المصفوفة مباشرة ليرى المستخدم النتيجة فوراً
              this.items.update(items => [res.data, ...items]);
              // نحدث العد الكلي
              this.totalCount.update(count => count + 1);
            }

            this.resetForm();
            this.loadPaginatedData();
          } else {
            this.showError(res.message || 'تعذر إتمام العملية المطلوبة.');
          }
        },
      });
  }

  // حذف عنصر
  deleteItem(id: number) {
    if (!confirm(`هل أنت متأكد من رغبتك في حذف هذا الـ ${this.entityName()} نهائياً؟`)) {
      return;
    }

    this.loading.set(true);
    this.clearAlerts();

    this.crudService()
      .delete(id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false)),
        catchError(error => {
          this.showError(error.message || 'حدث خطأ أثناء محاولة الحذف');
          return of({
            succeeded: false,
            message: error.message,
            data: null,
            statusCode: 500,
            errors: null,
          });
        })
      )
      .subscribe({
        next: (res: any) => {
          if (res.succeeded) {
            this.showSuccess(res.message || `تم حذف ${this.entityName()} بنجاح!`);
            if (this.items().length === 1 && this.pageNumber() > 1) {
              this.pageNumber.update(p => p - 1);
            }
            this.loadPaginatedData();
          } else {
            this.showError(res.message || `فشل في حذف ${this.entityName()}.`);
          }
        },
      });
  }

  // تعبئة البيانات للتعديل
  editItem(item: T) {
    this.formData.set({ ...item });
    this.isEditMode.set(true);
    this.clearAlerts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // التبديل بين الصفحات
  changePage(newPage: number) {
    if (newPage >= 1 && newPage <= this.totalPages()) {
      this.pageNumber.set(newPage);
      this.loadPaginatedData();
    }
  }

  resetForm() {
    this.formData.set({ name: '' } as T);
    this.isEditMode.set(false);
  }

  private showSuccess(msg: string) {
    this.successMessage.set(msg);
    setTimeout(() => this.successMessage.set(null), 4000);
  }

  private showError(msg: string) {
    this.errorMessage.set(msg);
    setTimeout(() => this.errorMessage.set(null), 5000);
  }

  private clearAlerts() {
    this.errorMessage.set(null);
    this.successMessage.set(null);
  }
}
