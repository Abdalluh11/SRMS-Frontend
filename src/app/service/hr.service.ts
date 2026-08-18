import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Employee , JobRole, EmployeeTransaction, EmployeeAttendance } from 'app/routes/models/hr.model';

@Injectable({ providedIn: 'root' })
export class HrService {

  constructor(private http: HttpClient) {}


  getJobRoles(): Observable<JobRole[]> {
    return this.http.get<JobRole[]>(`/JobRoles`);
  }

  addJobRole(role: JobRole): Observable<JobRole> {
    return this.http.post<JobRole>(`/JobRoles`, role);
  }


  getEmployees(): Observable<Employee[]> {
    return this.http.get<Employee[]>(`/Employees`);
  }

  getEmployeeById(id: number): Observable<Employee> {
    return this.http.get<Employee>(`/Employees/${id}`);
  }

  addEmployee(emp: Employee): Observable<Employee> {
    return this.http.post<Employee>(`/Employees`, emp);
  }

  updateEmployee(id: number, emp: Employee): Observable<Employee> {
    return this.http.put<Employee>(`/Employees/${id}`, emp);
  }

  deleteEmployee(id: number): Observable<void> {
    return this.http.delete<void>(`/Employees/${id}`);
  }


  addTransaction(trans: EmployeeTransaction): Observable<EmployeeTransaction> {
    return this.http.post<EmployeeTransaction>(`/Transactions`, trans);
  }

  getEmployeeTransactions(employeeId: number): Observable<EmployeeTransaction[]> {
    return this.http.get<EmployeeTransaction[]>(`/Transactions/employee/${employeeId}`);
  }

  paySalary(month: number, year: number): Observable<any> {
    return this.http.post(`/Salaries/pay`, { month, year });
  }


  recordAttendance(attendance: EmployeeAttendance): Observable<EmployeeAttendance> {
    return this.http.post<EmployeeAttendance>(`/Attendance`, attendance);
  }
}
