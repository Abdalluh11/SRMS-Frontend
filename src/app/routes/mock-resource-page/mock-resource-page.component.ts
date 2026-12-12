import { CommonModule } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs/operators';
import {
  ApiResponse,
  InventoryWritePayload,
  ScreenDataService,
  ScreenKey,
  ScreenPageData,
} from '@core/mock-pages/screen-data.service';

@Component({
  selector: 'app-mock-resource-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './mock-resource-page.component.html',
  styleUrl: './mock-resource-page.component.scss',
})
export class MockResourcePageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly dataService = inject(ScreenDataService);
  private readonly destroyRef = inject(DestroyRef);

  readonly page = signal<ScreenPageData | null>(null);
  readonly searchQuery = signal('');
  readonly loading = signal(true);
  readonly errorMessage = signal('');
  readonly inventoryEditorOpen = signal(false);
  readonly inventoryEditingId = signal<number | null>(null);
  readonly inventoryName = signal('');
  readonly inventoryLocation = signal('');
  readonly inventoryType = signal<'Main' | 'Sub'>('Sub');
  readonly inventorySaving = signal(false);
  readonly inventoryError = signal('');
  readonly inventoryNotice = signal('');

  readonly isInventoryPage = computed(() => {
    const page = this.page();
    return page?.dataSource === 'api' && page.entity === 'Inventory';
  });

  readonly filteredRows = computed(() => {
    const page = this.page();
    const query = this.searchQuery().trim().toLocaleLowerCase();
    if (!page || !query) return page?.rows ?? [];

    return page.rows.filter(row =>
      page.columns.some(column => String(row[column.field] ?? '').toLocaleLowerCase().includes(query))
    );
  });

  get currentPage(): ScreenPageData {
    return this.page()!;
  }

  constructor() {
    this.route.data.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(data => {
      const key = data['screenKey'] as ScreenKey | undefined;
      if (key) this.load(key);
    });
  }

  formatCell(field: string, value: unknown): string {
    if (value === null || value === undefined || value === '') return '—';
    if (typeof value === 'boolean') return value ? 'نعم' : 'لا';

    if (field.toLocaleLowerCase().includes('date')) {
      const date = new Date(String(value));
      if (!Number.isNaN(date.getTime())) {
        return new Intl.DateTimeFormat('ar', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
      }
    }

    if (typeof value === 'number' && /(amount|price|balance|net|total)/i.test(field)) {
      return new Intl.NumberFormat('ar', { maximumFractionDigits: 2 }).format(value);
    }

    return String(value);
  }

  beginCreateInventory(): void {
    this.inventoryEditingId.set(null);
    this.inventoryName.set('');
    this.inventoryLocation.set('');
    this.inventoryType.set('Sub');
    this.inventoryError.set('');
    this.inventoryNotice.set('');
    this.inventoryEditorOpen.set(true);
  }

  beginEditInventory(row: Record<string, unknown>): void {
    const id = Number(row['id']);
    if (!Number.isInteger(id) || id <= 0) return;

    this.inventoryEditingId.set(id);
    this.inventoryName.set(String(row['name'] ?? ''));
    this.inventoryLocation.set(String(row['location'] ?? ''));
    this.inventoryType.set(String(row['type']).toLowerCase() === 'main' ? 'Main' : 'Sub');
    this.inventoryError.set('');
    this.inventoryNotice.set('');
    this.inventoryEditorOpen.set(true);
  }

  closeInventoryEditor(): void {
    if (this.inventorySaving()) return;
    this.inventoryEditorOpen.set(false);
    this.inventoryError.set('');
  }

  saveInventory(): void {
    const name = this.inventoryName().trim();
    const location = this.inventoryLocation().trim();
    if (!name) {
      this.inventoryError.set('اسم المخزن مطلوب.');
      return;
    }
    if (name.length > 255 || location.length > 255) {
      this.inventoryError.set('يجب ألا يتجاوز الاسم والموقع 255 حرفًا.');
      return;
    }

    const editingId = this.inventoryEditingId();
    const payload: InventoryWritePayload = {
      name,
      location: location || null,
      ...(editingId === null ? { type: this.inventoryType() } : {}),
    };
    const request = editingId === null
      ? this.dataService.createInventory(payload)
      : this.dataService.updateInventory(editingId, payload);

    this.inventorySaving.set(true);
    this.inventoryError.set('');
    request
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.inventorySaving.set(false))
      )
      .subscribe({
        next: response => {
          if (!this.responseSucceeded(response)) {
            this.inventoryError.set(this.responseMessage(response) || 'تعذر حفظ المخزن.');
            return;
          }

          this.inventoryEditorOpen.set(false);
          this.inventoryNotice.set(editingId === null ? 'تمت إضافة المخزن بنجاح.' : 'تم تحديث بيانات المخزن.');
          this.load('inventory');
        },
        error: error => this.inventoryError.set(this.errorText(error)),
      });
  }

  deleteInventory(row: Record<string, unknown>): void {
    const id = Number(row['id']);
    if (!Number.isInteger(id) || id <= 0) return;
    const name = String(row['name'] ?? `#${id}`);
    if (!window.confirm(`سيتم حذف المخزن «${name}» حذفًا منطقيًا. هل تريد المتابعة؟`)) return;

    this.inventoryError.set('');
    this.inventoryNotice.set('');
    this.inventorySaving.set(true);
    this.dataService
      .deleteInventory(id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.inventorySaving.set(false))
      )
      .subscribe({
        next: response => {
          if (!this.responseSucceeded(response)) {
            this.inventoryError.set(this.responseMessage(response) || 'تعذر حذف المخزن.');
            return;
          }
          this.inventoryNotice.set('تم حذف المخزن منطقيًا.');
          this.load('inventory');
        },
        error: error => this.inventoryError.set(this.errorText(error)),
      });
  }

  private load(key: ScreenKey): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.dataService
      .getPage(key)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: page => this.page.set(page),
        error: () => {
          this.page.set(null);
          this.errorMessage.set('تعذّر تحميل بيانات هذه الشاشة. تحقق من اتصال مصدر البيانات ثم أعد المحاولة.');
          this.loading.set(false);
        },
        complete: () => this.loading.set(false),
      });
  }

  private responseSucceeded(response: ApiResponse<unknown>): boolean {
    return response.succeeded === true || response.Succeeded === true;
  }

  private responseMessage(response: ApiResponse<unknown>): string {
    return response.message ?? response.Message ?? '';
  }

  private errorText(error: unknown): string {
    const value = error as { error?: unknown; message?: string };
    const body = value?.error;
    if (typeof body === 'string') return body;
    if (body && typeof body === 'object') {
      const response = body as { message?: string; Message?: string; errors?: string[]; Errors?: string[] };
      const messages = response.errors ?? response.Errors;
      if (messages?.length) return messages.join(' ');
      if (response.message || response.Message) return response.message ?? response.Message ?? '';
    }
    return value?.message ?? 'حدث خطأ أثناء تنفيذ العملية. يرجى المحاولة مرة أخرى.';
  }
}
