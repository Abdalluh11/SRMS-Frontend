// // // import { Component, OnInit, signal, computed, inject } from '@angular/core';
// // // import { CommonModule } from '@angular/common';
// // // import { FormsModule } from '@angular/forms';
// // // import { DepartmentService } from '../department.service';
// // // import { DepartmentEmployee } from '../../models/models';

// // // @Component({
// // //   selector: 'app-departmentemp',
// // //   standalone: true,
// // //   imports: [CommonModule, FormsModule],
// // //   templateUrl: './department-employee.component.html',
// // // })
// // // export class DepartmentEmployeeComponent implements OnInit {
// // //   private deptService = inject(DepartmentService);

// // //   // Signals for State Management
// // //   departments = signal<DepartmentEmployee[]>([]);
// // //   loading = signal<boolean>(false);

// // //   // Pagination Signals
// // //   pageNumber = signal<number>(1);
// // //   pageSize = signal<number>(5);
// // //   totalCount = signal<number>(0);

// // //   // Form Signals
// // //   formData = signal<DepartmentEmployee>({ id: 0, name: '' });
// // //   isEditMode = signal<boolean>(false);

// // //   ngOnInit() {
// // //     this.loadPaginatedData();
// // //   }

// // //   // جلب البيانات مع الترقيم
// // //   loadPaginatedData() {
// // //     this.loading.set(true);
// // //     this.deptService.getWithPagination(this.pageNumber(), this.pageSize()).subscribe({
// // //       next: res => {
// // //         this.departments.set(res.data);
// // //         this.totalCount.set(res.totalCount);
// // //         this.loading.set(false);
// // //       },
// // //       error: () => this.loading.set(false),
// // //     });
// // //   }

// // //   // حفظ أو تعديل
// // //   save() {
// // //     if (!this.formData().name) return;

// // //     if (this.isEditMode()) {
// // //       this.deptService.edit(this.formData()).subscribe(() => {
// // //         this.resetForm();
// // //         this.loadPaginatedData();
// // //       });
// // //     } else {
// // //       this.deptService.create(this.formData().name).subscribe(() => {
// // //         this.resetForm();
// // //         this.loadPaginatedData();
// // //       });
// // //     }
// // //   }

// // //   // حذف قسم
// // //   deleteDept(id: number) {
// // //     if (confirm('هل أنت متأكد من الحذف؟')) {
// // //       this.deptService.delete(id).subscribe(() => {
// // //         this.loadPaginatedData();
// // //       });
// // //     }
// // //   }

// // //   // تعبئة البيانات للتعديل
// // //   editDept(dept: DepartmentEmployee) {
// // //     this.formData.set({ ...dept });
// // //     this.isEditMode.set(true);
// // //   }

// // //   // التبديل بين الصفحات
// // //   changePage(newPage: number) {
// // //     this.pageNumber.set(newPage);
// // //     this.loadPaginatedData();
// // //   }

// // //   resetForm() {
// // //     this.formData.set({ id: 0, name: '' });
// // //     this.isEditMode.set(false);
// // //   }
// // // }

// // import { Component, OnInit, signal, computed, inject, DestroyRef } from '@angular/core';
// // import { CommonModule } from '@angular/common';
// // import { FormsModule } from '@angular/forms';
// // import { DepartmentService } from '../department.service';
// // import { DepartmentEmployee } from '../../models/models';
// // import { takeUntilDestroyed } from '@angular/core/rxjs-interop'; // لميزة التدمير التلقائي للاشتراكات
// // import { catchError, finalize } from 'rxjs/operators';
// // import { of } from 'rxjs';

// // @Component({
// //   selector: 'app-department',
// //   standalone: true,
// //   imports: [CommonModule, FormsModule],
// //   templateUrl: './department-employee.component.html',
// //   styleUrls: ['./department-employee.component.scss'], // يمكن إضافة ملف CSS هنا
// // })
// // export class DepartmentEmployeeComponent implements OnInit {
// //   private deptService = inject(DepartmentService);
// //   private destroyRef = inject(DestroyRef); // لإدارة الاشتراكات تلقائيًا

// //   // Signals for State Management
// //   departments = signal<DepartmentEmployee[]>([]);
// //   loading = signal<boolean>(false);
// //   errorMessage = signal<string | null>(null); // لإظهار رسائل الأخطاء للمستخدم
// //   successMessage = signal<string | null>(null); // لإظهار رسائل النجاح للمستخدم

