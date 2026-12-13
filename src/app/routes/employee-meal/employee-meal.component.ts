import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';

interface ApiResponse<T> { succeeded: boolean; data: T; message?: string; }
interface EmployeeMeal { id: number; employeeId: number; employeeName: string; productSizeId: number; productName: string; quantity: number | null; costValue: number | null; dateMeal: string | null; }
interface Lookup { id: number; name: string; }
interface MealLookups { employees: Lookup[]; productSizes: Lookup[]; }

@Component({
  selector: 'app-employee-meal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './employee-meal.component.html',
  styleUrl: './employee-meal.component.scss',
})
export class EmployeeMealComponent {
  private readonly http = inject(HttpClient);
  private readonly fb = inject(FormBuilder);
  private readonly api = '/EmployeeMeal';
  readonly meals = signal<EmployeeMeal[]>([]);
  readonly employees = signal<Lookup[]>([]);
  readonly productSizes = signal<Lookup[]>([]);
  readonly search = signal('');
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly deletingId = signal<number | null>(null);
  readonly formOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly error = signal('');
  readonly formError = signal('');
  readonly filteredMeals = computed(() => {
    const query = this.search().trim().toLocaleLowerCase();
    return query ? this.meals().filter(x => `${x.employeeName} ${x.productName} ${x.dateMeal ?? ''}`.toLocaleLowerCase().includes(query)) : this.meals();
  });
  readonly form = this.fb.group({
    employeeId: [null as number | null, [Validators.required, Validators.min(1)]],
    productSizeId: [null as number | null, [Validators.required, Validators.min(1)]],
    quantity: [1 as number | null, [Validators.required, Validators.min(1)]],
    costValue: [0 as number | null, [Validators.required, Validators.min(0)]],
    dateMeal: [this.today(), Validators.required],
  });

  constructor() { this.load(); this.loadLookups(); }

  load(): void {
    this.loading.set(true); this.error.set('');
    this.http.get<ApiResponse<EmployeeMeal[]>>(this.api).pipe(finalize(() => this.loading.set(false))).subscribe({
      next: response => response?.succeeded && Array.isArray(response.data) ? this.meals.set(response.data) : this.error.set(response?.message || 'تعذّر تحميل سجلات الوجبات.'),
      error: error => this.error.set(this.message(error, 'تعذّر تحميل سجلات الوجبات.')),
    });
  }

  private loadLookups(): void {
    this.http.get<ApiResponse<MealLookups>>(`${this.api}/lookups`).subscribe({
      next: response => {
        if (response?.succeeded && response.data) {
          this.employees.set(response.data.employees ?? []);
          this.productSizes.set(response.data.productSizes ?? []);
        } else this.error.set(response?.message || 'تعذّر تحميل بيانات الموظفين والأصناف.');
      },
      error: error => this.error.set(this.message(error, 'تعذّر تحميل بيانات الموظفين والأصناف.')),
    });
  }

  openCreate(): void {
    this.editingId.set(null); this.formError.set('');
    this.form.reset({ employeeId: null, productSizeId: null, quantity: 1, costValue: 0, dateMeal: this.today() });
    this.formOpen.set(true);
  }

  openEdit(meal: EmployeeMeal): void {
    this.editingId.set(meal.id); this.formError.set('');
    this.form.reset({ employeeId: meal.employeeId, productSizeId: meal.productSizeId, quantity: meal.quantity, costValue: meal.costValue, dateMeal: meal.dateMeal ? meal.dateMeal.slice(0, 10) : this.today() });
    this.formOpen.set(true);
  }

  closeForm(): void { if (!this.saving()) this.formOpen.set(false); }

  save(): void {
    this.formError.set(''); this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const value = this.form.getRawValue();
    const payload = { employeeId: Number(value.employeeId), productSizeId: Number(value.productSizeId), quantity: Number(value.quantity), costValue: Number(value.costValue), dateMeal: value.dateMeal };
    const id = this.editingId();
    this.saving.set(true);
    const request = id ? this.http.put<ApiResponse<unknown>>(`${this.api}/${id}`, payload) : this.http.post<ApiResponse<unknown>>(this.api, payload);
    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: response => { if (!response?.succeeded) { this.formError.set(response?.message || 'تعذّر حفظ سجل الوجبة.'); return; } this.formOpen.set(false); this.load(); },
      error: error => this.formError.set(this.message(error, 'تعذّر حفظ سجل الوجبة.')),
    });
  }

  delete(meal: EmployeeMeal): void {
    if (!window.confirm(`هل تريد حذف وجبة الموظف ${meal.employeeName}؟`)) return;
    this.deletingId.set(meal.id);
    this.http.delete<ApiResponse<unknown>>(`${this.api}/${meal.id}`).pipe(finalize(() => this.deletingId.set(null))).subscribe({
      next: response => response?.succeeded ? this.load() : this.error.set(response?.message || 'تعذّر حذف سجل الوجبة.'),
      error: error => this.error.set(this.message(error, 'تعذّر حذف سجل الوجبة.')),
    });
  }

  private today(): string { return new Date().toISOString().slice(0, 10); }
  private message(error: any, fallback: string): string { return error?.error?.message || error?.message || fallback; }
}
