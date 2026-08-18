import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, DepartmentEmployee } from '../models/models';

@Injectable({
  providedIn: 'root',
})
export class DepartmentEmployeeService {
  constructor(private http: HttpClient) {}

  getDepartmentEmployees() {
    return this.http.get<ApiResponse<DepartmentEmployee[]>>(
      'DepartmentEmployee/GetAllDepartmentEmployee'
    );
  }

  getDeptEmpById(id: number) {
    return this.http.get<ApiResponse<DepartmentEmployee[]>>(
      '/DepartmentEmployee/DeptEmp-By-Id/${id}'
    );
  }

  createDepart(DepartName: string) {
    return this.http.post('/DepartmentEmployee/Create', { DepartName });
  }

  updateDepart(id: number, name: string) {
    return this.http.post('DepartmentEmployee/Edit', { id, name });
  }

  deleteDepart(id: number) {
    return this.http.delete(`DepartmentEmployee/Delete/${id}`);
  }

  // getRolePermissions(id: number) {
  //   return this.http.get<ApiResponse<RolePermissionData[]>>('Roles/Manage-Role-Permissions/${id}');
  // }

  // updateRolePermissions(id: number, permissions: Permission[]) {
  //   return this.http.post('Roles/Update-Role-Permissions', {
  //     id: id,
  //     requestPermissions: permissions,
  //   });
  // }
}
