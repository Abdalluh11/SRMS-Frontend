import { CommonModule } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs/operators';
import {
  ApiEnvelope,
  SessionCreatePayload,
  SessionManagementService,
  SessionRecord,
  SessionUpdatePayload,
} from './session-management.service';

interface SessionForm {
  userName: string;
  email: string;
  password: string;
  confirmPassword: string;
  tableNumber: string;
  status: boolean;
  isActive: boolean;
}

@Component({
  selector: 'app-session-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './session-management.component.html',
  styleUrl: './session-management.component.scss',
})
export class SessionManagementComponent {
  private readonly sessionService = inject(SessionManagementService);
  private readonly destroyRef = inject(DestroyRef);

  readonly sessions = signal<SessionRecord[]>([]);
  readonly searchQuery = signal('');
  readonly loading = signal(false);
  readonly dialogOpen = signal(false);
  readonly saving = signal(false);
  readonly deletingId = signal<number | null>(null);
  readonly errorMessage = signal('');
  readonly formError = signal('');
  readonly noticeMessage = signal('');
  readonly editingSession = signal<SessionRecord | null>(null);

  form: SessionForm = this.emptyForm();

  readonly filteredSessions = computed(() => {
    const query = this.searchQuery().trim().toLocaleLowerCase();
    if (!query) return this.sessions();

    return this.sessions().filter(session =>
      [
        session.id,
        session.userId,
        session.userName,
        session.email,
        session.tableNumber,
        session.feedbackSourceId,
      ].some(value => String(value ?? '').toLocaleLowerCase().includes(query))
    );
  });

