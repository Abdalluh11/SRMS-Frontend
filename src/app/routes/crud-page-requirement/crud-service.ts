import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ApiResponse, PaginatedResponse } from '../models/models';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ICrudService, requestsStrings, RequestStrings } from './icrud.service';

@Injectable({
  providedIn: 'root',
})
export class CrudService<T> implements ICrudService<T> {
  private http = inject(HttpClient);
  public requesthttpStrings: RequestStrings = {
    getAll: '',
    getById: '',
    getWithPagination: '',
    create: '',
    delete: '',
    edit: '',
  };
  // يفضل الحصول على الـ baseUrl من ملف environment لتحسين قابلية التكوين
  // افتراض أن لديك environment.apiUrl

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

  setRequest(requestStr: RequestStrings) {
    this.requesthttpStrings = requestStr;
  }

  getAll(): Observable<ApiResponse<T[]>> {
    return this.http
      .get<ApiResponse<T[]>>(`${this.requesthttpStrings.getAll}`)
      .pipe(catchError(this.handleError));
  }

  // تم تعديل نوع الاستجابة ليكون DepartmentEmployee واحدًا، وليس مصفوفة
  // بناءً على المنطق أن getById يجب أن يُرجع عنصرًا واحدًا.
  getById(id: number): Observable<ApiResponse<T>> {
    return this.http
      .get<ApiResponse<T>>(`${this.requesthttpStrings.getById}/${id}`)
      .pipe(catchError(this.handleError));
  }

  getWithPagination(pageNumber: number, pageSize: number): Observable<PaginatedResponse<T>> {
    return this.http
      .get<
        PaginatedResponse<T>
      >(`${this.requesthttpStrings.getWithPagination}/Pagination?PageNumber=${pageNumber}&PageSize=${pageSize}`)
      .pipe(catchError(this.handleError));
  }

  create(model: any): Observable<ApiResponse<any>> {
    return this.http
      .post<ApiResponse<any>>(`${this.requesthttpStrings.create}`, model)
      .pipe(catchError(this.handleError));
  }

  edit(entity: any): Observable<ApiResponse<any>> {
    return this.http
      .post<ApiResponse<any>>(`${this.requesthttpStrings.edit}`, entity)
      .pipe(catchError(this.handleError));
  }

  delete(id: number): Observable<ApiResponse<any>> {
    return this.http
      .delete<ApiResponse<any>>(`${this.requesthttpStrings.delete}/${id}`)
      .pipe(catchError(this.handleError));
  }
}
