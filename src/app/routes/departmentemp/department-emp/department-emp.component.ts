// import { Component, OnInit, signal, computed, inject } from '@angular/core';

// import { FormsModule } from '@angular/forms';
// import { CommonModule } from '@angular/common';
// import { DepartmentEmployeeService } from '../dept-emp.service';
// import { DepartmentEmployee } from '../../models/models';
// import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
// import { catchError, finalize } from 'rxjs/operators';
// import { of } from 'rxjs';

// @Component({
//   selector: 'app-roles',
//   standalone: true,
//   imports: [FormsModule, CommonModule],
//   templateUrl: './department-emp.component.html',
//   styleUrl: './department-emp.component.scss',
// })
// export class DepartmentEmpComponent implements OnInit {
//   private departmentService = inject(DepartmentEmployeeService);

//   // --- Signals ---
//   departmentEmployees = signal<DepartmentEmployee[]>([]);
//   isLoading = signal(false);
//   searchQuery = signal('');
//   newDepartName = signal('');
//   editingDepartment = signal<DepartmentEmployee | null>(null);

//   // الصلاحيات
//   // selectedRoleId = signal<number | null>(null);
//   // permissions = signal<Permission[]>([]);
//   isModalOpen = signal(false);

//   // الفلترة الديناميكية
//   filteredDepartments = computed(() => {
//     const query = this.searchQuery().toLowerCase();
//     return this.departmentEmployees().filter(r => r.name.toLowerCase().includes(query));
//   });

//   ngOnInit() {
//     this.loadDepartments();
//   }

//   loadDepartments() {
//     this.isLoading.set(true);
//     this.departmentService.getDepartmentEmployees().subscribe({
//       next: res => this.departmentEmployees.set(res.data),
//       complete: () => this.isLoading.set(false),
//     });
//   }

//   // // دالة جلب اللون بناءً على نوع الصلاحية (نظام Matero)
//   // getPermColor(type: string): string {
//   //   if (type.startsWith('USER')) return 'info';
//   //   if (type.startsWith('ROLE')) return 'primary';
//   //   if (type.startsWith('REPORT')) return 'warning';
//   //   if (type.startsWith('SETTINGS')) return 'teal';
//   //   return 'secondary';
//   // }

//   saveDepartment() {
//     const name = this.newDepartName();
//     if (!name) return;
//     const department = this.editingDepartment();

//     if (department) {
//       this.departmentService.updateDepart(department.id, name).subscribe(() => {
//         this.loadDepartments();
//         this.resetForm();
//       });
//     } else {
//       this.departmentService.createDepart(name).subscribe(() => {
//         this.loadDepartments();
//         this.resetForm();
//       });
//     }
//   }

//   setEditMode(depart: DepartmentEmployee) {
//     this.editingDepartment.set(depart);
//     this.newDepartName.set(depart.name);
//   }

//   deleteDepartment(id: number) {
//     if (confirm('هل أنت متأكد من الحذف؟')) {
//       this.departmentService.deleteDepart(id).subscribe(() => this.loadDepartments());
//     }
//   }

//   // openPermissions(roleId: number) {
//   //   this.selectedRoleId.set(roleId);
//   //   this.roleService.getRolePermissions(roleId).subscribe(res => {
//   //     if (res.succeeded) {
//   //       this.permissions.set(res.data[0].resultPermissions);
//   //       this.isModalOpen.set(true);
//   //     }
//   //   });
//   // }

//   // togglePermission(index: number) {
//   //   this.permissions.update(perms => {
//   //     const newPerms = [...perms];
//   //     newPerms[index] = { ...newPerms[index], value: !newPerms[index].value };
//   //     return newPerms;
//   //   });
//   // }

//   // savePermissions() {
//   //   if (this.selectedRoleId()) {
//   //     this.roleService
//   //       .updateRolePermissions(this.selectedRoleId()!, this.permissions())
//   //       .subscribe(() => this.isModalOpen.set(false));
//   //   }
//   // }

//   resetForm() {
//     this.editingDepartment.set(null);
//     this.newDepartName.set('');
//   }
// }
