import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize, Observable } from 'rxjs';
import {
  EmployeeApiResponse,
  EmployeeCreateRequest,
  EmployeeDirectoryItem,
  EmployeeLookupOption,
  EmployeeUpdateRequest,
} from './employee-directory.models';
import { EmployeeService } from './employee.service';

@Component({
  selector: 'app-employees',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './employees.component.html',
  styleUrl: './employees.component.scss',
})
export class EmployeesComponent {
  private readonly employeeService = inject(EmployeeService);
  private readonly fb = inject(FormBuilder);

  readonly employees = signal<EmployeeDirectoryItem[]>([]);
  readonly departments = signal<EmployeeLookupOption[]>([]);
  readonly roles = signal<EmployeeLookupOption[]>([]);
  readonly searchQuery = signal('');
  readonly loading = signal(false);
  readonly loadingDetails = signal(false);
  readonly lookupsLoading = signal(false);
  readonly saving = signal(false);
  readonly deletingId = signal<number | null>(null);
  readonly formVisible = signal(false);
  readonly editingEmployee = signal<EmployeeDirectoryItem | null>(null);
  readonly errorMessage = signal('');
  readonly formError = signal('');
  readonly lookupError = signal('');

  readonly form = this.fb.group({
    userName: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(256)]],
    firstName: ['', [Validators.required, Validators.maxLength(255)]],
    middleName: ['', [Validators.maxLength(255)]],
    lastName: ['', [Validators.required, Validators.maxLength(255)]],
    phone: ['', [Validators.maxLength(255)]],
    salary: [null as number | null, [Validators.min(0)]],
    departmentId: [null as number | null, [Validators.required, Validators.min(1)]],
    roleId: [null as number | null, [Validators.required, Validators.min(1)]],
    jobName: ['OtherEmployee', Validators.required],
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required],
    isActive: [true],
  });

  readonly filteredEmployees = computed(() => {
    const query = this.searchQuery().trim().toLocaleLowerCase();
    if (!query) return this.employees();

    return this.employees().filter(employee => {
      const values = [
        this.fullName(employee),
        employee.userName,
        employee.email,
        employee.phoneNumber,
        employee.phones,
        employee.jobName,
        employee.departmentName,
        employee.roleName,
      ].filter((value): value is string => typeof value === 'string' && value.length > 0);
      return values.some(value => value.toLocaleLowerCase().includes(query));
    });
  });

  readonly activeCount = computed(
    () => this.employees().filter(employee => employee.isActive === true).length
  );

  readonly departmentCount = computed(
    () => new Set(this.employees().map(employee => employee.departmentName).filter(Boolean)).size
  );

  constructor() {
    this.loadEmployees();
    this.loadLookups();
  }

  loadEmployees(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.employeeService
      .getEmployees()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: response => {
          if (!response?.succeeded || !Array.isArray(response.data)) {
            this.employees.set([]);
            this.errorMessage.set(response?.message || 'تعذّر تحميل بيانات الموظفين.');
            return;
          }
          this.employees.set(response.data.map(employee => this.normalizeEmployee(employee)));
        },
        error: error => {
          this.employees.set([]);
          this.errorMessage.set(this.getErrorMessage(error, 'تعذّر تحميل بيانات الموظفين.'));
        },
      });
  }

  loadLookups(): void {
    this.lookupsLoading.set(true);
    this.lookupError.set('');
    let completed = 0;
    const finish = () => {
      completed += 1;
      if (completed === 2) this.lookupsLoading.set(false);
    };

    this.employeeService.getDepartments().subscribe({
      next: response => {
        if (response?.succeeded && Array.isArray(response.data)) {
          this.departments.set(response.data);
        } else {
          this.lookupError.set(response?.message || 'تعذّر تحميل الأقسام.');
        }
        finish();
      },
      error: error => {
        this.lookupError.set(this.getErrorMessage(error, 'تعذّر تحميل الأقسام.'));
        finish();
      },
    });

    this.employeeService.getRoles().subscribe({
      next: response => {
        if (response?.succeeded && Array.isArray(response.data)) {
          this.roles.set(response.data);
        } else {
          this.lookupError.set(response?.message || 'تعذّر تحميل الأدوار.');
        }
        finish();
      },
      error: error => {
        this.lookupError.set(this.getErrorMessage(error, 'تعذّر تحميل الأدوار.'));
        finish();
      },
    });
  }

  openCreateForm(): void {
    this.editingEmployee.set(null);
    this.formError.set('');
    this.setPasswordRequired(true);
    this.setRoleRequired(true);
    this.form.reset({
      userName: '',
      email: '',
      firstName: '',
      middleName: '',
      lastName: '',
      phone: '',
      salary: null,
      departmentId: null,
      roleId: null,
      jobName: 'OtherEmployee',
      password: '',
      confirmPassword: '',
      isActive: true,
    });
    this.formVisible.set(true);
  }

  openEditForm(employee: EmployeeDirectoryItem): void {
    if (!employee.userId) return;

    this.editingEmployee.set(employee);
    this.formError.set('');
    this.loadingDetails.set(true);
    this.setPasswordRequired(false);
    this.setRoleRequired(false);
    this.form.reset({
      userName: employee.userName || '',
      email: employee.email || '',
      firstName: employee.firstName || '',
      middleName: employee.middleName || '',
      lastName: employee.lastName || '',
      phone: employee.phoneNumber || employee.phones || '',
      salary: employee.salary,
      departmentId: employee.departmentId,
      roleId: null,
      jobName: employee.jobName || 'OtherEmployee',
      password: '',
      confirmPassword: '',
      isActive: employee.isActive ?? true,
    });
    this.formVisible.set(true);

    this.employeeService
      .getEmployeeById(employee.userId)
      .pipe(finalize(() => this.loadingDetails.set(false)))
      .subscribe({
        next: response => {
          const detailedEmployee = Array.isArray(response?.data) ? response.data[0] : undefined;
          if (!response?.succeeded || !detailedEmployee) {
            this.formError.set(response?.message || 'تعذّر العثور على بيانات الموظف.');
            return;
          }
          this.form.patchValue({
            userName: detailedEmployee.userName || '',
            email: detailedEmployee.email || '',
            firstName: detailedEmployee.firstName || '',
            middleName: detailedEmployee.middleName || '',
            lastName: detailedEmployee.lastName || '',
            phone: detailedEmployee.phoneNumber || detailedEmployee.phones || '',
            salary: detailedEmployee.salary,
            departmentId: detailedEmployee.departmentId,
            jobName: detailedEmployee.jobName || 'OtherEmployee',
            isActive: detailedEmployee.isActive ?? true,
          });
          this.editingEmployee.set(detailedEmployee);
        },
        error: error => {
          this.formError.set(this.getErrorMessage(error, 'تعذّر تحميل تفاصيل الموظف.'));
        },
      });
  }

  closeForm(): void {
    if (this.saving()) return;
    this.formVisible.set(false);
    this.editingEmployee.set(null);
    this.formError.set('');
  }

  saveEmployee(): void {
    this.formError.set('');
    this.form.markAllAsTouched();
    if (this.form.invalid || this.loadingDetails()) return;

    const value = this.form.getRawValue();
    const editing = this.editingEmployee();
    if (!editing && value.password !== value.confirmPassword) {
      this.formError.set('تأكيد كلمة المرور غير مطابق.');
      return;
    }

    let request$: Observable<EmployeeApiResponse<unknown>>;
    if (editing?.userId) {
      const request: EmployeeUpdateRequest = {
        userName: value.userName!.trim(),
        email: value.email!.trim(),
        firstName: value.firstName!.trim(),
        middleName: value.middleName?.trim() || '',
        lastName: value.lastName!.trim(),
        phone: value.phone?.trim() || null,
        salary: value.salary,
        departmentId: Number(value.departmentId),
        isActive: Boolean(value.isActive),
      };
      request$ = this.employeeService.updateEmployee(editing.userId, request);
    } else {
      if (value.roleId == null || value.departmentId == null) {
        this.formError.set('اختر الدور والقسم للموظف.');
        return;
      }
      const request: EmployeeCreateRequest = {
        userName: value.userName!.trim(),
        email: value.email!.trim(),
        password: value.password!,
        confirmPassword: value.confirmPassword!,
        roleId: Number(value.roleId),
        firstName: value.firstName!.trim(),
        middleName: value.middleName?.trim() || '',
        lastName: value.lastName!.trim(),
        phone: value.phone?.trim() || null,
        salary: value.salary,
        jobName: value.jobName!,
        departmentId: Number(value.departmentId),
      };
      request$ = this.employeeService.createEmployee(request);
    }

    this.saving.set(true);
    request$
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: response => {
          if (!this.isSuccessfulResponse(response)) {
            this.formError.set(response?.message || 'تعذّر حفظ بيانات الموظف.');
            return;
          }
          this.formVisible.set(false);
          this.editingEmployee.set(null);
          this.loadEmployees();
        },
        error: error => {
          this.formError.set(this.getErrorMessage(error, 'تعذّر حفظ بيانات الموظف.'));
        },
      });
  }

  deleteEmployee(employee: EmployeeDirectoryItem): void {
    if (!employee.userId || this.deletingId() !== null) return;
    const confirmed = window.confirm(
      `سيتم حذف ${this.fullName(employee)} منطقيًا مع الاحتفاظ بالبيانات والسجلات التاريخية. يشترط أن يكون رصيد حسابه المحاسبي صفرًا. هل تريد المتابعة؟`
    );
    if (!confirmed) return;

    this.deletingId.set(employee.userId);
    this.employeeService
      .deleteEmployee(employee.userId)
      .pipe(finalize(() => this.deletingId.set(null)))
      .subscribe({
        next: response => {
          if (!this.isSuccessfulResponse(response)) {
            this.errorMessage.set(response?.message || 'تعذّر حذف الموظف.');
            return;
          }
          this.loadEmployees();
        },
        error: error => {
          this.errorMessage.set(this.getErrorMessage(error, 'تعذّر حذف الموظف.'));
        },
      });
  }

  fullName(employee: EmployeeDirectoryItem): string {
    return [employee.firstName, employee.middleName, employee.lastName]
      .filter(Boolean)
      .join(' ')
      .trim() || employee.userName || '—';
  }

  phone(employee: EmployeeDirectoryItem): string {
    return employee.phoneNumber || employee.phones || '—';
  }

  jobNameLabel(value: string | null): string {
    const labels: Record<string, string> = {
      Admin: 'مدير نظام',
      Cashier: 'أمين صندوق',
      DeliveryPerson: 'مندوب توصيل',
      InventoryManager: 'مدير مخزون',
      ProductionManager: 'مدير إنتاج',
      OtherEmployee: 'موظف آخر',
    };
    return value ? labels[value] || value : '—';
  }

  private setPasswordRequired(required: boolean): void {
    const password = this.form.controls.password;
    const confirmPassword = this.form.controls.confirmPassword;
    password.setValidators(required ? [Validators.required, Validators.minLength(8)] : []);
    confirmPassword.setValidators(required ? [Validators.required] : []);
    password.updateValueAndValidity();
    confirmPassword.updateValueAndValidity();
  }

  private setRoleRequired(required: boolean): void {
    const roleId = this.form.controls.roleId;
    roleId.setValidators(required ? [Validators.required, Validators.min(1)] : []);
    roleId.updateValueAndValidity();
  }

  private normalizeEmployee(value: unknown): EmployeeDirectoryItem {
    const source = value && typeof value === 'object'
      ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key.toLowerCase(), item]))
      : {};
    const read = (...keys: string[]): unknown => {
      for (const key of keys) {
        const item = source[key.toLowerCase()];
        if (item !== undefined && item !== null) return item;
      }
      return null;
    };
    const asText = (item: unknown): string | null =>
      item === null || item === undefined || item === '' ? null : String(item);
    const asNumber = (item: unknown): number | null => {
      if (item === null || item === undefined || item === '') return null;
      const number = Number(item);
      return Number.isFinite(number) ? number : null;
    };
    const activeValue = read('isActive');

    return {
      userId: asNumber(read('userId', 'employeeId', 'id')),
      userName: asText(read('userName', 'username')),
      email: asText(read('email')),
      isActive: typeof activeValue === 'boolean'
        ? activeValue
        : activeValue === null ? null : ['true', '1', 'yes'].includes(String(activeValue).toLowerCase()),
      roleName: asText(read('roleName')),
      firstName: asText(read('firstName', 'givenName')),
      middleName: asText(read('middleName')),
      lastName: asText(read('lastName', 'familyName')),
      phoneNumber: asText(read('phoneNumber', 'phone')),
      phones: asText(read('phones')),
      salary: asNumber(read('salary')),
      jobName: asText(read('jobName')),
      departmentId: asNumber(read('departmentId')),
      departmentName: asText(read('departmentName')),
      hireDate: asText(read('hireDate')),
    };
  }

  private isSuccessfulResponse(response: EmployeeApiResponse<unknown> | null | undefined): boolean {
    return response?.succeeded === true;
  }

  private getErrorMessage(error: unknown, fallback: string): string {
    if (!(error instanceof HttpErrorResponse)) return fallback;

    const body = error.error as { message?: unknown; errors?: unknown } | string | null;
    if (typeof body === 'string' && body.trim()) return body;
    if (body && typeof body === 'object') {
      if (typeof body.message === 'string' && body.message.trim()) return body.message;
      if (body.errors && typeof body.errors === 'object') {
        const messages = Object.values(body.errors as Record<string, unknown>)
          .flatMap(value => Array.isArray(value) ? value : [value])
          .filter((value): value is string => typeof value === 'string');
        if (messages.length) return messages.join(' ');
      }
    }
    return fallback;
  }
}
