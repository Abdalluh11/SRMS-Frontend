import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';

interface ApiResponse<T> { succeeded: boolean; data: T; message?: string; }
interface EmployeeMeal { id: number; employeeId: number; employeeName: string; productSizeId: number; productName: string; quantity: number | null; costValue: number | null; dateMeal: string | null; }
interface Lookup { id: number; name: string; costOfGoods?: number; }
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
    dateMeal: [this.today(), Validators.required],
    items: this.fb.array([this.newItem()]),
  });

  get itemRows(): FormArray { return this.form.controls.items; }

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
    this.form.reset({ employeeId: null, dateMeal: this.today() });
    this.itemRows.clear(); this.itemRows.push(this.newItem());
    this.formOpen.set(true);
  }

  openEdit(meal: EmployeeMeal): void {
    this.editingId.set(meal.id); this.formError.set('');
    this.form.reset({ employeeId: meal.employeeId, dateMeal: meal.dateMeal ? meal.dateMeal.slice(0, 10) : this.today() });
    this.itemRows.clear();
    this.itemRows.push(this.newItem(meal.productSizeId, meal.quantity ?? 1));
    this.formOpen.set(true);
  }

  addItem(): void { this.itemRows.push(this.newItem()); }
  removeItem(index: number): void { if (this.itemRows.length > 1) this.itemRows.removeAt(index); }

  get itemTotal(): number {
    return this.itemRows.controls.reduce((total, control) => {
      const selectedId = Number(control.get('productSizeId')?.value);
      const quantity = Number(control.get('quantity')?.value) || 0;
      const size = this.productSizes().find(option => option.id === selectedId);
      return total + (Number(size?.costOfGoods) || 0) * quantity;
    }, 0);
  }

  closeForm(): void { if (!this.saving()) this.formOpen.set(false); }

  save(): void {
    this.formError.set(''); this.form.markAllAsTouched(); this.itemRows.markAllAsTouched();
    if (this.form.invalid || this.itemRows.invalid) return;
    const value = this.form.getRawValue();
    const items = value.items.map(item => ({ productSizeId: Number(item.productSizeId), quantity: Number(item.quantity) }));
    if (items.some(item => !item.productSizeId || !item.quantity || item.quantity < 1)) {
      this.formError.set('اختر حجم الصنف وأدخل كمية موجبة لكل سطر.'); return;
    }
    const id = this.editingId();
    const request = id
      ? this.http.put<ApiResponse<unknown>>(`${this.api}/${id}`, { employeeId: Number(value.employeeId), dateMeal: value.dateMeal, ...items[0] })
      : this.http.post<ApiResponse<unknown>>(this.api, { employeeId: Number(value.employeeId), dateMeal: value.dateMeal, items });
    this.saving.set(true);
    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: response => { if (!response?.succeeded) { this.formError.set(response?.message || 'تعذّر حفظ سجل الوجبة.'); return; } this.formOpen.set(false); this.load(); },
      error: error => this.formError.set(this.message(error, 'تعذّر حفظ سجل الوجبة.')),
    });
  }

  delete(meal: EmployeeMeal): void {
    if (!window.confirm(`هل تريد حذف صنف ${meal.productName} من وجبة الموظف ${meal.employeeName}؟`)) return;
    this.deletingId.set(meal.id);
    this.http.delete<ApiResponse<unknown>>(`${this.api}/${meal.id}`).pipe(finalize(() => this.deletingId.set(null))).subscribe({
      next: response => response?.succeeded ? this.load() : this.error.set(response?.message || 'تعذّر حذف سجل الصنف.'),
      error: error => this.error.set(this.message(error, 'تعذّر حذف سجل الصنف.')),
    });
  }

  private newItem(productSizeId: number | null = null, quantity: number | null = 1) {
    return this.fb.group({
      productSizeId: [productSizeId, [Validators.required, Validators.min(1)]],
      quantity: [quantity, [Validators.required, Validators.min(1)]],
    });
  }

  private today(): string { return new Date().toISOString().slice(0, 10); }
  private message(error: any, fallback: string): string { return error?.error?.message || error?.message || fallback; }
}
