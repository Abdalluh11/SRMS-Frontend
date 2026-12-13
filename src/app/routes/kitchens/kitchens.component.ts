import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize, forkJoin } from 'rxjs';
import {
  ApiEnvelope,
  KitchenCreatePayload,
  KitchenManagementService,
  KitchenManagerOption,
  KitchenRecord,
  KitchenUpdatePayload,
} from './kitchen-management.service';
import { BranchContextService } from '../orders/branch-context.service';

interface KitchenForm {
  id: number | null;
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  managerId: number | null;
  description: string;
  isActive: boolean;
}

@Component({
  selector: 'app-kitchens',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './kitchens.component.html',
  styleUrl: './kitchens.component.scss',
})
export class KitchensComponent {
  private readonly kitchenService = inject(KitchenManagementService);
  private readonly branchContext = inject(BranchContextService);
  readonly branchId = this.branchContext.branchId;

  readonly kitchens = signal<KitchenRecord[]>([]);
  readonly managers = signal<KitchenManagerOption[]>([]);
  readonly kitchenRoleId = signal<number | null>(null);
  readonly searchQuery = signal('');
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly deletingId = signal<number | null>(null);
  readonly errorMessage = signal('');
  readonly noticeMessage = signal('');
  readonly formError = signal('');
  readonly dialogOpen = signal(false);

  form: KitchenForm = this.newForm();

  readonly filteredKitchens = computed(() => {
    const query = this.searchQuery().trim().toLocaleLowerCase();
    if (!query) return this.kitchens();
    return this.kitchens().filter(kitchen =>
      [
        kitchen.name,
        kitchen.email,
        kitchen.description,
        kitchen.managerName,
        kitchen.subInventoryName,
        String(kitchen.id),
      ]
        .filter(Boolean)
        .join(' ')
        .toLocaleLowerCase()
        .includes(query)
    );
  });

