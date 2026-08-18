export interface User {
  id: number;
  userName: string;
  email: string;
  password: string;
  userSubType: string;
  tableNumber?: string | undefined;
  feedbackSourceId?: number | undefined;
  status?: boolean | undefined;
  subInventoryId?: number | undefined;
  manageId?: number | undefined;
  description?: string | undefined;
  name?: string | undefined;
  kitchenId?: number | undefined;
  inventoryId?: number | undefined;
  paymentMethodId?: number | undefined;
  accountId?: number | undefined;
  type?: string | undefined;
}

// src/app/models/user.model.ts
export interface UserDTOs {
  id?: number;
  email: string;
  userName: string;
  password: string;
  confirmPassword: string;
  roleName: string;
  userType: string; // مثل "Party", "Session", إلخ
  partyTypePos?: string; // مثل "Customer", "Supplier", "Employee"
  jobName?: string; // مثل "Admin", "Cashier"
  firstName?: string;
  middleName?: string;
  lastName?: string;
  phone?: string;
  city?: string; // أضفته بناءً على الإصلاحات
  street?: string;
  apartmentNumber?: string;
  tableNumber?: string;
  paymentMethodId?: number;
  description?: string;
  manageId?: number;
  kitchenId?: number;
  name?: string;
  salary?: number;
  imageUrl?: string;
  hireDate?: Date;
  departmentId?: number;
  deliveryTakeaway_Flag?: boolean;
  waiter_Flag?: boolean;
  vehicleDetails?: string;
  licnseNumber?: string; // تصحيح إملائي إلى licenseNumber إذا أردت
  isActive?: boolean;
}

export interface UserResponse {
  message: string; // مثل "Success" أو "Failed"
}

export interface Role {
  id: number;
  name: string;
}
