import { ApiResponse } from '@core';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '../models/models';

export interface ICrudService<T> {
  getAll(): Observable<ApiResponse<T[]>>;
  getById(id: number): Observable<ApiResponse<T>>;
  getWithPagination(pageNumber: number, pageSize: number): Observable<PaginatedResponse<T>>;
  create(model: T): Observable<ApiResponse<any>>;
  edit(entity: T): Observable<ApiResponse<any>>;
  delete(id: number): Observable<ApiResponse<any>>;
}

export interface CrudConfig<T> {
  title: string;
  requestString: RequestStrings;
  service: ICrudService<T>;
  columns: CrudColumn[];
  search: boolean;
  pagination: boolean;
  pageSize: number;
}

export interface CrudColumn {
  field: string;
  title: string;
  type?: 'text' | 'number' | 'date' | 'boolean' | 'currency';
  width?: string;
}

export interface RequestStrings {
  getAll: string;
  getById: string;
  getWithPagination: string;
  create: string;
  edit: string;
  delete: string;
}

type RequestsType = {
  [key: string]: RequestStrings;
};

export const requestsStrings: RequestsType = {
  department: {
    getAll: '/DepartmentEmployee/GetAllDepartmentEmployee',
    getById: '/DepartmentEmployee/DeptEmp-By-Id',
    getWithPagination: '/DepartmentEmployee',
    create: '/DepartmentEmployee/Create',
    delete: '/DepartmentEmployee/Delete',
    edit: '/DepartmentEmployee/Edit',
  },
  employee: {
    getAll: 'Employee.GetAll',
    getById: 'Employee.GetById',
    getWithPagination: 'Employee.GetWithPagination',
    create: 'Employee.Create',
    edit: 'Employee.Edit',
    delete: 'Employee.Delete',
  },
};
