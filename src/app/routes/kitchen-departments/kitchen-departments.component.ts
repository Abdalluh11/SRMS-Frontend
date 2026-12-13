import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize, forkJoin, Observable } from 'rxjs';
import {
  ApiEnvelope,
  KitchenDepartmentCreatePayload,
  KitchenDepartmentManagementService,
  KitchenDepartmentOptions,
  KitchenDepartmentRecord,
  KitchenDepartmentUpdatePayload,
  KitchenOption,
} from './kitchen-department-management.service';
import { BranchContextService } from '../orders/branch-context.service';

interface DepartmentForm {
  id: number | null;
  name: string;
  userName: string;
  email: string;
  password: string;
  confirmPassword: string;
  kitchenId: number | null;
  isActive: boolean;
}

@Component({
  selector: 'app-kitchen-departments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './kitchen-departments.component.html',
  styleUrl: './kitchen-departments.component.scss',
})
export class KitchenDepartmentsComponent {
  private readonly service = inject(KitchenDepartmentManagementService);
  private readonly branchContext = inject(BranchContextService);
  readonly branchId = this.branchContext.branchId;

  readonly departments = signal<KitchenDepartmentRecord[]>([]);
  readonly kitchens = signal<KitchenOption[]>([]);
  readonly searchQuery = signal('');
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly deletingId = signal<number | null>(null);
  readonly errorMessage = signal('');
  readonly noticeMessage = signal('');
  readonly formError = signal('');
  readonly dialogOpen = signal(false);
  readonly expandedId = signal<number | null>(null);

  form: DepartmentForm = this.newForm();

  readonly filteredDepartments = computed(() => {
    const query = this.searchQuery().trim().toLocaleLowerCase();
    if (!query) return this.departments();
    return this.departments().filter(department =>
      [
        department.name,
        department.userName,
        department.email,
        department.kitchenName,
        department.subInventoryName,
        ...department.products.map(product => product.name),
        String(department.id),
      ]
        .filter(Boolean)
        .join(' ')
        .toLocaleLowerCase()
        .includes(query)
    );
  });

