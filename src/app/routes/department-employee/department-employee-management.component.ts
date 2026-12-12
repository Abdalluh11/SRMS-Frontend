import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize, forkJoin } from 'rxjs';
import { DepartmentService } from './department.service';
import { DepartmentEmployee, DepartmentEmployeeAssignment } from '../models/models';

@Component({
  selector: 'app-department-employee-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './department-employee-management.component.html',
  styleUrl: './department-employee-management.component.scss',
})
export class DepartmentEmployeeManagementComponent {
  private readonly departmentService = inject(DepartmentService);

  readonly departments = signal<DepartmentEmployee[]>([]);
  readonly employees = signal<DepartmentEmployeeAssignment[]>([]);
  readonly searchQuery = signal('');
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');
  readonly form = signal<DepartmentEmployee>({ id: 0, name: '' });
  readonly selectedDepartmentByEmployeeId = signal<Record<number, number>>({});

  readonly isEditMode = computed(() => (this.form().id ?? 0) > 0);
  readonly employeesWithDepartment = computed(() => {
    const departmentIds = new Set(this.departments().map(department => department.id));
    return this.employees().filter(
      employee => employee.departmentId !== null && departmentIds.has(employee.departmentId)
    ).length;
  });
  readonly employeesWithoutDepartment = computed(
    () => this.employees().length - this.employeesWithDepartment()
  );
  readonly filteredEmployees = computed(() => {
    const query = this.searchQuery().trim().toLocaleLowerCase();
    if (!query) return this.employees();

    return this.employees().filter(employee =>
      [this.employeeName(employee), employee.userName, employee.jobName, employee.departmentName]
        .filter((value): value is string => Boolean(value))
        .some(value => value.toLocaleLowerCase().includes(query))
    );
  });

  constructor() {
    this.loadData();
  }

  loadData(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    forkJoin({
      departments: this.departmentService.getAll(),
      employees: this.departmentService.getEmployeeAssignments(),
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: response => {
          if (!response.departments?.succeeded || !response.employees?.succeeded) {
            this.errorMessage.set('تعذّر تحميل الأقسام أو ارتباطات الموظفين.');
            return;
          }

          this.departments.set(response.departments.data ?? []);
          this.employees.set(response.employees.data ?? []);
          this.selectedDepartmentByEmployeeId.set(
            Object.fromEntries(
              (response.employees.data ?? []).map(employee => [
                employee.employeeId,
                employee.departmentId ?? 0,
              ])
            )
          );
        },
        error: error => this.errorMessage.set(this.getErrorMessage(error, 'تعذّر تحميل البيانات.')),
      });
  }

  saveDepartment(): void {
    const name = this.form().name.trim();
    if (!name || name.length > 255) {
      this.errorMessage.set('أدخل اسم قسم من 1 إلى 255 حرفًا.');
      return;
    }

    this.clearMessages();
    this.saving.set(true);
    const operation = this.isEditMode()
      ? this.departmentService.edit({ id: this.form().id, name })
      : this.departmentService.create(name);

    operation
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: response => {
          if (!response?.succeeded) {
            this.errorMessage.set(response?.message || 'تعذّر حفظ القسم.');
            return;
          }

          this.successMessage.set(this.isEditMode() ? 'تم تحديث القسم.' : 'تمت إضافة القسم.');
          this.resetForm();
          this.loadData();
        },
        error: error => this.errorMessage.set(this.getErrorMessage(error, 'تعذّر حفظ القسم.')),
      });
  }

  editDepartment(department: DepartmentEmployee): void {
    this.form.set({ ...department });
    this.clearMessages();
  }

  setDepartmentName(name: string): void {
    this.form.update(current => ({ ...current, name }));
  }

  deleteDepartment(department: DepartmentEmployee): void {
    if (!department.id || !window.confirm(`هل تريد حذف قسم «${department.name}»؟`)) return;

    this.clearMessages();
    this.saving.set(true);
    this.departmentService
      .delete(department.id)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: response => {
          if (!response?.succeeded) {
            this.errorMessage.set(response?.message || 'تعذّر حذف القسم.');
            return;
          }

          this.successMessage.set('تم حذف القسم.');
          if (this.form().id === department.id) this.resetForm();
          this.loadData();
        },
        error: error => this.errorMessage.set(this.getErrorMessage(error, 'تعذّر حذف القسم.')),
      });
  }

  setTargetDepartment(employeeId: number, departmentId: number): void {
    this.selectedDepartmentByEmployeeId.update(current => ({
      ...current,
      [employeeId]: departmentId,
    }));
  }

  targetDepartmentId(employeeId: number): number {
    return this.selectedDepartmentByEmployeeId()[employeeId] ?? 0;
  }

  canTransfer(employee: DepartmentEmployeeAssignment): boolean {
    const targetId = this.targetDepartmentId(employee.employeeId);
    return targetId > 0 && targetId !== (employee.departmentId ?? 0);
  }

  transferEmployee(employee: DepartmentEmployeeAssignment): void {
    const departmentId = this.targetDepartmentId(employee.employeeId);
    if (!this.canTransfer(employee)) return;

    this.clearMessages();
    this.saving.set(true);
    this.departmentService
      .assignEmployee(employee.employeeId, departmentId)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: response => {
          if (!response?.succeeded) {
            this.errorMessage.set(response?.message || 'تعذّر نقل الموظف.');
            return;
          }

          const employeeName = this.employeeName(employee);
          this.successMessage.set(`تم نقل ${employeeName} إلى القسم المحدد.`);
          this.loadData();
        },
        error: error => this.errorMessage.set(this.getErrorMessage(error, 'تعذّر نقل الموظف.')),
      });
  }

  employeeName(employee: DepartmentEmployeeAssignment): string {
    return employee.fullName?.trim() || employee.userName || `موظف #${employee.employeeId}`;
  }

  departmentEmployeeCount(departmentId: number | undefined): number {
    return this.employees().filter(employee => employee.departmentId === departmentId).length;
  }

  hasDepartment(departmentId: number): boolean {
    return this.departments().some(department => department.id === departmentId);
  }

  resetForm(): void {
    this.form.set({ id: 0, name: '' });
  }

  private clearMessages(): void {
    this.errorMessage.set('');
    this.successMessage.set('');
  }

  private getErrorMessage(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      const apiMessage = error.error?.message;
      if (typeof apiMessage === 'string' && apiMessage.trim()) return apiMessage;
      if (error.status === 409) return 'لا يمكن حذف قسم مرتبط بموظفين. انقل الموظفين أولاً.';
    }

    if (error instanceof Error && error.message) return error.message;
    return fallback;
  }
}