// //   // Pagination Signals
// //   pageNumber = signal<number>(1);
// //   pageSize = signal<number>(5);
// //   totalCount = signal<number>(0);
// //   totalPages = signal<number>(0); // لإظهار العدد الإجمالي للصفحات

// //   // Form Signals
// //   formData = signal<DepartmentEmployee>({ id: 0, name: '' });
// //   isEditMode = signal<boolean>(false);

// //   // Computed signal for form validity
// //   isFormValid = computed(() => this.formData().name.trim().length > 0);

// //   ngOnInit() {
// //     this.loadPaginatedData();
// //   }

// //   // جلب البيانات مع الترقيم
// //   loadPaginatedData() {
// //     this.loading.set(true);
// //     this.errorMessage.set(null); // مسح رسائل الخطأ السابقة
// //     this.successMessage.set(null); // مسح رسائل النجاح السابقة

// //     this.deptService
// //       .getWithPagination(this.pageNumber(), this.pageSize())
// //       .pipe(
// //         takeUntilDestroyed(this.destroyRef), // لإلغاء الاشتراك تلقائيًا عند تدمير المكون
// //         finalize(() => this.loading.set(false)), // دائمًا توقف التحميل بغض النظر عن النجاح أو الفشل
// //         catchError(error => {
// //           this.errorMessage.set(error.message);
// //           return of({
// //             data: [],
// //             currentPage: 0,
// //             totalPages: 0,
// //             totalCount: 0,
// //             pageSize: 0,
// //             hasPreviousPage: false,
// //             hasNextPage: false,
// //             succeeded: false,
// //             message: error.message,
// //           }); // إرجاع Observable لـ PaginatedResponse لكي لا يفشل pipeline
// //         })
// //       )
// //       .subscribe({
// //         next: res => {
// //           if (res.succeeded) {
// //             this.departments.set(res.data);
// //             this.totalCount.set(res.totalCount);
// //             this.totalPages.set(res.totalPages); // تحديث العدد الإجمالي للصفحات
// //           } else {
// //             this.errorMessage.set('فشل في جلب البيانات.');
// //           }
// //         },
// //         // 'error' handler في subscribe لم يعد ضروريًا إذا كنت تستخدم catchError في pipe
// //       });
// //   }

// //   // حفظ أو تعديل
// //   save() {
// //     if (!this.isFormValid()) {
// //       this.errorMessage.set('يرجى إدخال اسم القسم.');
// //       return;
// //     }

// //     this.loading.set(true);
// //     this.errorMessage.set(null);
// //     this.successMessage.set(null);

// //     const operation = this.isEditMode()
// //       ? this.deptService.edit(this.formData())
// //       : this.deptService.create(this.formData().name);

// //     operation
// //       .pipe(
// //         takeUntilDestroyed(this.destroyRef),
// //         finalize(() => this.loading.set(false)),
// //         catchError(error => {
// //           this.errorMessage.set(error.message);
// //           return of({
// //             succeeded: false,
// //             message: error.message,
// //             data: null,
// //             statusCode: 500,
// //             errors: null,
// //           }); // إرجاع Observable لـ ApiResponse
// //         })
// //       )
// //       .subscribe({
// //         next: res => {
// //           if (res.succeeded) {
// //             this.successMessage.set(
// //               res.message || (this.isEditMode() ? 'تم تحديث القسم بنجاح!' : 'تم إضافة القسم بنجاح!')
// //             );
// //             this.resetForm();
// //             this.loadPaginatedData(); // إعادة تحميل البيانات بعد النجاح
// //           } else {
// //             this.errorMessage.set(res.message || 'فشل في العملية.');
// //           }
// //         },
// //       });
// //   }

// //   // حذف قسم
// //   deleteDept(id: number) {
// //     if (!confirm('هل أنت متأكد من حذف هذا القسم؟')) {
// //       // استخدام confirm مؤقت، يفضل استخدام Modal Service
// //       return;
// //     }

// //     this.loading.set(true);
// //     this.errorMessage.set(null);
// //     this.successMessage.set(null);

