import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';

interface Customer {
  id: number;
  userName: string;
  email: string;
  isActive: boolean;
  firstName: string | null;
  middleName: string | null;
  lastName: string | null;
  phone: string | null;
  city: string | null;
  street: string | null;
  apartmentNumber: string | null;
  roleName?: string | null;
}

interface ApiResponse<T> {
  succeeded: boolean;
  data: T;
  message?: string;
}

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './customers.component.html',
  styleUrl: './customers.component.scss',
})
export class CustomersComponent {
  private readonly http = inject(HttpClient);
  private readonly fb = inject(FormBuilder);

  readonly customers = signal<Customer[]>([]);
  readonly searchQuery = signal('');
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly statusUpdatingId = signal<number | null>(null);
  readonly errorMessage = signal('');
  readonly formError = signal('');
  readonly formOpen = signal(false);
  readonly editingCustomer = signal<Customer | null>(null);

  readonly form = this.fb.nonNullable.group({
    userName: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.minLength(8)]],
    firstName: ['', Validators.required],
    middleName: [''],
    lastName: ['', Validators.required],
    phone: [''],
    city: [''],
    street: [''],
    apartmentNumber: [''],
  });

  readonly filteredCustomers = computed(() => {
    const query = this.searchQuery().trim().toLocaleLowerCase();
    if (!query) return this.customers();
    return this.customers().filter(customer =>
      [
        this.fullName(customer),
        customer.userName,
        customer.email,
        customer.phone,
        customer.city,
        customer.street,
        customer.roleName,
      ]
        .filter(Boolean)
        .some(value => value!.toLocaleLowerCase().includes(query))
    );
  });

  readonly activeCount = computed(() => this.customers().filter(customer => customer.isActive).length);
  readonly inactiveCount = computed(() => this.customers().filter(customer => !customer.isActive).length);

  constructor() {
    this.loadCustomers();
  }

  loadCustomers(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.http
      .get<ApiResponse<Customer[]>>('/Customer')
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: response => {
          if (!response?.succeeded || !Array.isArray(response.data)) {
            this.customers.set([]);
            this.errorMessage.set(response?.message || 'تعذّر تحميل بيانات العملاء.');
            return;
          }
          this.customers.set(response.data);
        },
        error: error => {
          this.customers.set([]);
          this.errorMessage.set(this.getErrorMessage(error, 'تعذّر الاتصال بالخادم. تحقق من تشغيل الـAPI ثم أعد المحاولة.'));
        },
      });
  }

  openCreateForm(): void {
    this.editingCustomer.set(null);
    this.form.reset({
      userName: '', email: '', password: '', firstName: '', middleName: '', lastName: '',
      phone: '', city: '', street: '', apartmentNumber: '',
    });
    this.form.controls.password.setValidators([Validators.required, Validators.minLength(8)]);
    this.form.controls.password.updateValueAndValidity();
    this.formError.set('');
    this.formOpen.set(true);
  }

  openEditForm(customer: Customer): void {
    this.editingCustomer.set(customer);
    this.form.reset({
      userName: customer.userName,
      email: customer.email,
      password: '',
      firstName: customer.firstName || '',
      middleName: customer.middleName || '',
      lastName: customer.lastName || '',
      phone: customer.phone || '',
      city: customer.city || '',
      street: customer.street || '',
      apartmentNumber: customer.apartmentNumber || '',
    });
    this.form.controls.password.clearValidators();
    this.form.controls.password.updateValueAndValidity();
    this.formError.set('');
    this.formOpen.set(true);
  }

  closeForm(): void {
    if (this.saving()) return;
    this.formOpen.set(false);
    this.formError.set('');
  }

  saveCustomer(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.formError.set('أكمل الحقول المطلوبة وتأكد من صحة البريد وكلمة المرور قبل الحفظ.');
      return;
    }

    const editing = this.editingCustomer();
    const values = this.form.getRawValue();
    const payload = {
      userName: values.userName.trim(),
      email: values.email.trim(),
      firstName: values.firstName.trim(),
      middleName: values.middleName.trim(),
      lastName: values.lastName.trim(),
      phone: values.phone.trim(),
      city: values.city.trim(),
      street: values.street.trim(),
      apartmentNumber: values.apartmentNumber.trim(),
    };

    this.saving.set(true);
    this.formError.set('');
    const request = editing
      ? this.http.put<ApiResponse<unknown>>(`/Customer/${editing.id}`, payload)
      : this.http.post<ApiResponse<unknown>>('/Customer', { ...payload, password: values.password });

    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: response => {
        if (response?.succeeded === false) {
          this.formError.set(response.message || 'تعذّر حفظ بيانات العميل.');
          return;
        }
        this.formOpen.set(false);
        this.loadCustomers();
      },
      error: error => this.formError.set(this.getErrorMessage(error, 'تعذّر حفظ بيانات العميل.')),
    });
  }

  setActive(customer: Customer, isActive: boolean): void {
    this.statusUpdatingId.set(customer.id);
    this.http
      .patch<ApiResponse<unknown>>(`/Customer/${customer.id}/status`, { isActive })
      .pipe(finalize(() => this.statusUpdatingId.set(null)))
      .subscribe({
        next: response => {
          if (response?.succeeded === false) {
            this.errorMessage.set(response.message || 'تعذّر تحديث حالة العميل.');
            return;
          }
          this.customers.update(list => list.map(item => item.id === customer.id ? { ...item, isActive } : item));
        },
        error: error => this.errorMessage.set(this.getErrorMessage(error, 'تعذّر تحديث حالة العميل.')),
      });
  }

  fullName(customer: Customer): string {
    return [customer.firstName, customer.middleName, customer.lastName].filter(Boolean).join(' ').trim() || '—';
  }

  private getErrorMessage(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      const body = error.error as { message?: string; title?: string; errors?: Record<string, string[]> } | null;
      if (body?.message) return body.message;
      if (body?.title) return body.title;
      const validation = body?.errors ? Object.values(body.errors).flat()[0] : undefined;
      if (validation) return validation;
      if (error.status === 0) return 'تعذّر الاتصال بالخادم. تحقق من تشغيل الـAPI ثم أعد المحاولة.';
    }
    return fallback;
  }
}
