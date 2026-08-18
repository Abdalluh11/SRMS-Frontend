import { Component, OnInit, signal, computed, inject, DestroyRef } from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { catchError, finalize } from 'rxjs/operators';

import { of } from 'rxjs';

import { DepartmentService } from '../department-employee/department.service';

import { DepartmentEmployee } from '../models/models';

// import { CrudPageComponent } from '@shared/crud/crud-components/crud-page';

import { CrudColumn, CrudField } from 'app/shared/crud/models';
// import { CrudTableComponent } from '@shared/crud/crud-components/crud-table';
// import { CrudPaginationComponent } from '@shared/crud/crud-components/crud-pagination';
// import { CrudPageComponent } from '@shared/crud/crud-components/crud-page';
// import { CrudFormComponent } from '@shared/crud/crud-components/crud-form';
// import { DynamicFormComponent } from '@shared/crud/crud-components/dynamic-form/dynamic-form.component';
import { CrudPageComponent } from '@shared/crud/crud-components/crud-page';

@Component({
  selector: 'app-department',
  standalone: true,
  imports: [CommonModule, CrudPageComponent, FormsModule],
  templateUrl: './department-employee-crud.component.html',
  styleUrl: './department-employee-crud.component.scss',
})
export class DepartmentEmployeeCrudComponent {
  private deptService = inject(DepartmentService);

  private destroyRef = inject(DestroyRef);

  // ======================
  // State
  // ======================

  departments = signal<DepartmentEmployee[]>([]);

  loading = signal(false);

  errorMessage = signal<string | null>(null);

  successMessage = signal<string | null>(null);

  searchQuery = signal('');

  // Pagination

  pageNumber = signal(1);

  pageSize = signal(5);

  totalCount = signal(0);

  totalPages = signal(0);

  // Form

  formData = signal<DepartmentEmployee>({
    id: 0,
    name: '',
  });

  isEditMode = signal(false);

  // ======================
  // CRUD CONFIG
  // ======================

  columns: CrudColumn<DepartmentEmployee>[] = [
    {
      key: 'id',
      title: '# المعرف',
      width: '20%',
      align: 'center',
    },

    {
      key: 'name',
      title: 'اسم القسم',
      width: '60%',
    },
  ];

  fields: CrudField<DepartmentEmployee>[] = [
    {
      key: 'name',

      label: 'اسم القسم',

      type: 'text',

      required: true,

      placeholder: 'أدخل اسم القسم',
    },
  ];

  constructor() {
    this.loadPaginatedData();
  }
  ngOnInit() {
    this.loadPaginatedData();
  }

  // ======================
  // Search
  // ======================

  filteredDepartments = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();

    if (!query) return this.departments();

    return this.departments().filter(x => x.name.toLowerCase().includes(query));
  });

  // ======================
  // Load Data
  // ======================

  loadPaginatedData() {
    this.loading.set(true);

    this.deptService
      .getWithPagination(this.pageNumber(), this.pageSize())

      .pipe(
        takeUntilDestroyed(this.destroyRef),

        finalize(() => this.loading.set(false)),

        catchError(error => {
          this.showError(error.message ?? 'حدث خطأ أثناء تحميل البيانات');

          return of({
            data: [],

            currentPage: 0,

            totalPages: 0,

            totalCount: 0,

            pageSize: 0,

            hasPreviousPage: false,

            hasNextPage: false,

            succeeded: false,
          });
        })
      )

      .subscribe(res => {
        if (res.succeeded) {
          this.departments.set(res.data);

          this.totalCount.set(res.totalCount);

          this.totalPages.set(res.totalPages);
        }
      });
  }

  // ======================
  // Save
  // ======================

  save(data: DepartmentEmployee) {
    this.formData.set(data);

    const request = this.isEditMode()
      ? this.deptService.edit(data)
      : this.deptService.create(data.name);

    request

      .pipe(takeUntilDestroyed(this.destroyRef))

      .subscribe({
        next: res => {
          if (res.succeeded) {
            this.showSuccess(res.message ?? 'تم الحفظ بنجاح');

            this.resetForm();

            this.loadPaginatedData();
          } else {
            this.showError(res.message);
          }
        },
      });
  }

  // ======================
  // Edit
  // ======================

  editDept(value: boolean) {
    this.isEditMode.set(value);
  }

  // ======================
  // Delete
  // ======================

  deleteDept(id: number) {
    if (!confirm('هل تريد حذف القسم؟')) return;

    this.deptService
      .delete(id)

      .pipe(takeUntilDestroyed(this.destroyRef))

      .subscribe(res => {
        if (res.succeeded) {
          this.showSuccess(res.message ?? 'تم الحذف');

          this.loadPaginatedData();
        }
      });
  }

  // ======================
  // Pagination
  // ======================

  changePage(page: number) {
    if (page < 1 || page > this.totalPages()) return;

    this.pageNumber.set(page);

    this.loadPaginatedData();
  }

  resetForm() {
    this.formData.set({
      id: 0,

      name: '',
    });

    this.isEditMode.set(false);
  }

  // ======================
  // Messages
  // ======================

  private showSuccess(message: string) {
    this.successMessage.set(message);

    setTimeout(() => {
      this.successMessage.set(null);
    }, 4000);
  }

  private showError(message: string) {
    this.errorMessage.set(message);

    setTimeout(() => {
      this.errorMessage.set(null);
    }, 5000);
  }
}