// //     this.deptService
// //       .delete(id)
// //       .pipe(
// //         takeUntilDestroyed(this.destroyRef),
// //         finalize(() => this.loading.set(false)),
// //         catchError(error => {
// //           this.errorMessage.set(error.message);
// //           return of({
// //             succeeded: false,
// //             message: error.message,
// //             data: null,
// //             statusCode: 500,
// //             errors: null,
// //           });
// //         })
// //       )
// //       .subscribe({
// //         next: res => {
// //           if (res.succeeded) {
// //             this.successMessage.set(res.message || 'تم حذف القسم بنجاح!');
// //             this.loadPaginatedData();
// //           } else {
// //             this.errorMessage.set(res.message || 'فشل في حذف القسم.');
// //           }
// //         },
// //       });
// //   }

// //   // تعبئة البيانات للتعديل
// //   editDept(dept: DepartmentEmployee) {
// //     this.formData.set({ ...dept });
// //     this.isEditMode.set(true);
// //     this.errorMessage.set(null);
// //     this.successMessage.set(null);
// //   }

// //   // التبديل بين الصفحات
// //   changePage(newPage: number) {
// //     if (newPage >= 1 && newPage <= this.totalPages()) {
// //       this.pageNumber.set(newPage);
// //       this.loadPaginatedData();
// //     }
// //   }

// //   // دالة لتحديث اسم القسم فقط داخل الكائن
// //   updateName(newName: string) {
// //     this.formData.update(oldValue => ({
// //       ...oldValue,
// //       name: newName,
// //     }));
// //   }

// //   resetForm() {
// //     this.formData.set({ id: 0, name: '' });
// //     this.isEditMode.set(false);
// //     this.errorMessage.set(null); // مسح رسالة الخطأ عند إعادة تعيين النموذج
// //     // لا نمسح رسالة النجاح فورًا، ربما نريد إبقاءها لثواني قليلة
// //   }
// // }

// import { Component, OnInit, signal, computed, inject, DestroyRef } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';
// import { DepartmentService } from '../department.service';
// import { DepartmentEmployee } from '../../models/models';
// import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
// import { catchError, finalize } from 'rxjs/operators';
// import { of } from 'rxjs';
// import { RequestStrings } from 'app/routes/crud-page-requirement/icrud.service';
// // import { SidebarDesignerComponent } from 'app/routes/sidebar-designer/sidebar-designer.component';

// @Component({
//   selector: 'app-department',
//   standalone: true,
//   imports: [CommonModule, FormsModule],
//   templateUrl: './department-employee.component.html',
//   styleUrls: ['./department-employee.component.scss'],
// })
// export class DepartmentEmployeeComponent implements OnInit {
//   // private deptService = inject(DepartmentService);
//   private depatRequestString: RequestStrings = new RequestStrings;

//   private destroyRef = inject(DestroyRef);

//   // إدارة الحالة باستخدام Signals
//   departments = signal<DepartmentEmployee[]>([]);
//   loading = signal<boolean>(false);
//   errorMessage = signal<string | null>(null);
//   successMessage = signal<string | null>(null);

//   searchQuery = signal('');
//   // إعدادات الترقيم
//   pageNumber = signal<number>(1);
//   pageSize = signal<number>(5);
//   totalCount = signal<number>(0);
//   totalPages = signal<number>(0);

//   // بيانات النموذج وحالته
//   formData = signal<DepartmentEmployee>({ id: 0, name: '' });
//   isEditMode = signal<boolean>(false);
//  private constructor(){
//   this.depatRequestString.getAll =
//  }

//   ngOnInit() {
//     this.loadPaginatedData();
//   }
//   // التحقق الذكي من صحة النموذج
//   isFormValid = computed(() => this.formData().name.trim().length >= 2);

//   // الفلترة الديناميكية
//   filteredDepartments = computed(() => {
//     const query = this.searchQuery().toLowerCase();
//     return this.departments().filter(r => r.name.toLowerCase().includes(query));
//   });

//   // جلب البيانات بأسلوب مرن
//   loadPaginatedData() {
//     this.loading.set(true);
//     this.clearAlerts();

//     this.deptService
//       .getWithPagination(this.pageNumber(), this.pageSize())
//       .pipe(
//         takeUntilDestroyed(this.destroyRef),
//         finalize(() => this.loading.set(false)),
//         catchError(error => {
//           this.showError(error.message || 'حدث خطأ أثناء تحميل البيانات');
//           return of({
//             data: [],
//             currentPage: 0,
//             totalPages: 0,
//             totalCount: 0,
//             pageSize: 0,
//             hasPreviousPage: false,
//             hasNextPage: false,
//             succeeded: false,
//             message: error.message,
//           });
//         })
//       )
//       .subscribe({
//         next: res => {
//           if (res.succeeded) {
//             this.departments.set(res.data);
//             this.totalCount.set(res.totalCount);
//             this.totalPages.set(res.totalPages);
//           } else {
//             this.showError('فشل في جلب البيانات من الخادم.');
//           }
//         },
//       });
//   }

