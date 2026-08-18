// import { Component, OnInit, signal, computed, inject, DestroyRef, Input, input, effect } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';
// import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
// import { catchError, finalize } from 'rxjs/operators';
// import { of } from 'rxjs';
// import { CrudConfig, RequestStrings } from 'app/routes/crud-page-requirement/icrud.service';
// import { CrudService } from 'app/routes/crud-page-requirement/crud-service';
// // import { SidebarDesignerComponent } from 'app/routes/sidebar-designer/sidebar-designer.component';

// @Component({
//   selector: 'app-department',
//   standalone: true,
//   imports: [CommonModule, FormsModule],
//   templateUrl: './crud-page.component.html',
//   styleUrls: ['./crud-page.component.scss'],
// })
// export class CrudPageComponent<T> implements OnInit {
//   // private deptService = inject(DepartmentService);
//   @Input() depatRequestString!: RequestStrings;
//   @Input() deptService!: CrudService<T>;
//   createModel = input.required<() => T>();
//   validate = input.required<(data: T) => boolean>();

//   private destroyRef = inject(DestroyRef);

//   // إدارة الحالة باستخدام Signals
//   departments = signal<T[]>([]);
//   loading = signal<boolean>(false);
//   errorMessage = signal<string | null>(null);
//   successMessage = signal<string | null>(null);

//   searchQuery = signal('');
//   // إعدادات الترقيم
//   pageNumber = signal<number>(1);
//   pageSize = signal<number>(5);
//   totalCount = signal<number>(0);
//   totalPages = signal<number>(0);

//   formData = signal<T>({} as T);

//   /*
//   // create model function call from typeScript

//   modelFactory = () => ({
//     id: 0,
//     name: '',
//     code: '',
//   });

//   // from HTML
//   <app-crud [createModel]="modelFactory"></app-crud>

//   */
//   //

//   isEditMode = signal<boolean>(false);

//   constructor() {
//     effect(() => {
//       this.formData.set(this.createModel()());
//     });
//   }

//   // بيانات النموذج وحالته

//   ngOnInit() {
//     this.loadPaginatedData();
//   }

//   // التحقق الذكي من صحة النموذج
//   // isFormValid = computed(() => this.formData().name.trim().length >= 2);
//   isFormValid = computed(() => this.validate()(this.formData()));
//   /*

//   // from typeScript of child

//   validateDepartment = (d: DepartmentDto) =>
//   d.name.trim().length >= 2;

//  // from HTML
//  <app-crud
//   [validate]="validateDepartment">
// </app-crud>

//   */

//   // الفلترة الديناميكية
//   // filteredDepartments = computed(() => {
//   //   const query = this.searchQuery().toLowerCase();
//   //   return this.departments().filter(r => r.name.toLowerCase().includes(query));
//   // });

//   /*

//   */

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
//   editDept(dept: T) {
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

//   // resetForm() {
//   //   this.formData.set({});
//   //   this.isEditMode.set(false);
//   // }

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