  readonly activeCount = computed(() => this.departments().filter(item => item.isActive).length);
  readonly productCount = computed(() => this.departments().reduce((sum, item) => sum + item.products.length, 0));

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    forkJoin({ departments: this.service.getDepartments(this.branchId()), options: this.service.getOptions(this.branchId()) })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ departments, options }) => {
          this.departments.set(this.unwrap(departments) ?? []);
          const rawChoices = this.unwrap(options) as KitchenDepartmentOptions | KitchenDepartmentOptions[] | null;
          const choices = Array.isArray(rawChoices) ? rawChoices[0] : rawChoices;
          this.kitchens.set(choices?.kitchens ?? []);
        },
        error: error => {
          this.departments.set([]);
          this.kitchens.set([]);
          this.errorMessage.set(this.errorText(error, 'تعذّر تحميل أقسام المطابخ. تحقق من اتصال الخادم ثم أعد المحاولة.'));
        },
      });
  }

  openCreateDialog(): void {
    this.form = this.newForm();
    this.form.kitchenId = this.kitchens()[0]?.id ?? null;
    this.formError.set('');
    this.dialogOpen.set(true);
  }

  openEditDialog(department: KitchenDepartmentRecord): void {
    this.form = {
      id: department.id,
      name: department.name,
      userName: department.userName,
      email: department.email,
      password: '',
      confirmPassword: '',
      kitchenId: department.kitchenId,
      isActive: department.isActive,
    };
    this.formError.set('');
    this.dialogOpen.set(true);
  }

  closeDialog(): void {
    if (!this.saving()) this.dialogOpen.set(false);
  }

  toggleProducts(id: number): void {
    this.expandedId.set(this.expandedId() === id ? null : id);
  }

  saveDepartment(): void {
    this.formError.set('');
    const name = this.form.name.trim();
    const userName = this.form.userName.trim();
    const email = this.form.email.trim();
    const kitchenId = Number(this.form.kitchenId);
    if (!name || name.length > 255) return this.formError.set('اسم القسم مطلوب وبحد أقصى 255 حرفًا.');
    if (!userName || userName.length > 100) return this.formError.set('اسم المستخدم مطلوب وبحد أقصى 100 حرف.');
    if (!/^\S+@\S+\.\S+$/.test(email)) return this.formError.set('أدخل بريدًا إلكترونيًا صحيحًا.');
    if (!this.kitchens().some(kitchen => kitchen.id === kitchenId)) return this.formError.set('اختر مطبخًا صحيحًا.');

    if (this.form.id === null) {
      if (this.form.password.length < 6 || this.form.password.length > 100)
        return this.formError.set('كلمة المرور مطلوبة ويجب أن تكون بين 6 و100 أحرف.');
      if (this.form.password !== this.form.confirmPassword)
        return this.formError.set('تأكيد كلمة المرور غير مطابق.');
      const payload: KitchenDepartmentCreatePayload = {
        name, userName, email, password: this.form.password, confirmPassword: this.form.confirmPassword, kitchenId,
      };
      this.submit(this.service.createDepartment(payload), 'تمت إضافة القسم وإنشاء حسابه ومخزنه الفرعي.');
      return;
    }

    const payload: KitchenDepartmentUpdatePayload = { name, userName, email, kitchenId, isActive: this.form.isActive };
    this.submit(this.service.updateDepartment(this.form.id, payload), 'تم تحديث القسم وحالة حسابه.');
  }

  deleteDepartment(department: KitchenDepartmentRecord): void {
    if (!window.confirm(`سيتم تعطيل حساب «${department.name}» وأرشفة مخزنه الفرعي. هل تريد المتابعة؟`)) return;
    this.deletingId.set(department.id);
    this.errorMessage.set('');
    this.service.deleteDepartment(department.id).pipe(finalize(() => this.deletingId.set(null))).subscribe({
      next: response => {
        if (!this.succeeded(response)) return this.errorMessage.set(this.message(response) || 'تعذّر حذف القسم.');
        this.noticeMessage.set('تم حذف القسم منطقيًا مع الحفاظ على المنتجات التاريخية.');
        this.load();
      },
      error: error => this.errorMessage.set(this.errorText(error, 'تعذّر حذف القسم.')),
    });
  }

  kitchenLabel(department: KitchenDepartmentRecord): string {
    return department.kitchenName || `مطبخ #${department.kitchenId}`;
  }

  private submit<T>(request: Observable<ApiEnvelope<T>>, successMessage: string): void {
    this.saving.set(true);
    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: response => {
        if (!this.succeeded(response)) return this.formError.set(this.message(response) || 'تعذّر حفظ بيانات القسم.');
        this.dialogOpen.set(false);
        this.noticeMessage.set(successMessage);
        this.load();
      },
      error: error => this.formError.set(this.errorText(error, 'تعذّر حفظ بيانات القسم.')),
    });
  }

  private newForm(): DepartmentForm {
    return { id: null, name: '', userName: '', email: '', password: '', confirmPassword: '', kitchenId: null, isActive: true };
  }

  private unwrap<T>(response: ApiEnvelope<T> | T): T {
    if (response && typeof response === 'object') {
      const envelope = response as ApiEnvelope<T>;
      if (envelope.data !== undefined) return envelope.data;
      if (envelope.Data !== undefined) return envelope.Data;
    }
    return response as T;
  }

  private succeeded(response: ApiEnvelope<unknown>): boolean {
    return response.succeeded === true || response.Succeeded === true;
  }

  private message(response: ApiEnvelope<unknown>): string {
    return response.message ?? response.Message ?? '';
  }

  private errorText(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      const body = error.error as { message?: unknown; Message?: unknown; title?: unknown } | string | null;
      if (typeof body === 'string' && body.trim()) return body;
      if (body && typeof body === 'object') {
        if (typeof body.message === 'string') return body.message;
        if (typeof body.Message === 'string') return body.Message;
        if (typeof body.title === 'string') return body.title;
      }
    }
    return fallback;
  }
}