//   // حفظ أو تعديل البيانات
//   save() {
//     if (!this.isFormValid()) {
//       this.showError('يرجى إدخال اسم قسم صحيح (حرفين على الأقل).');
//       return;
//     }

//     this.loading.set(true);
//     this.clearAlerts();

//     const operation = this.isEditMode()
//       ? this.deptService.edit(this.formData())
//       : this.deptService.create(this.formData().name);

//     operation
//       .pipe(
//         takeUntilDestroyed(this.destroyRef),
//         finalize(() => this.loading.set(false)),
//         catchError(error => {
//           this.showError(error.message || 'حدث خطأ أثناء معالجة الطلب');
//           return of({
//             succeeded: false,
//             message: error.message,
//             data: null,
//             statusCode: 500,
//             errors: null,
//           });
//         })
//       )
//       .subscribe({
//         next: res => {
//           if (res.succeeded) {
//             this.showSuccess(
//               res.message || (this.isEditMode() ? 'تم تحديث القسم بنجاح!' : 'تم إضافة القسم بنجاح!')
//             );
//             this.resetForm();
//             this.loadPaginatedData();
//           } else {
//             this.showError(res.message || 'تعذر إتمام العملية المطلوبة.');
//           }
//         },
//       });
//   }

//   // حذف قسم
//   deleteDept(id: number) {
//     if (!confirm('هل أنت متأكد من رغبتك في حذف هذا القسم نهائياً؟')) {
//       return;
//     }

//     this.loading.set(true);
//     this.clearAlerts();

//     this.deptService
//       .delete(id)
//       .pipe(
//         takeUntilDestroyed(this.destroyRef),
//         finalize(() => this.loading.set(false)),
//         catchError(error => {
//           this.showError(error.message || 'حدث خطأ أثناء محاولة الحذف');
//           return of({
//             succeeded: false,
//             message: error.message,
//             data: null,
//             statusCode: 500,
//             errors: null,
//           });
//         })
//       )
//       .subscribe({
//         next: res => {
//           if (res.succeeded) {
//             this.showSuccess(res.message || 'تم حذف القسم بنجاح!');
//             // الرجوع للصفحة السابقة إذا تم مسح العنصر الوحيد في الصفحة الحالية
//             if (this.departments().length === 1 && this.pageNumber() > 1) {
//               this.pageNumber.update(p => p - 1);
//             }
//             this.loadPaginatedData();
//           } else {
//             this.showError(res.message || 'فشل في حذف القسم.');
//           }
//         },
//       });
//   }

//   // تعبئة البيانات للتعديل
//   editDept(dept: DepartmentEmployee) {
//     this.formData.set({ ...dept });
//     this.isEditMode.set(true);
//     this.clearAlerts();
//     window.scrollTo({ top: 0, behavior: 'smooth' }); // انتقال سلس لأعلى الصفحة عند التعديل
//   }

//   // التبديل بين الصفحات
//   changePage(newPage: number) {
//     if (newPage >= 1 && newPage <= this.totalPages()) {
//       this.pageNumber.set(newPage);
//       this.loadPaginatedData();
//     }
//   }

//   // تحديث حقل الاسم
//   updateName(newName: string) {
//     this.formData.update(oldValue => ({
//       ...oldValue,
//       name: newName,
//     }));
//   }

//   resetForm() {
//     this.formData.set({ id: 0, name: '' });
//     this.isEditMode.set(false);
//   }

//   // دوال مساعدة لإدارة الإشعارات بمرونة
//   private showSuccess(msg: string) {
//     this.successMessage.set(msg);
//     setTimeout(() => this.successMessage.set(null), 4000);
//   }

//   private showError(msg: string) {
//     this.errorMessage.set(msg);
//     setTimeout(() => this.errorMessage.set(null), 5000);
//   }

//   private clearAlerts() {
//     this.errorMessage.set(null);
//     this.successMessage.set(null);
//   }
// }

