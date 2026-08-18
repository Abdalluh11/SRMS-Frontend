import {
  ChangeDetectorRef,
  Component,
  DestroyRef,
  OnInit,
  WritableSignal,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
// import { MatButtonModule } from '@angular/material/button';
// import { MatCheckboxModule } from '@angular/material/checkbox';
// import { MatRadioModule } from '@angular/material/radio';
// import { MtxDialog, MtxDialogData } from '@ng-matero/extensions/dialog';
// import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { catchError, finalize } from 'rxjs/operators';
// import { PageHeaderComponent } from '@shared';
import { UnitElement, UnitOfMeasureDataService } from './unit_of_measure.service';
// import { debounceTime, map, Observable, tap } from 'rxjs';
// import { AsyncPipe } from '@angular/common';
// import { PageEvent } from '@angular/material/paginator';

import { MatDialog } from '@angular/material/dialog';
import { UnitMeasureAddDialogComponent } from './add/add-item-dialog.component';
// import { title } from 'process';
import { CrudToolbarComponent } from '@shared/crud/crud-components/crud-toolbar';
import { CrudField } from '@shared/crud/models';
import { CrudService } from '../crud-page-requirement/crud-service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
// import { UnitDeleteComponent } from './delete/delete.component';
import { of } from 'rxjs';
import { CrudTableComponent } from '@shared/crud/crud-components/crud-table';
import { title } from 'process';
import { CrudPaginationComponent } from '@shared/crud/crud-components/crud-pagination';
@Component({
  selector: 'app-table-kitchen-sink',
  templateUrl: './unit_of_measure.component.html',
  styleUrl: './unit_of_measure.component.scss',
  providers: [UnitOfMeasureDataService],
  standalone: true,
  imports: [FormsModule, CrudToolbarComponent, CrudTableComponent, CrudPaginationComponent],
})
export class UnitOfMeasureComponent implements OnInit {
  edit(record: any): void {
    throw new Error('Method not implemented.');
  }
  private dialogAdd: MatDialog = inject(MatDialog);
  private readonly translate = inject(TranslateService);
  private readonly editSrv = inject(UnitOfMeasureDataService);
  private readonly unitService;
  private readonly dialog = inject(MatDialog);

  // private UnitService: UnitOfMeasureDataService = inject(UnitOfMeasureDataService);
  private destroyRef = inject(DestroyRef);

  // ======================
  // State
  // ======================

  units = signal<UnitElement[]>([]);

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

  formData: WritableSignal<UnitElement> = signal({
    id: 0,
    name: '',
    symbol: '',
  });

  isEditMode = signal(false);

  // ======================
  // CRUD CONFIG
  // ======================

  fields: CrudField<UnitElement>[] = [
    {
      key: 'id',
      label: 'Id ',
      type: 'number',
      required: true,
      placeholder: 'enter Id',
    },
    {
      key: 'name',
      label: 'Name ',
      type: 'text',
      required: true,
      placeholder: 'enter name',
    },
    {
      key: 'symbol',
      label: 'Symbol',
      type: 'text',
      required: true,
      placeholder: 'enter the symbol',
    },
  ];

  constructor() {
    this.unitService = new CrudService<UnitElement>();
    this.unitService.requesthttpStrings = {
      getAll: '/UnitMeasure/GetAllUOM',
      getById: '/UnitMeasure/GetUOM',
      getWithPagination: '/UnitMeasure',
      create: '/UnitMeasure/Create',
      delete: '/UnitMeasure/Delete',
      edit: '/UnitMeasure/Edit',
    };
    this.loadPaginatedData();
  }

  ngOnInit() {
    this.loadPaginatedData();
  }

  updateField<K extends keyof UnitElement>(key: K, value: UnitElement[K]) {
    this.formData.update(data => ({
      ...data,
      [key]: value,
    }));
  }

  // ======================
  // Search
  // ======================

  filteredUnits = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();

    if (!query) return this.units();
    return this.units().filter(x => x.name.toLowerCase().includes(query));
  });

  // ======================
  // Load Data
  // ======================

  loadPaginatedData() {
    this.loading.set(true);

    this.unitService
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
          this.units.set(res.data);
          this.totalCount.set(res.totalCount);
          this.totalPages.set(res.totalPages);
        }
      });
  }

  // ======================
  // Save
  // ======================

  save() {
    // console.log(value);
    console.log(this.isEditMode());
    // const data = this.formData()
    const data = this.formData();
    const fData = new FormData();
    if (this.isEditMode()) {
      fData.append('id', data.id!.toString());
    }
    fData.append('name', data.name);
    fData.append('symbol', data.symbol);
    const request = this.isEditMode()
      ? this.unitService.edit(fData)
      : this.unitService.create(fData);

    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: res => {
        if (res.succeeded) {
          this.showSuccess(res.message ?? 'تم الحفظ بنجاح');

          this.loadPaginatedData();
        } else {
          this.showError(res.message);
        }
      },
    });

    this.isEditMode.set(false);
  }

  // ======================
  // Edit
  // ======================

  editunit(unit: UnitElement) {
    this.formData.set(unit);
    this.isEditMode.set(true);
    this.openAddDialog(this.isEditMode(), this.formData());
  }

  // ======================
  // Delete
  // ======================

  deleteUnit(id: number) {
    if (!confirm('هل تريد حذف الوحدة؟')) return;
    console.log(id);
    this.unitService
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

  // list$: Observable<UnitMeasureDto[]> = new Observable<UnitMeasureDto[]>(); // Observable array

  // delete(value: any) {
  //   const dialogRef = this.dialog.originalOpen(UnitDeleteComponent, {
  //     width: '600px',
  //     data: { record: value },
  //   });

  //   dialogRef.afterClosed().subscribe(() => console.log('The dialog was closed'));
  // }

  // delete(value: any) {
  //   this.dialog.alert(`You have deleted ${value.position}!`);
  // }

  changeSelect(e: any) {
    console.log(e);
  }

  changeSort(e: any) {
    console.log(e);
  }

  // enableRowExpandable() {
  //   this.columns[0].showExpand = this.expandable;
  // }

  //  openAddDialog() {
  //     this.dialog.open(UnitMeasureAddDialogComponent);
  //   }

  openAddDialog(isEdit?: boolean, unit?: UnitElement) {
    console.log('from open ', this.isEditMode());

    const dialogRef = this.dialogAdd.open(UnitMeasureAddDialogComponent, {
      width: '600px',
      panelClass: 'my-dialog',
      data: {
        isEditMode: isEdit,
        unit: unit,
      },
    });

    dialogRef.afterClosed().subscribe(res => {
      // this.showSuccess(this.isEditMode() ? `تم تحديث البنك بنجاح!` : `تم إضافة البنك بنجاح!`);

      // === هنا الإضافة الذكية للمصفوفة مباشرة بدون انتظار ===
      if (this.isEditMode()) {
        // إذا كان تعديل، نقوم بتحديث العنصر داخل المصفوفة الحالية
        this.units.update(items => items.map(item => (item.id === res.id ? res : item)));
      } else {
        // إذا كان إضافة جديدة، نقوم بوضعه في "أول" المصفوفة مباشرة ليرى المستخدم النتيجة فوراً
        this.units.update(items => [res, ...items]);
        // نحدث العد الكلي
        this.totalCount.update(count => count + 1);
      }
      this.loadPaginatedData();
    });
    // .subscribe(value => {
    //   if (this.isEditMode()) {
    //     this.units.update(items =>
    //       items.map(item => (item.id === value.data.id ? value.data : item))
    //     );
    //   } else {
    //     // إذا كان إضافة جديدة، نقوم بوضعه في "أول" المصفوفة مباشرة ليرى المستخدم النتيجة فوراً
    //     this.units.update(items => [value.data, ...items]);
    //     // نحدث العد الكلي
    //     this.totalCount.update(count => count + 1);

    //   }
    //   console.log(value);
    // });
  }
}
