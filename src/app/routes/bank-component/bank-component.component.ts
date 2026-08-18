import { Component, computed, DestroyRef, inject, signal, WritableSignal } from '@angular/core';
import { CrudToolbarComponent } from '@shared/crud/crud-components/crud-toolbar';
import { CrudTableComponent } from '@shared/crud/crud-components/crud-table';
import { CrudPaginationComponent } from '@shared/crud/crud-components/crud-pagination';
import { CrudColumn } from '@shared/crud/models/crud-column';
import { BankFormDto, BankFormDtoResponse } from '../models/models';
import { CrudService } from '../crud-page-requirement/crud-service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, finalize } from 'rxjs/operators';
import { of } from 'rxjs';
import { CrudField } from '@shared/crud/models';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { isStringObject } from 'util/types';
import { BtnExcelComponent } from 'app/components/btn-excel/btn-excel.component';

@Component({
  selector: 'app-bank-component',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CrudToolbarComponent,
    CrudTableComponent,
    CrudPaginationComponent,
    ReactiveFormsModule,
    BtnExcelComponent,
  ],
  templateUrl: './bank-component.component.html',
  styleUrl: './bank-component.component.scss',
})
export class BankComponentComponent {
  // private deptService = inject(DepartmentService);

  private bankService: CrudService<BankFormDto>;
  private destroyRef = inject(DestroyRef);

  // ======================
  // State
  // ======================

  banks = signal<BankFormDto[]>([]);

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

  formData: WritableSignal<BankFormDto> = signal({
    bankId: 0,
    secretKey: '',
    balance: 0,
    accountNumberBank: '',
    paymentMethodId: 0,
    name: '',
    image: null,
  });

  isEditMode = signal(false);

  // ======================
  // CRUD CONFIG
  // ======================

  fields: CrudField<BankFormDto>[] = [
    {
      key: 'bankId',
      label: 'Id ',
      type: 'number',
      required: true,
      placeholder: 'enter Id',
    },
    {
      key: 'name',
      label: 'name ',
      type: 'text',
      required: true,
      placeholder: 'enter name',
    },
    {
      key: 'secretKey',
      label: 'Seceret Key',
      type: 'text',
      required: true,
      placeholder: 'enter the secret Key',
    },
    {
      key: 'balance',
      label: 'balance',
      type: 'number',
      required: true,
      placeholder: 'enter balance',
    },
    {
      key: 'accountNumberBank',
      label: 'account Bank',
      type: 'text',
      required: true,
      placeholder: 'enter the account Number Bank',
    },
    {
      key: 'image',
      label: 'Image',
      type: 'file',
      required: true,
      placeholder: 'enter image',
    },
  ];

  imageUrl: WritableSignal<string> = signal('http://localhost:5172/default.png');

  constructor() {
    this.bankService = new CrudService<BankFormDto>();
    this.bankService.requesthttpStrings = {
      getAll: '/Bank/GetAllBanks',
      getById: '/Bank/Bank-By-Id',
      getWithPagination: '/Bank',
      create: '/Bank/Create',
      delete: '/Bank/Delete',
      edit: '/Bank/Edit',
    };
    this.loadPaginatedData();
  }

  ngOnInit() {
    this.loadPaginatedData();
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;

    if (input.files?.length) {
      const file = input.files[0];

      this.imageUrl.set(URL.createObjectURL(file));

      // إذا أردت حفظ الملف في الـ Signal
      this.formData.update(data => ({
        ...data,
        image: file,
      }));
    }
  }

  updateField<K extends keyof BankFormDto>(key: K, value: BankFormDto[K]) {
    this.formData.update(data => ({
      ...data,
      [key]: value,
    }));
  }

  // ======================
  // Search
  // ======================

  filteredBanks = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();

    if (!query) return this.banks();
    return this.banks().filter(x => x.name!.toLowerCase().includes(query));
  });

  // ======================
  // Load Data
  // ======================

  loadPaginatedData() {
    this.loading.set(true);

    this.bankService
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
          this.banks.set(res.data);

          this.totalCount.set(res.totalCount);

          this.totalPages.set(res.totalPages);
        }
      });
  }

  // ======================
  // Save
  // ======================

  save() {
    const data = this.formData();
    const fData = new FormData();
    if (this.isEditMode()) {
      fData.append('bankId', data.bankId!.toString());
      fData.append('accountNumberBank', data.accountNumberBank!);
      fData.append('paymentMethodId', data.paymentMethodId!.toString());
    }
    fData.append('name', data.name!);
    fData.append('secretKey', data.secretKey!);
    fData.append('balance', data.balance!.toString());

    // if (data.image) {
    fData.append('image', data.image);
    // }

    const request = this.isEditMode()
      ? this.bankService.edit(fData)
      : this.bankService.create(fData);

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

  editbank(bank: BankFormDto) {
    this.formData.set(bank);
    this.imageUrl.set('http://localhost:5172/' + bank.image!);
    this.isEditMode.set(true);
  }

  // ======================
  // Delete
  // ======================

  deletebank(id: number) {
    if (!confirm('هل تريد حذف البنك؟')) return;

    this.bankService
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
      bankId: 0,
      secretKey: '',
      balance: 0,
      accountNumberBank: '',
      paymentMethodId: 0,
      name: '',
      image: null,
    });

    this.isEditMode.set(false);
  }

  resetbank() {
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
