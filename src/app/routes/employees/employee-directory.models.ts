export interface EmployeeDirectoryItem {
  userId: number | null;
  userName: string | null;
  email: string | null;
  isActive: boolean | null;
  roleName: string | null;
  firstName: string | null;
  middleName: string | null;
  lastName: string | null;
  phoneNumber: string | null;
  phones?: string | null;
  salary: number | null;
  jobName: string | null;
  departmentId: number | null;
  departmentName: string | null;
  hireDate: string | null;
}

export interface EmployeeCreateRequest {
  userName: string;
  email: string;
  password: string;
  confirmPassword: string;
  roleId: number;
  firstName: string;
  middleName: string;
  lastName: string;
  phone: string | null;
  salary: number | null;
  jobName: string;
  departmentId: number;
}

export interface EmployeeUpdateRequest {
  userName: string;
  email: string;
  firstName: string;
  middleName: string;
  lastName: string;
  phone: string | null;
  salary: number | null;
  departmentId: number;
  isActive: boolean;
}

export interface EmployeeLookupOption {
  id: number;
  name: string;
}

export interface EmployeeApiResponse<T> {
  succeeded: boolean;
  data: T;
  message?: string;
  errors?: unknown;
}