  readonly activeSessionCount = computed(
    () => this.sessions().filter(session => session.status).length
  );
  readonly enabledAccountCount = computed(
    () => this.sessions().filter(session => session.isActive === true).length
  );

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.sessionService
      .getSessions()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false))
      )
      .subscribe({
        next: response => {
          if (!this.responseSucceeded(response)) {
            this.errorMessage.set(this.responseMessage(response) || 'تعذّر تحميل الجلسات.');
            this.sessions.set([]);
            return;
          }
          this.sessions.set(response.data ?? response.Data ?? []);
        },
        error: error => {
          this.sessions.set([]);
          this.errorMessage.set(
            this.errorText(error, 'تعذّر تحميل الجلسات من الخادم. تحقق من الصلاحية والاتصال ثم أعد المحاولة.')
          );
        },
      });
  }

  openCreateDialog(): void {
    this.editingSession.set(null);
    this.form = this.emptyForm();
    this.formError.set('');
    this.dialogOpen.set(true);
  }

  openEditDialog(session: SessionRecord): void {
    this.editingSession.set(session);
    this.form = {
      ...this.emptyForm(),
      tableNumber: session.tableNumber ?? '',
      status: session.status,
      isActive: session.isActive ?? true,
    };
    this.formError.set('');
    this.dialogOpen.set(true);
  }

  closeDialog(): void {
    if (this.saving()) return;
    this.dialogOpen.set(false);
    this.form = this.emptyForm();
    this.editingSession.set(null);
    this.formError.set('');
  }

  saveSession(): void {
    this.formError.set('');
    const tableNumber = this.form.tableNumber.trim();
    if (!tableNumber) {
      this.formError.set('رقم الطاولة مطلوب.');
      return;
    }
    if (tableNumber.length > 255) {
      this.formError.set('يجب ألا يتجاوز رقم الطاولة 255 حرفًا.');
      return;
    }

    const editingSession = this.editingSession();
    let request;
    if (editingSession) {
      const payload: SessionUpdatePayload = {
        tableNumber,
        status: this.form.status,
        isActive: this.form.isActive,
      };
      request = this.sessionService.updateSession(editingSession.id, payload);
    } else {
      const userName = this.form.userName.trim();
      const email = this.form.email.trim();
      if (!userName || userName.length > 100) {
        this.formError.set('اسم المستخدم مطلوب ويجب ألا يتجاوز 100 حرف.');
        return;
      }
      if (!email || email.length > 256 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        this.formError.set('أدخل بريدًا إلكترونيًا صحيحًا.');
        return;
      }
      if (!this.form.password) {
        this.formError.set('كلمة المرور مطلوبة.');
        return;
      }
      if (this.form.password !== this.form.confirmPassword) {
        this.formError.set('كلمتا المرور غير متطابقتين.');
        return;
      }

      const payload: SessionCreatePayload = {
        userName,
        email,
        password: this.form.password,
        confirmPassword: this.form.confirmPassword,
        tableNumber,
      };
      request = this.sessionService.createSession(payload);
    }

    this.saving.set(true);
    request
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.saving.set(false))
      )
      .subscribe({
        next: response => {
          if (!this.responseSucceeded(response)) {
            this.formError.set(this.responseMessage(response) || 'تعذّر حفظ بيانات الجلسة.');
            return;
          }
          this.dialogOpen.set(false);
          this.noticeMessage.set(
            editingSession
              ? 'تم تحديث بيانات الجلسة وحالة الحساب دون تغيير بيانات الدخول أو مصدر التغذية الراجعة.'
              : 'تم إنشاء حساب الجلسة وربطه بنجاح.'
          );
          this.form = this.emptyForm();
          this.editingSession.set(null);
          this.load();
        },
        error: error => this.formError.set(this.errorText(error, 'تعذّر حفظ بيانات الجلسة.')),
      });
  }

  deleteSession(session: SessionRecord): void {
    const confirmed = window.confirm(
      `سيتم حذف حساب المستخدم المرتبط بالمعرّف ${session.userId} وحذف الجلسة منطقيًا. قد يؤثر ذلك على إسناد المبيعات اليومية؛ سيبقى FeedbackSource (${session.feedbackSourceId}) كما هو. هل تريد المتابعة؟`
    );
    if (!confirmed) return;

    this.deletingId.set(session.id);
    this.errorMessage.set('');
    this.noticeMessage.set('');
    this.sessionService
      .deleteSession(session.id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.deletingId.set(null))
      )
      .subscribe({
        next: response => {
          if (!this.responseSucceeded(response)) {
            this.errorMessage.set(this.responseMessage(response) || 'تعذّر حذف الجلسة.');
            return;
          }
          this.noticeMessage.set('تم حذف حساب المستخدم والجلسة، وأُبقي FeedbackSource دون تغيير.');
          this.load();
        },
        error: error =>
          (this.errorMessage.set(this.errorText(error, 'تعذّر حذف الجلسة والحساب المرتبط.'))),
      });
  }

  formatDate(value: string): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat('ar', { dateStyle: 'medium' }).format(date);
  }

  private emptyForm(): SessionForm {
    return {
      userName: '',
      email: '',
      password: '',
      confirmPassword: '',
      tableNumber: '',
      status: true,
      isActive: true,
    };
  }

  private responseSucceeded(response: ApiEnvelope<unknown>): boolean {
    return response.succeeded === true || response.Succeeded === true;
  }

  private responseMessage(response: ApiEnvelope<unknown>): string {
    return response.message ?? response.Message ?? '';
  }

  private errorText(error: unknown, fallback: string): string {
    const value = error as { error?: unknown; message?: string };
    const body = value?.error;
    if (typeof body === 'string') return body;
    if (body && typeof body === 'object') {
      const response = body as {
        message?: string;
        Message?: string;
        errors?: unknown;
        Errors?: unknown;
      };
      const message = response.message ?? response.Message;
      if (message) return message;
      const errors = response.errors ?? response.Errors;
      if (Array.isArray(errors)) return errors.join(' ');
      if (errors && typeof errors === 'object') {
        const messages = Object.values(errors as Record<string, unknown>)
          .flatMap(entry => (Array.isArray(entry) ? entry : [entry]))
          .filter((entry): entry is string => typeof entry === 'string');
        if (messages.length) return messages.join(' ');
      }
    }
    return value?.message ?? fallback;
  }
}
