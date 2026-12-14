import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import {
  PosCashier,
  PosManagementData,
  PosManagementService,
  PosSale,
  OrderPayment,
} from './pos-management.service';

type Pane = 'pos' | 'assignments' | 'payments';

@Component({
  selector: 'app-pos-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pos-management.component.html',
  styleUrl: './pos-management.component.scss',
})
export class PosManagementComponent {
  private readonly service = inject(PosManagementService);
  data: PosManagementData = {
    posSales: [],
    assignments: [],
    payments: [],
    paymentMethods: [],
    accounts: [],
    cashiers: [],
    orders: [],
  };
  pane: Pane = 'pos';
  loading = false;
  saving = false;
  error = '';
  notice = '';
  posEditId: number | null = null;
  assignmentEditId: number | null = null;
  paymentEditId: number | null = null;

  posForm = { paymentMethodId: 0, accountId: 0, description: '', type: '' };
  assignmentForm = { cashierId: 0, posId: 0, startDate: '', endDate: '' };
  paymentForm = { orderId: 0, posId: 0, paymentDate: '', description: '', amount: 0 };

  constructor() {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.service
      .getData()
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: value => {
          this.data = value;
        },
        error: err => {
          this.error = err?.error?.message || 'تعذر تحميل بيانات نقاط البيع.';
        },
      });
  }

  choosePane(pane: Pane): void {
    this.pane = pane;
    this.cancelForms();
    this.error = '';
  }

  editPos(item: PosSale): void {
    this.posEditId = item.id;
    this.posForm = {
      paymentMethodId: item.paymentMethodId,
      accountId: item.accountId,
      description: item.description || '',
      type: item.type || '',
    };
  }
  savePos(): void {
    if (!this.posForm.description.trim() || !this.posForm.type.trim())
      return this.setError('أدخل وصف نقطة البيع واختر نوعها.');
    if (this.posEditId !== null && (!this.posForm.paymentMethodId || !this.posForm.accountId))
      return this.setError('اختر نقطة الدفع والحساب.');
    const request =
      this.posEditId === null
        ? this.service.createPos({ description: this.posForm.description, type: this.posForm.type })
        : this.service.updatePos(this.posEditId, this.posForm);
    this.run(
      request,
      this.posEditId === null
        ? 'تم إنشاء نقطة البيع ونقطة الدفع والحساب تلقائيًا.'
        : 'تم حفظ نقطة البيع.'
    );
  }
  deletePos(item: PosSale): void {
    if (confirm('حذف نقطة البيع؟ إذا كانت مرتبطة بإسنادات أو مدفوعات فلن يسمح النظام بحذفها.'))
      this.run(this.service.deletePos(item.id), 'تم حذف نقطة البيع.');
  }

  editAssignment(item: PosCashier): void {
    this.assignmentEditId = item.id;
    this.assignmentForm = {
      cashierId: item.cashierId,
      posId: item.posId,
      startDate: this.dateInput(item.startDate),
      endDate: this.dateInput(item.endDate),
    };
  }
  saveAssignment(): void {
    if (!this.assignmentForm.cashierId || !this.assignmentForm.posId)
      return this.setError('اختر الكاشير ونقطة البيع.');
    const payload = {
      ...this.assignmentForm,
      startDate: this.assignmentForm.startDate || null,
      endDate: this.assignmentForm.endDate || null,
    };
    this.run(
      this.assignmentEditId === null
        ? this.service.createAssignment(payload)
        : this.service.updateAssignment(this.assignmentEditId, payload),
      'تم حفظ إسناد الكاشير.'
    );
  }
  deleteAssignment(item: PosCashier): void {
    if (confirm('حذف إسناد الكاشير؟'))
      this.run(this.service.deleteAssignment(item.id), 'تم حذف الإسناد.');
  }

  editPayment(item: OrderPayment): void {
    this.paymentEditId = item.id;
    this.paymentForm = {
      orderId: item.orderId,
      posId: item.posId,
      paymentDate: this.dateInput(item.paymentDate),
      description: item.description || '',
      amount: item.amount,
    };
  }
  savePayment(): void {
    if (
      !this.paymentForm.orderId ||
      !this.paymentForm.posId ||
      this.paymentForm.amount <= 0 ||
      !this.paymentForm.description.trim()
    )
      return this.setError('اختر الطلب ونقطة البيع وأدخل مبلغًا ووصفًا صحيحين.');
    const payload = { ...this.paymentForm, paymentDate: this.paymentForm.paymentDate || null };
    this.run(
      this.paymentEditId === null
        ? this.service.createPayment(payload)
        : this.service.updatePayment(this.paymentEditId, payload),
      'تم حفظ دفعة الطلب.'
    );
  }
  deletePayment(item: OrderPayment): void {
    if (confirm('حذف سجل الدفعة؟'))
      this.run(this.service.deletePayment(item.id), 'تم حذف سجل الدفعة.');
  }

  cancelForms(): void {
    this.posEditId = this.assignmentEditId = this.paymentEditId = null;
    this.posForm = { paymentMethodId: 0, accountId: 0, description: '', type: '' };
    this.assignmentForm = { cashierId: 0, posId: 0, startDate: '', endDate: '' };
    this.paymentForm = { orderId: 0, posId: 0, paymentDate: '', description: '', amount: 0 };
  }
  choiceLabel(items: { id: number; name?: string }[], id: number): string {
    return items.find(x => x.id === id)?.name || `#${id}`;
  }
  posTypeLabel(type: string): string {
    return (
      ({ local: 'محلي', takeaway: 'سفري', online: 'أونلاين — بنك' } as Record<string, string>)[
        type?.toLowerCase()
      ] || type
    );
  }
  private dateInput(value: string | null): string {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    const pad = (part: number) => String(part).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }
  private run<T>(request: import('rxjs').Observable<T>, success: string): void {
    this.saving = true;
    this.error = '';
    this.notice = '';
    request.pipe(finalize(() => (this.saving = false))).subscribe({
      next: () => {
        this.notice = success;
        this.cancelForms();
        this.load();
      },
      error: err => {
        this.error = err?.error?.message || 'تعذر تنفيذ العملية.';
      },
    });
  }
  private setError(message: string): void {
    this.error = message;
  }
}