import { Component, OnInit, signal, computed, inject, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DepartmentService } from '../department.service';
import { DepartmentEmployee } from '../../models/models';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, finalize } from 'rxjs/operators';
import { of } from 'rxjs';
import { requestsStrings, RequestStrings } from 'app/routes/crud-page-requirement/icrud.service';
import { CrudService } from 'app/routes/crud-page-requirement/crud-service';
// import { SidebarDesignerComponent } from 'app/routes/sidebar-designer/sidebar-designer.component';
import { GenericCrudComponent } from 'app/routes/generic-crud/generic-crud.component';
import { CrudTableComponent } from '@shared/crud/crud-components/crud-table';
import { CrudColumn } from '@shared/crud/models/crud-column';
// @Component({
//   selector: 'app-department',
//   standalone: true,
//   imports: [CommonModule, FormsModule],
//   templateUrl: './department-employee.component.html',
//   styleUrls: ['./department-employee.component.scss'],
// })
// export class DepartmentEmployeeComponent implements OnInit {
//   // private deptService = inject(DepartmentService);
//   private deptService: CrudService<DepartmentEmployee>;
//   private depatRequestString: RequestStrings = {
//     getAll: '/DepartmentEmployee/GetAllDepartmentEmployee',
//     getById: '/DepartmentEmployee/DeptEmp-By-Id',
//     getWithPagination: '/DepartmentEmployee',
//     create: '/DepartmentEmployee/Create',
//     delete: '/DepartmentEmployee/Delete',
//     edit: '/DepartmentEmployee/Edit',
//   };

//   private destroyRef = inject(DestroyRef);

//   // إدارة الحالة باستخدام Signals
//   departments = signal<DepartmentEmployee[]>([]);
//   loading = signal<boolean>(false);
//   errorMessage = signal<string | null>(null);
//   successMessage = signal<string | null>(null);

//   searchQuery = signal('');
//   // إعدادات الترقيم
//   pageNumber = signal<number>(1);
//   pageSize = signal<number>(5);
//   totalCount = signal<number>(0);
//   totalPages = signal<number>(0);

//   // بيانات النموذج وحالته
//   formData = signal<DepartmentEmployee>({ id: 0, name: '' });
//   isEditMode = signal<boolean>(false);
//   private constructor() {
//     this.deptService = new CrudService<DepartmentEmployee>();
//     this.deptService.requesthttpStrings.getWithPagination =
//       this.depatRequestString.getWithPagination;
//   }

//   ngOnInit() {
//     this.deptService.requesthttpStrings = this.depatRequestString;
//     this.loadPaginatedData();
//   }

//   // التحقق الذكي من صحة النموذج
//   isFormValid = computed(() => this.formData().name.trim().length >= 2);

//   // الفلترة الديناميكية
//   filteredDepartments = computed(() => {
//     const query = this.searchQuery().toLowerCase();
//     return this.departments().filter(r => r.name.toLowerCase().includes(query));
//   });

//   // جلب البيانات بأسلوب مرن
//   loadPaginatedData() {
//     this.loading.set(true);
//     this.clearAlerts();

//     this.deptService
//       .getWithPagination(this.pageNumber(), this.pageSize())
//       .pipe(
//         takeUntilDestroyed(this.destroyRef),
//         finalize(() => this.loading.set(false)),
//         catchError(error => {
//           this.showError(error.message || 'حدث خطأ أثناء تحميل البيانات');
//           return of({
//             data: [],
//             currentPage: 0,
//             totalPages: 0,
//             totalCount: 0,
//             pageSize: 0,
//             hasPreviousPage: false,
//             hasNextPage: false,
//             succeeded: false,
//             message: error.message,
//           });
//         })
//       )
//       .subscribe({
//         next: res => {
//           if (res.succeeded) {
//             this.departments.set(res.data);
//             this.totalCount.set(res.totalCount);
//             this.totalPages.set(res.totalPages);
//           } else {
//             this.showError('فشل في جلب البيانات من الخادم.');
//           }
//         },
//       });
//   }

//   // حفظ أو تعديل البيانات
//   save() {
//     if (!this.isFormValid()) {
//       this.showError('يرجى إدخال اسم قسم صحيح (حرفين على الأقل).');
//       return;
//     }

//     this.loading.set(true);
//     this.clearAlerts();

//     const operation = this.isEditMode()
//       ? this.deptService.edit(this.formData())
//       : this.deptService.create(this.formData());