  readonly activeCount = computed(() => this.kitchens().filter(kitchen => kitchen.isActive).length);
  readonly inactiveCount = computed(() => this.kitchens().length - this.activeCount());

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    forkJoin({
      kitchens: this.kitchenService.getKitchens(this.branchId()),
      options: this.kitchenService.getOptions(this.branchId()),
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ kitchens, options }) => {
          const records = this.unwrap(kitchens);
          const rawChoices = this.unwrap(options);
          const choices = Array.isArray(rawChoices) ? rawChoices[0] : rawChoices;
          this.kitchens.set(Array.isArray(records) ? records : []);
          this.managers.set(choices?.managers ?? []);
          this.kitchenRoleId.set(choices?.kitchenRoleId ?? null);
          if (this.kitchenRoleId() === null) {
            this.noticeMessage.set('دور Kitchen غير مهيأ؛ يمكن عرض المطابخ وتعديلها، لكن إضافة مطبخ جديد غير متاحة.');
          }
        },
        error: error => {
          this.kitchens.set([]);
          this.managers.set([]);
          this.errorMessage.set(
            this.errorText(error, 'تعذّر تحميل المطابخ أو خيارات المديرين. تحقق من اتصال الخادم ثم أعد المحاولة.')
          );
        },
      });
  }

  openCreateDialog(): void {
    this.form = this.newForm();
    this.form.managerId = this.managers()[0]?.id ?? null;
    this.formError.set('');
    this.dialogOpen.set(true);
  }

  openEditDialog(kitchen: KitchenRecord): void {
    this.form = {
      id: kitchen.id,
      name: kitchen.name,
      email: kitchen.email,
      password: '',
      confirmPassword: '',
      managerId: kitchen.managerId,
      description: kitchen.description ?? '',
      isActive: kitchen.isActive,
    };
    this.formError.set('');
    this.dialogOpen.set(true);
  }

  closeDialog(): void {
    if (this.saving()) return;
    this.dialogOpen.set(false);
    this.formError.set('');
  }

  saveKitchen(): void {
    this.formError.set('');
    const name = this.form.name.trim();
    const email = this.form.email.trim();
    const description = this.form.description.trim();
    if (!name || name.length > 100) {
      this.formError.set('اسم حساب المطبخ مطلوب، وبحد أقصى 100 حرف.');
      return;
    }
    if (!email || email.length > 256 || !/^\S+@\S+\.\S+$/.test(email)) {
      this.formError.set('أدخل بريدًا إلكترونيًا صحيحًا لا يتجاوز 256 حرفًا.');
      return;
    }
    const selectedManagerId = Number(this.form.managerId);
    const managerExists = this.managers().some(manager => manager.id === selectedManagerId);
    if (!this.form.managerId || !managerExists) {
      this.formError.set('اختر مدير إنتاج من القائمة.');
      return;
    }
    if (description.length > 2000) {
      this.formError.set('يجب ألا يتجاوز الوصف 2000 حرف.');
      return;
    }

    const editingId = this.form.id;
    if (editingId === null) {
      if (this.kitchenRoleId() === null) {
        this.formError.set('لا يمكن إضافة مطبخ حتى يتم إعداد دور Kitchen في النظام.');
        return;
      }
      if (this.form.password.length < 6 || this.form.password.length > 100) {
        this.formError.set('كلمة المرور مطلوبة ويجب أن تكون بين 6 و100 أحرف.');
        return;
      }
      if (this.form.password !== this.form.confirmPassword) {
        this.formError.set('تأكيد كلمة المرور غير مطابق.');
        return;
      }

      const payload: KitchenCreatePayload = {
        name,
        email,
        password: this.form.password,
        confirmPassword: this.form.confirmPassword,
        managerId: Number(this.form.managerId),
        description,
      };
      this.submit(this.kitchenService.createKitchen(payload), 'تمت إضافة المطبخ وإنشاء مخزنه الفرعي المرتبط.');
      return;
    }

    const payload: KitchenUpdatePayload = {
      name,
      email,
      managerId: Number(this.form.managerId),
      description,
      isActive: this.form.isActive,
    };
    this.submit(
      this.kitchenService.updateKitchen(editingId, payload),
      'تم تحديث بيانات المطبخ وحالة الحساب.'
    );
  }

  deleteKitchen(kitchen: KitchenRecord): void {
    const message = `سيُعطّل حساب «${kitchen.name}» ويُخفى المطبخ ومخزنه الفرعي منطقيًا مع الاحتفاظ بالسجلات التاريخية. هل تريد المتابعة؟`;
    if (!window.confirm(message)) return;

    this.errorMessage.set('');
    this.noticeMessage.set('');
    this.deletingId.set(kitchen.id);
    this.kitchenService
      .deleteKitchen(kitchen.id)
      .pipe(finalize(() => this.deletingId.set(null)))
      .subscribe({
        next: response => {
          if (!this.responseSucceeded(response)) {
            this.errorMessage.set(this.responseMessage(response) || 'تعذّر حذف المطبخ.');
            return;
          }
          this.noticeMessage.set('تم حذف المطبخ منطقيًا مع الحفاظ على السجلات التاريخية.');
          this.load();
        },
        error: error =>
          this.errorMessage.set(
            this.errorText(error, 'تعذّر حذف المطبخ. قد تكون هناك أقسام مطبخ مرتبطة به.')
          ),
      });
  }

  managerLabel(kitchen: KitchenRecord): string {
    return kitchen.managerName || `مدير إنتاج #${kitchen.managerId}`;
  }

  formatDateStatus(active: boolean): string {
    return active ? 'نشط' : 'غير نشط';
  }

  private submit<T>(request: import('rxjs').Observable<ApiEnvelope<T>>, successMessage: string): void {
    this.saving.set(true);
    this.noticeMessage.set('');
    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: response => {
        if (!this.responseSucceeded(response)) {
          this.formError.set(this.responseMessage(response) || 'تعذّر حفظ بيانات المطبخ.');
          return;
        }
        this.dialogOpen.set(false);
        this.noticeMessage.set(successMessage);
        this.load();
      },
      error: error => this.formError.set(this.errorText(error, 'تعذّر حفظ بيانات المطبخ. راجع المدخلات ثم أعد المحاولة.')),
    });
  }

  private newForm(): KitchenForm {
    return {
      id: null,
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      managerId: null,
      description: '',
      isActive: true,
    };
  }

  private unwrap<T>(response: ApiEnvelope<T> | T): T {
    if (response && typeof response === 'object') {
      const envelope = response as ApiEnvelope<T>;
      if ('data' in envelope && envelope.data !== undefined) return envelope.data;
      if ('Data' in envelope && envelope.Data !== undefined) return envelope.Data;
    }
    return response as T;
  }

  private responseSucceeded(response: ApiEnvelope<unknown>): boolean {
    return response.succeeded === true || response.Succeeded === true;
  }

  private responseMessage(response: ApiEnvelope<unknown>): string {
    return response.message ?? response.Message ?? '';
  }

  private errorText(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      const body = error.error as
        | {
            message?: unknown;
            Message?: unknown;
            title?: unknown;
            errors?: unknown;
            Errors?: unknown;
          }
        | string
        | null;
      if (typeof body === 'string' && body.trim()) return body;
      if (body && typeof body === 'object') {
        if (typeof body.message === 'string' && body.message.trim()) return body.message;
        if (typeof body.Message === 'string' && body.Message.trim()) return body.Message;
        if (typeof body.title === 'string' && body.title.trim()) return body.title;
        const errors = body.errors ?? body.Errors;
        if (errors && typeof errors === 'object') {
          const first = Object.values(errors as Record<string, unknown>).flat()[0];
          if (typeof first === 'string') return first;
        }
      }
    }
    return fallback;
  }
}
