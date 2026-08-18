// Employee & Roles
export interface JobRole {
  id: number;
  name: string;
}

export interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  salary: number; // الر الأساسي
  jobRoleId: number;
  jobRoleName?: string;
  joinDate: Date;
  isActive: boolean;
  address?: string;
  nationalId?: string;
}

// Transactions (Bonuses, Advances, Salaries)
export type TransactionType = 'Bonus' | 'Advance' | 'Salary' | 'Deduction';

export interface EmployeeTransaction {
  id: number;
  employeeId: number;
  employeeName?: string;
  type: TransactionType;
  amount: number;
  date: Date;
  description: string;
  month?: number; // لشهر معين (الرواتب)
  year?: number;
}

export interface EmployeeAttendance {
  id: number;
  employeeId: number;
  date: Date;
  status: 'Present' | 'Absent' | 'Late' | 'Leave';
}
