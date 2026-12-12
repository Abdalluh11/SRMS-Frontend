import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { Supplier, SupplierForm, SupplierService } from './supplier.service';

@Component({
  selector: 'app-suppliers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './suppliers.component.html',
  styleUrl: './suppliers.component.scss',
})
export class SuppliersComponent implements OnInit {
  private readonly supplierService = inject(SupplierService);

  suppliers: Supplier[] = [];
  filteredSuppliers: Supplier[] = [];
  loading = false;
  saving = false;
  search = '';
  editingId: number | null = null;
  message = '';
  error = '';
  form: SupplierForm = this.emptyForm();

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.supplierService.getAll().pipe(finalize(() => (this.loading = false))).subscribe({
      next: response => {
        this.suppliers = Array.isArray(response?.data) ? response.data : [];
        this.applyFilter();
      },
      error: () => (this.error = 'تعذر تحميل الموردين من قاعدة البيانات.'),
    });
  }

  applyFilter(): void {
    const query = this.search.trim().toLowerCase();
    this.filteredSuppliers = this.suppliers.filter(supplier =>
      [supplier.fullName, supplier.userName, supplier.email, supplier.phones, supplier.supplierId]
        .filter(value => value !== undefined && value !== null)
        .some(value => String(value).toLowerCase().includes(query))
    );
  }

  edit(supplier: Supplier): void {
    this.editingId = supplier.userId;
    this.form = {
      userName: supplier.userName ?? '',
      email: supplier.email ?? '',
      password: '',
      confirmPassword: '',
      firstName: supplier.firstName ?? '',
      middleName: supplier.middleName ?? '',
      lastName: supplier.lastName ?? '',
      phone: supplier.phoneNumber ?? supplier.phones ?? '',
      city: '',
      street: '',
      apartmentNumber: '',
    };
    this.clearAlerts();
  }

  save(): void {
    this.clearAlerts();
    if (!this.form.userName.trim() || !this.form.email.trim() || !this.form.firstName.trim() || !this.form.lastName.trim()) {
      this.error = 'يرجى تعبئة اسم المستخدم والبريد والاسم الأول واسم العائلة.';
      return;
    }
    if (this.editingId === null && (!this.form.password || this.form.password !== this.form.confirmPassword)) {
      this.error = 'كلمة المرور وتأكيدها مطلوبان ويجب أن يتطابقا.';
      return;
    }

    this.saving = true;
    const request = this.editingId === null
      ? this.supplierService.create(this.form)
      : this.supplierService.update(this.editingId, this.form);
    request.pipe(finalize(() => (this.saving = false))).subscribe({
      next: response => {
        if (response?.succeeded === false) {
          this.error = response.message ?? 'تعذر حفظ المورد.';
          return;
        }
        this.message = this.editingId === null ? 'تمت إضافة المورد وربطه بالطرف والحساب.' : 'تم تحديث بيانات المورد وعلاقاته.';
        this.cancel();
        this.load();
      },
      error: () => (this.error = 'حدث خطأ أثناء حفظ المورد.'),
    });
  }

  remove(supplier: Supplier): void {
    if (!supplier.userId || !confirm(`حذف المورد ${supplier.fullName || supplier.userName}؟ سيتم حذف الطرف والحساب التابعين أيضًا.`)) return;
    this.clearAlerts();
    this.supplierService.delete(supplier.userId).subscribe({
      next: response => {
        if (response?.succeeded === false) {
          this.error = response.message ?? 'تعذر حذف المورد.';
          return;
        }
        this.message = 'تم حذف المورد والعلاقات التابعة له بنجاح.';
        this.load();
      },
      error: () => (this.error = 'تعذر حذف المورد؛ قد تكون له حركات مرتبطة.'),
    });
  }

  cancel(): void {
    this.editingId = null;
    this.form = this.emptyForm();
  }

  clearAlerts(): void {
    this.message = '';
    this.error = '';
  }

  private emptyForm(): SupplierForm {
    return { userName: '', email: '', password: '', confirmPassword: '', firstName: '', middleName: '', lastName: '', phone: '', city: '', street: '', apartmentNumber: '' };
  }
}
