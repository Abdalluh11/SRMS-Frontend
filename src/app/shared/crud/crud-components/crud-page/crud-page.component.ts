// import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

// import { CrudColumn } from '../../models/crud-column';
// import { CrudField } from '../../models/crud-field';
// import { CrudFormComponent } from "../crud-form";
// import { CrudTableComponent } from "../crud-table";

// @Component({
//   selector: 'app-crud-page',
//   standalone: true,
//   templateUrl: './crud-page.component.html',
//   styleUrl: './crud-page.component.scss',
//   changeDetection: ChangeDetectionStrategy.OnPush,
//   imports: [CrudFormComponent, CrudTableComponent],
// })
// export class CrudPageComponent<T extends { id?: number }> {
//   // Header
//   readonly title = input.required<string>();
//   readonly entityName = input.required<string>();
//   readonly icon = input('bi bi-grid');

//   // Data
//   readonly items = input.required<T[]>();
//   readonly columns = input.required<CrudColumn<T>[]>();
//   readonly fields = input.required<CrudField<T>[]>();

//   // Status
//   readonly loading = input(false);
//   readonly totalCount = input(0);

//   // Pagination
//   readonly pageNumber = input(1);
//   readonly pageSize = input(10);

//   // Search
//   readonly search = input('');

//   // Form
//   readonly model = input.required<Partial<T>>();
//   readonly editMode = input(false);

//   // Messages
//   readonly successMessage = input('');
//   readonly errorMessage = input('');

//   // Outputs
//   readonly save = output<void>();

//   readonly cancel = output<void>();

//   readonly edit = output<T>();

//   readonly delete = output<T>();

//   readonly pageChanged = output<number>();

//   readonly searchChanged = output<string>();

//   readonly hasData = computed(() => this.items().length > 0);

//   previousPage() {
//     if (this.pageNumber() > 1) {
//       this.pageChanged.emit(this.pageNumber() - 1);
//     }
//   }

//   nextPage() {
//     this.pageChanged.emit(this.pageNumber() + 1);
//   }

//   onSearch(value: string) {
//     this.searchChanged.emit(value);
//   }
// }
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { CommonModule } from '@angular/common';

// import { CrudToolbarComponent } from '../crud-toolbar';
// import { CrudFormComponent } from '../crud-form';
// import { CrudTableComponent } from '../crud-table';
// import { CrudPaginationComponent } from '../crud-pagination';

import { CrudColumn } from '../../models/crud-column';
// import { CrudFormComponent } from '../crud-form';
import { CrudField } from '@shared/crud/models';
// import { DynamicFormComponent } from '../dynamic-form/dynamic-form.component';
// import { CrudToolbarComponent } from '../crud-toolbar';
// import { CrudFormComponent } from '../crud-form';

@Component({
  selector: 'app-crud-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './crud-page.component.html',
  styleUrl: './crud-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CrudPageComponent<T extends object> {
  // معلومات الصفحة

  title = input.required<string>();

  entityName = input.required<string>();
  entityNameToolBar = input.required<string>();
  icon = input<string>('bi bi-grid');

  // الجدول

  columns = input.required<CrudColumn<T>[]>();

  items = input.required<T[]>();

  loading = input<boolean>(false);

  edit = output<boolean>();

  delete = output<T>();
  // الفورم

  fields = input.required<CrudField<T>[]>();

  model = input<Partial<T>>({});

  editMode = input<boolean>(false);

  // Pagination
  currentPage = input<number>(1);
  pageSize = input<number>(10);
  totalPages = input<number>(0);
  totalCount = input<number>(0);
  hasPreviousPage = input<boolean>(false);
  hasNextPage = input<boolean>(false);
  pageChanged = output<number>();
  totalCountPagination = input<number>(0);
  // Search

  search = input<string>('');

  // Events

  save = output<T>();

  cancel = output<void>();

  create = output<void>();

  searchChanged = output<string>();
}
