import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, Role } from '../models/role.model';
import { RolePermissionData, Permission } from '../models/permission.model';

@Injectable({
  providedIn: 'root',
})
export class RoleService {
  constructor(private http: HttpClient) {}

  getRoles() {
    return this.http.get<ApiResponse<Role[]>>('Roles/Role-List');
  }

  getRoleById(id: number) {
    return this.http.get<ApiResponse<Role[]>>('Roles/Role-By-Id/${id}');
  }

  createRole(roleName: string) {
    return this.http.post('Roles/Create', { roleName });
  }

  updateRole(id: number, name: string) {
    return this.http.post('Roles/Edit', { id, name });
  }

  deleteRole(id: number) {
    return this.http.delete(`Roles/Delete/${id}`);
  }

  getRolePermissions(id: number) {
    return this.http.get<ApiResponse<RolePermissionData[]>>('Roles/Manage-Role-Permissions/${id}');
  }

  updateRolePermissions(id: number, permissions: Permission[]) {
    return this.http.post('Roles/Update-Role-Permissions', {
      id: id,
      requestPermissions: permissions,
    });
  }
}
