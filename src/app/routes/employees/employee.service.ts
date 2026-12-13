import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  EmployeeApiResponse,
  EmployeeCreateRequest,
  EmployeeDirectoryItem,
  EmployeeLookupOption,
  EmployeeUpdateRequest,
} from './employee-directory.models';

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private readonly http = inject(HttpClient);
  private readonly employeeUrl = '/Employee';

  getEmployees(): Observable<EmployeeApiResponse<EmployeeDirectoryItem[]>> {
    return this.http.get<EmployeeApiResponse<EmployeeDirectoryItem[]>>(this.employeeUrl);
  }

  getEmployeeById(id: number): Observable<EmployeeApiResponse<EmployeeDirectoryItem[]>> {
    return this.http.get<EmployeeApiResponse<EmployeeDirectoryItem[]>>(`${this.employeeUrl}/${id}`);
  }

  createEmployee(request: EmployeeCreateRequest): Observable<EmployeeApiResponse<unknown>> {
    return this.http.post<EmployeeApiResponse<unknown>>(this.employeeUrl, request);
  }

  updateEmployee(
    id: number,
    request: EmployeeUpdateRequest
  ): Observable<EmployeeApiResponse<unknown>> {
    return this.http.put<EmployeeApiResponse<unknown>>(`${this.employeeUrl}/${id}`, request);
  }

  deleteEmployee(id: number): Observable<EmployeeApiResponse<unknown>> {
    return this.http.delete<EmployeeApiResponse<unknown>>(`${this.employeeUrl}/${id}`);
  }

  getDepartments(): Observable<EmployeeApiResponse<EmployeeLookupOption[]>> {
    return this.http.get<EmployeeApiResponse<EmployeeLookupOption[]>>(
      '/DepartmentEmployee/GetAllDepartmentEmployee'
    );
  }

  getRoles(): Observable<EmployeeApiResponse<EmployeeLookupOption[]>> {
    return this.http.get<EmployeeApiResponse<EmployeeLookupOption[]>>('/Roles/Role-List');
  }
}
