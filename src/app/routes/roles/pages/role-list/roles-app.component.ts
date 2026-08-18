// import { Component, OnInit } from '@angular/core';
// import { RoleService } from '../../services/roles.services';
// import { Role} from '../../models/role.model';
// import { Permission } from '../../models/permission.model';
// import { FormsModule } from '@angular/forms';
// import { CommonModule } from '@angular/common';
// @Component({
//   selector: 'app-roles',
//   standalone: true,
//   imports: [FormsModule, CommonModule],
//    templateUrl: './roles-app.component.html',
//   styleUrl: './roles-app.component.scss'
// })
// export class RolesAppComponent implements OnInit {
//   roles: Role[] = [];

//   // لغرض الإضافة والتعديل
//   newRoleName: string = '';
//   editingRole: Role | null = null;

//   // لغرض الصلاحيات
//   selectedRoleId: number | null = null;
//   permissions: Permission[] = [];
//   showPermissionsModal: boolean = false;

//   constructor(private roleService: RoleService) {}

//   ngOnInit(): void {
//     this.loadRoles();
//   }

//   loadRoles() {
//     this.roleService.getRoles().subscribe(res => {
//       if (res.succeeded) this.roles = res.data;
//     });
//   }

//   saveRole() {
//     if (this.editingRole) {
//       // تعديل
//       this.roleService.updateRole(this.editingRole.id, this.newRoleName).subscribe(() => {
//         this.resetForm();
//         this.loadRoles();
//       });
//     } else {
//       // إضافة
//       this.roleService.createRole(this.newRoleName).subscribe(() => {
//         this.resetForm();
//         this.loadRoles();
//       });
//     }
//   }

//   editRole(role: Role) {
//     this.editingRole = role;
//     this.newRoleName = role.name;
//   }

//   deleteRole(id: number) {
//     if (confirm('هل أنت متأكد من الحذف؟')) {
//       this.roleService.deleteRole(id).subscribe(() => this.loadRoles());
//     }
//   }

//   managePermissions(roleId: number) {
//     this.selectedRoleId = roleId;
//     this.roleService.getRolePermissions(roleId).subscribe(res => {
//       if (res.succeeded && res.data.length > 0) {
//         this.permissions = res.data[0].resultPermissions;
//         this.showPermissionsModal = true;
//       }
//     });
//   }

//   savePermissions() {
//     if (this.selectedRoleId) {
//       this.roleService.updateRolePermissions(this.selectedRoleId, this.permissions).subscribe(() => {
//         alert('تم تحديث الصلاحيات بنجاح');
//         this.showPermissionsModal = false;
//       });
//     }
//   }

//   resetForm() {
//     this.editingRole = null;
//     this.newRoleName = '';
//   }
// }

import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { RoleService } from '../../services/roles.services';
import { Role } from '../../models/role.model';
import { Permission } from '../../models/permission.model';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-roles',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './roles-app.component.html',
  styleUrl: './roles-app.component.scss',
})
export class RolesAppComponent implements OnInit {
  private roleService = inject(RoleService);

  // --- Signals ---
  roles = signal<Role[]>([]);
  isLoading = signal(false);
  searchQuery = signal('');
  newRoleName = signal('');
  editingRole = signal<Role | null>(null);

  // الصلاحيات
  selectedRoleId = signal<number | null>(null);
  permissions = signal<Permission[]>([]);
  isModalOpen = signal(false);

  // الفلترة الديناميكية
  filteredRoles = computed(() => {
    const query = this.searchQuery().toLowerCase();
    return this.roles().filter(r => r.name.toLowerCase().includes(query));
  });

  ngOnInit() {
    this.loadRoles();
  }

  loadRoles() {
    this.isLoading.set(true);
    this.roleService.getRoles().subscribe({
      next: res => this.roles.set(res.data),
      complete: () => this.isLoading.set(false),
    });
  }

  saveRole() {
    const name = this.newRoleName();
    if (!name) return;
    const role = this.editingRole();

    if (role) {
      this.roleService.updateRole(role.id, name).subscribe(() => {
        this.loadRoles();
        this.resetForm();
      });
    } else {
      this.roleService.createRole(name).subscribe(() => {
        this.loadRoles();
        this.resetForm();
      });
    }
  }

  setEditMode(role: Role) {
    this.editingRole.set(role);
    this.newRoleName.set(role.name);
  }

  deleteRole(id: number) {
    if (confirm('هل أنت متأكد من الحذف؟')) {
      this.roleService.deleteRole(id).subscribe(() => this.loadRoles());
    }
  }

  openPermissions(roleId: number) {
    this.selectedRoleId.set(roleId);
    this.roleService.getRolePermissions(roleId).subscribe(res => {
      if (res.succeeded) {
        this.permissions.set(res.data[0].resultPermissions);
        this.isModalOpen.set(true);
      }
    });
  }

  togglePermission(index: number) {
    this.permissions.update(perms => {
      const newPerms = [...perms];
      newPerms[index] = { ...newPerms[index], value: !newPerms[index].value };
      return newPerms;
    });
  }

  savePermissions() {
    if (this.selectedRoleId()) {
      this.roleService
        .updateRolePermissions(this.selectedRoleId()!, this.permissions())
        .subscribe(() => this.isModalOpen.set(false));
    }
  }

  resetForm() {
    this.editingRole.set(null);
    this.newRoleName.set('');
  }
}
