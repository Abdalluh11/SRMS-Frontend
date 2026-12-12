// import { Injectable, inject } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { ApiResponse, DepartmentEmployee, PaginatedResponse } from '../models/models';
// import { Observable } from 'rxjs';

// @Injectable({
//   providedIn: 'root',
// })
// export class DepartmentService {
//   private http = inject(HttpClient);
//   private baseUrl = '/DepartmentEmployee';

//   getAll() {
//     return this.http.get<ApiResponse<DepartmentEmployee[]>>(
//       `${this.baseUrl}/GetAllDepartmentEmployee`
//     );
//   }

//   getById(id: number) {
//     return this.http.get<ApiResponse<DepartmentEmployee[]>>(`${this.baseUrl}/DeptEmp-By-Id/${id}`);
//   }

//   getWithPagination(pageNumber: number, pageSize: number) {
//     return this.http.get<PaginatedResponse<DepartmentEmployee>>(
//       `${this.baseUrl}/Pagination?PageNumber=${pageNumber}&PageSize=${pageSize}`
//     );
//   }

//   create(name: string) {
//     return this.http.post<ApiResponse<any>>(`${this.baseUrl}/Create`, { name });
//   }

//   edit(department: DepartmentEmployee) {
//     return this.http.post<ApiResponse<any>>(`${this.baseUrl}/Edit`, department);
//   }

//   delete(id: number) {
//     return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/Delete/${id}`);
//   }
// }
// departmentService.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import {
  ApiResponse,
  DepartmentEmployee,
  DepartmentEmployeeAssignment,
  PaginatedResponse,
} from '../models/models';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class DepartmentService {
  private http = inject(HttpClient);
  // يفضل الحصول على الـ baseUrl من ملف environment لتحسين قابلية التكوين
  private baseUrl = '/DepartmentEmployee'; // افتراض أن لديك environment.apiUrl

  // دالة مساعدة لمعالجة الأخطاء
  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'حدث خطأ غير معروف!';
    if (error.error instanceof ErrorEvent) {
      // خطأ من جانب العميل أو الشبكة
      errorMessage = `خطأ: ${error.error.message}`;
    } else {
      // خطأ من جانب الخادم
      if (error.status === 0) {
        errorMessage = 'لا يمكن الاتصال بالخادم. يرجى التحقق من اتصالك بالإنترنت أو محاولة لاحقًا.';
      } else {
        errorMessage = `خطأ في الخادم ${error.status}: ${error.message}`;
        if (error.error && error.error.message) {
          errorMessage = error.error.message; // استخدم رسالة الخطأ من الـ backend إن وجدت
        } else if (error.status === 404) {
          errorMessage = 'المورد المطلوب غير موجود.';
        } else if (error.status === 400) {
          errorMessage = 'طلب غير صالح. يرجى التحقق من البيانات المدخلة.';
        }
      }
    }
    console.error(error); // للسجلات
    return throwError(() => new Error(errorMessage));
  }

  getAll(): Observable<ApiResponse<DepartmentEmployee[]>> {
    return this.http
      .get<ApiResponse<DepartmentEmployee[]>>(`${this.baseUrl}/GetAllDepartmentEmployee`)
      .pipe(catchError(this.handleError));
  }

  // تم تعديل نوع الاستجابة ليكون DepartmentEmployee واحدًا، وليس مصفوفة
  // بناءً على المنطق أن getById يجب أن يُرجع عنصرًا واحدًا.
  getById(id: number): Observable<ApiResponse<DepartmentEmployee>> {
    return this.http
      .get<ApiResponse<DepartmentEmployee>>(`${this.baseUrl}/DeptEmp-By-Id/${id}`)
      .pipe(catchError(this.handleError));
  }

  getWithPagination(
    pageNumber: number,
    pageSize: number
  ): Observable<PaginatedResponse<DepartmentEmployee>> {
    return this.http
      .get<
        PaginatedResponse<DepartmentEmployee>
      >(`${this.baseUrl}/Pagination?PageNumber=${pageNumber}&PageSize=${pageSize}`)
      .pipe(catchError(this.handleError));
  }

  create(name: string): Observable<ApiResponse<any>> {
    return this.http
      .post<ApiResponse<any>>(`${this.baseUrl}/Create`, { name })
      .pipe(catchError(this.handleError));
  }

  edit(department: DepartmentEmployee): Observable<ApiResponse<any>> {
    return this.http
      .post<ApiResponse<any>>(`${this.baseUrl}/Edit`, department)
      .pipe(catchError(this.handleError));
  }

  delete(id: number): Observable<ApiResponse<any>> {
    return this.http
      .delete<ApiResponse<any>>(`${this.baseUrl}/Delete/${id}`)
      .pipe(catchError(this.handleError));
  }

  getEmployeeAssignments(): Observable<ApiResponse<DepartmentEmployeeAssignment[]>> {
    return this.http
      .get<ApiResponse<DepartmentEmployeeAssignment[]>>(`${this.baseUrl}/EmployeeAssignments`)
      .pipe(catchError(this.handleError));
  }

  assignEmployee(employeeId: number, departmentId: number): Observable<ApiResponse<unknown>> {
    return this.http
      .put<ApiResponse<unknown>>(`${this.baseUrl}/AssignEmployee`, { employeeId, departmentId })
      .pipe(catchError(this.handleError));
  }
}

// مثال لملف environment.ts (تحتاج لإنشائه في src/environments)
/*
export const environment = {
  production: false,
  apiUrl: 'http://localhost:5172'
};

// ملف environment.prod.ts
export const environment = {
  production: true,
  apiUrl: 'https://api.yourdomain.com'
};
*/
