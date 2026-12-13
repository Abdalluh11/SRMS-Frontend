import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';

interface ApiResponse<T> { succeeded: boolean; data: T; message?: string; }
interface EmployeeMeal { id: number; employeeId: number; employeeName: string; productSizeId: number; productName: string; quantity: number | null; costValue: number | null; dateMeal: string | null; }
interface MealGroup { key: string; employeeId: number; employeeName: string; dateMeal: string; totalCost: number; items: EmployeeMeal[]; }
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
  readonly deletingKey = signal<string | null>(null);
  readonly formOpen = signal(false);
  readonly editingGroup = signal<MealGroup | null>(null);
  readonly editingItemIds = signal<Array<number | null>>([]);
  readonly detailsGroup = signal<MealGroup | null>(null);
  readonly error = signal('');
  readonly formError = signal('');
  readonly groupedMeals = computed(() => this.groupMealRows(this.meals()));
  readonly filteredGroups = computed(() => {
    const query = this.search().trim().toLocaleLowerCase();
    const groups = this.groupedMeals();
    return query ? groups.filter(group =>
      `${group.employeeName} ${group.dateMeal} ${group.items.map(item => item.productName).join(' ')}`
        .toLocaleLowerCase().includes(query)) : groups;
  });
  readonly form = this.fb.group({
    employeeId: [null as number | null, [Validators.required, Validators.min(1)]],
    dateMeal: [this.localNow(), Validators.required],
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
    this.editingGroup.set(null); this.editingItemIds.set([]); this.formError.set('');
    this.form.reset({ employeeId: null, dateMeal: this.localNow() });
    this.itemRows.clear(); this.itemRows.push(this.newItem());
    this.editingItemIds.set([null]);
    this.formOpen.set(true);
  }

  openEdit(group: MealGroup): void {
    this.editingGroup.set(group); this.formError.set('');
    this.form.reset({ employeeId: group.employeeId, dateMeal: group.dateMeal ? group.dateMeal.slice(0, 16) : this.localNow() });
    this.itemRows.clear();
    group.items.forEach(item => this.itemRows.push(this.newItem(item.productSizeId, item.quantity ?? 1)));
    this.editingItemIds.set(group.items.map(item => item.id));
    this.formOpen.set(true);
  }

  addItem(): void {
    this.itemRows.push(this.newItem());
    this.editingItemIds.update(ids => [...ids, null]);
  }

  removeItem(index: number): void {
    if (this.itemRows.length <= 1) return;
    this.itemRows.removeAt(index);
    this.editingItemIds.update(ids => ids.filter((_, itemIndex) => itemIndex !== index));
  }

  get itemTotal(): number {
    return this.itemRows.controls.reduce((total, control) => {
      const sizeId = Number(control.get('productSizeId')?.value);
      const quantity = Number(control.get('quantity')?.value) || 0;
      const size = this.productSizes().find(option => option.id === sizeId);
      return total + (Number(size?.costOfGoods) || 0) * quantity;
    }, 0);
  }

  showDetails(group: MealGroup): void { this.detailsGroup.set(group); }
  closeDetails(): void { this.detailsGroup.set(null); }

  closeForm(): void { if (!this.saving()) this.formOpen.set(false); }

  save(): void {
    this.formError.set(''); this.form.markAllAsTouched(); this.itemRows.markAllAsTouched();
    if (this.form.invalid || this.itemRows.invalid) return;
    const value = this.form.getRawValue();
    const ids = this.editingItemIds();
    const items = value.items.map((item, index) => ({
      id: ids[index] ?? null,
      productSizeId: Number(item.productSizeId),
      quantity: Number(item.quantity),
    }));
    if (items.some(item => !item.productSizeId || !item.quantity || item.quantity < 1)) {
      this.formError.set('اختر حجم الصنف وأدخل كمية موجبة لكل سطر.'); return;
    }

    const oldGroup = this.editingGroup();
    const request = oldGroup
      ? this.http.put<ApiResponse<unknown>>(`${this.api}/group`, {
          originalEmployeeId: oldGroup.employeeId,
          originalDateMeal: oldGroup.dateMeal,
          existingIds: oldGroup.items.map(item => item.id),
          employeeId: Number(value.employeeId),
          dateMeal: value.dateMeal,
          items,
        })
      : this.http.post<ApiResponse<unknown>>(this.api, {
          employeeId: Number(value.employeeId), dateMeal: value.dateMeal,
          items: items.map(({ productSizeId, quantity }) => ({ productSizeId, quantity })),
        });

    this.saving.set(true);
    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: response => {
        if (!response?.succeeded) { this.formError.set(response?.message || 'تعذّر حفظ الوجبة.'); return; }
        this.formOpen.set(false); this.editingGroup.set(null); this.load();
      },
      error: error => this.formError.set(this.message(error, 'تعذّر حفظ الوجبة.')),
    });
  }

  deleteGroup(group: MealGroup): void {
    if (!window.confirm(`هل تريد حذف وجبة ${group.employeeName} بتاريخ ${new Date(group.dateMeal).toLocaleDateString()} بجميع أصنافها؟`)) return;
    this.deletingKey.set(group.key);
    this.http.delete<ApiResponse<unknown>>(`${this.api}/group`, {
      body: { employeeId: group.employeeId, dateMeal: group.dateMeal, mealIds: group.items.map(item => item.id) },
    }).pipe(finalize(() => this.deletingKey.set(null))).subscribe({
      next: response => response?.succeeded ? this.load() : this.error.set(response?.message || 'تعذّر حذف الوجبة.'),
      error: error => this.error.set(this.message(error, 'تعذّر حذف الوجبة.')),
    });
  }

  private groupMealRows(rows: EmployeeMeal[]): MealGroup[] {
    const groups = new Map<string, MealGroup>();
    for (const row of rows) {
      const dateMeal = row.dateMeal ?? '';
      const key = `${row.employeeId}|${dateMeal}`;
      let group = groups.get(key);
      if (!group) {
        group = { key, employeeId: row.employeeId, employeeName: row.employeeName, dateMeal, totalCost: 0, items: [] };
        groups.set(key, group);
      }
      group.items.push(row);
      group.totalCost += Number(row.costValue) || 0;
    }
    return [...groups.values()].sort((a, b) => b.dateMeal.localeCompare(a.dateMeal));
  }

  private newItem(productSizeId: number | null = null, quantity: number | null = 1) {
    return this.fb.group({
      productSizeId: [productSizeId, [Validators.required, Validators.min(1)]],
      quantity: [quantity, [Validators.required, Validators.min(1)]],
    });
  }

  private localNow(): string {
    const date = new Date();
    const pad = (value: number) => String(value).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }
  private message(error: any, fallback: string): string { return error?.error?.message || error?.message || fallback; }
}
