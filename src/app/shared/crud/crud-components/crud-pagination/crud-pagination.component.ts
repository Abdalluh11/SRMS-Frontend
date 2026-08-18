import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-crud-pagination',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './crud-pagination.component.html',
  styleUrl: './crud-pagination.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CrudPaginationComponent {
  // الصفحة الحالية
  currentPage = input<number>(1);

  // حجم الصفحة
  pageSize = input<number>(10);

  // إجمالي السجلات
  totalCountPagination = input<number>(0);

  // إجمالي الصفحات
  totalPages = input<number>(0);

  // هل يوجد صفحة سابقة
  hasPreviousPage = input<boolean>(false);

  // هل يوجد صفحة تالية
  hasNextPage = input<boolean>(false);

  // حدث تغيير الصفحة
  pageChanged = output<number>();

  previous() {
    if (this.hasPreviousPage()) {
      this.pageChanged.emit(this.currentPage() - 1);
    }
  }

  next() {
    if (this.hasNextPage()) {
      this.pageChanged.emit(this.currentPage() + 1);
    }
  }

  goToPage(page: number) {
    if (page !== this.currentPage()) {
      this.pageChanged.emit(page);
    }
  }
}