//     operation
//       .pipe(
//         takeUntilDestroyed(this.destroyRef),
//         finalize(() => this.loading.set(false)),
//         catchError(error => {
//           this.showError(error.message || 'حدث خطأ أثناء معالجة الطلب');
//           return of({
//             succeeded: false,
//             message: error.message,
//             data: null,
//             statusCode: 500,
//             errors: null,
//           });
//         })
//       )
//       .subscribe({
//         next: res => {
//           if (res.succeeded) {
//             this.showSuccess(
//               res.message || (this.isEditMode() ? 'تم تحديث القسم بنجاح!' : 'تم إضافة القسم بنجاح!')
//             );
//             this.resetForm();
//             this.loadPaginatedData();
//           } else {
//             this.showError(res.message || 'تعذر إتمام العملية المطلوبة.');
//           }
//         },
//       });
//   }
//   // حذف قسم
//   deleteDept(id: number) {
//     if (!confirm('هل أنت متأكد من رغبتك في حذف هذا القسم نهائياً؟')) {
//       return;
//     }

//     this.loading.set(true);
//     this.clearAlerts();

//     this.deptService
//       .delete(id)
//       .pipe(
//         takeUntilDestroyed(this.destroyRef),
//         finalize(() => this.loading.set(false)),
//         catchError(error => {
//           this.showError(error.message || 'حدث خطأ أثناء محاولة الحذف');
//           return of({
//             succeeded: false,
//             message: error.message,
//             data: null,
//             statusCode: 500,
//             errors: null,
//           });
//         })
//       )
//       .subscribe({
//         next: res => {
//           if (res.succeeded) {
//             this.showSuccess(res.message || 'تم حذف القسم بنجاح!');
//             // الرجوع للصفحة السابقة إذا تم مسح العنصر الوحيد في الصفحة الحالية
//             if (this.departments().length === 1 && this.pageNumber() > 1) {
//               this.pageNumber.update(p => p - 1);
//             }
//             this.loadPaginatedData();
//           } else {
//             this.showError(res.message || 'فشل في حذف القسم.');
//           }
//         },
//       });
//   }

//   // تعبئة البيانات للتعديل
//   editDept(dept: DepartmentEmployee) {
//     this.formData.set({ ...dept });
//     this.isEditMode.set(true);
//     this.clearAlerts();
//     window.scrollTo({ top: 0, behavior: 'smooth' }); // انتقال سلس لأعلى الصفحة عند التعديل
//   }

//   // التبديل بين الصفحات
//   changePage(newPage: number) {
//     if (newPage >= 1 && newPage <= this.totalPages()) {
//       this.pageNumber.set(newPage);
//       this.loadPaginatedData();
//     }
//   }

//   // تحديث حقل الاسم
//   updateName(newName: string) {
//     this.formData.update(oldValue => ({
//       ...oldValue,
//       name: newName,
//     }));
//   }

//   resetForm() {
//     this.formData.set({ id: 0, name: '' });
//     this.isEditMode.set(false);
//   }

//   // دوال مساعدة لإدارة الإشعارات بمرونة
//   private showSuccess(msg: string) {
//     this.successMessage.set(msg);
//     setTimeout(() => this.successMessage.set(null), 4000);
//   }

//   private showError(msg: string) {
//     this.errorMessage.set(msg);
//     setTimeout(() => this.errorMessage.set(null), 5000);
//   }

//   private clearAlerts() {
//     this.errorMessage.set(null);
//     this.successMessage.set(null);
//   }
// }

@Component({
  selector: 'app-department',
  standalone: true,
  imports: [GenericCrudComponent],
  template: `
    <app-generic-crud [crudService]="deptService" entityName="قسم" headerIcon="bi-building">
    </app-generic-crud>
  `,
  // styleUrls: ['./department-employee.component.scss'],
})
export class DepartmentEmployeeComponent implements OnInit {
  private columns: CrudColumn<DepartmentEmployee>[] = [
    {
      key: 'id',
      title: '# المعرف',
      width: '20%',
      align: 'center',
    },

    {
      key: 'name',
      title: 'اسم القسم',
      width: '60%',
    },
  ];

  deptService: CrudService<DepartmentEmployee>;
  private constructor() {
    this.deptService = new CrudService<DepartmentEmployee>();
    this.deptService.requesthttpStrings = {
      getAll: '/DepartmentEmployee/GetAllDepartmentEmployee',
      getById: '/DepartmentEmployee/DeptEmp-By-Id',
      getWithPagination: '/DepartmentEmployee',
      create: '/DepartmentEmployee/Create',
      delete: '/DepartmentEmployee/Delete',
      edit: '/DepartmentEmployee/Edit',
    };
  }
  ngOnInit() {}
}
