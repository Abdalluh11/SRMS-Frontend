import { CommonModule } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ScreenDataService, ScreenKey, ScreenPageData } from '@core/mock-pages/screen-data.service';

@Component({
  selector: 'app-mock-resource-page',
  standalone: true,
  imports: [CommonModule],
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

  get currentPage(): ScreenPageData {
    return this.page()!;
  }

  readonly filteredRows = computed(() => {
    const page = this.page();
    const query = this.searchQuery().trim().toLocaleLowerCase();
    if (!page || !query) return page?.rows ?? [];

    return page.rows.filter(row =>
      page.columns.some(column => String(row[column.field] ?? '').toLocaleLowerCase().includes(query))
    );
  });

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
}
