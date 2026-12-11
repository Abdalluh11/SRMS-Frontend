import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';

interface Employee {
  userId: number | null;
  userName: string | null;
  email: string | null;
  isActive: boolean | null;
  roleName: string | null;
  firstName: string | null;
  middleName: string | null;
  lastName: string | null;
  phoneNumber: string | null;
  jobName: string | null;
  departmentName: string | null;
  hireDate: string | null;
}

interface ApiResponse<T> {
  succeeded: boolean;
  data: T;
  message?: string;
}

@Component({
  selector: 'app-employees',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './employees.component.html',
  styleUrl: './employees.component.scss',
})
export class EmployeesComponent {
  private readonly http = inject(HttpClient);

  readonly employees = signal<Employee[]>([]);
  readonly searchQuery = signal('');
  readonly loading = signal(false);
  readonly errorMessage = signal('');

  readonly filteredEmployees = computed(() => {
    const query = this.searchQuery().trim().toLocaleLowerCase();
    if (!query) return this.employees();

    return this.employees().filter(employee =>
      [
        this.fullName(employee),
        employee.userName,
        employee.email,
        employee.phoneNumber,
        employee.jobName,
        employee.departmentName,
        employee.roleName,
      ]
        .filter(Boolean)
        .some(value => value!.toLocaleLowerCase().includes(query))
    );
  });

  readonly activeCount = computed(
    () => this.employees().filter(employee => employee.isActive === true).length
  );

  readonly departmentCount = computed(
    () => new Set(this.employees().map(employee => employee.departmentName).filter(Boolean)).size
  );

  constructor() {
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.http
      .get<ApiResponse<Employee[]>>('/Employee')
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: response => {
          if (!response?.succeeded || !Array.isArray(response.data)) {
            this.employees.set([]);
            this.errorMessage.set(response?.message || 'تعذّر تحميل بيانات الموظفين.');
            return;
          }

          this.employees.set(response.data);
        },
        error: () => {
          this.employees.set([]);
          this.errorMessage.set('تعذّر الاتصال بالخادم. تحقق من تشغيل الـAPI ثم أعد المحاولة.');
        },
      });
  }

  fullName(employee: Employee): string {
    return [employee.firstName, employee.middleName, employee.lastName]
      .filter(Boolean)
      .join(' ')
      .trim() || employee.userName || '—';
  }
}
