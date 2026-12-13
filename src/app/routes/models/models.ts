export interface ApiResponse<T> {
  statusCode: number;
  meta: any;
  succeeded: boolean;
  message: string;
  errors: any;
  data: T;
}

export interface PaginatedResponse<T> {
  data: T[];
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
  succeeded: boolean;
}

export interface BankFormDto {
  bankId?: number | null;
  secretKey?: string | null;
  balance?: number | null;
  accountNumberBank?: string | null;
  paymentMethodId?: number | null;
  name?: string | null;
  image?: any;
}

export interface BankFormDtoRequest extends BankFormDto {
  image?: File | null;
}

export interface BankFormDtoResponse extends BankFormDto {
  image?: string | null;
}
export interface DepartmentEmployee {
  id?: number;
  name: string;
}

export interface DepartmentEmployeeAssignment {
  employeeId: number;
  userId: number | null;
  userName: string | null;
  fullName: string | null;
  jobName: string | null;
  departmentId: number | null;
  departmentName: string | null;
}

export interface InvoiceItem {
  product: Product;
  quantity: number;
}

export type InvoiceStatus = 'Pending' | 'InProgress' | 'Completed' | 'Cancelled';
export type InvoiceType = 'local' | 'takeaway' | 'online';
export type PaymentMethod = 'cash' | 'electronic';

export interface Invoice {
  id?: number;
  items: ProductMenuOrder[];
  status: number;
  paymentMethod?: PaymentMethod;
  total: number;
  discountAmount?: number;
  netAmount?: number;
  type?: InvoiceType;
  timestamp?: Date;
  tableNumber?: number;
  address?: string;
}

export interface DeliveryRep {
  id: number;
  name: string;
  activeOrders: number;
  balance: number;
}

export interface InventoryItem {
  id: number;
  name: string;
  quantity: number;
  lowStockThreshold: number;
}

export interface DispensingRequest {
  productId: number;
  quantity: number;
  type: 'damaged' | 'restaurant';
  reason?: string; // For damaged
}

export interface Alert {
  id: number;
  message: string;
  timestamp: Date;
  status: 'pending' | 'read';
}

// models/menu.model.ts

export interface KitchenDepartment {
  id: number;
  name: string;
}

export interface ProductMenu {
  id: number;
  departmentId: number;
  name: string;
  nameAr?: string;
  description: string;
  imageUrl: string;
  basePrice: number;
  isAvailable: boolean;
  isPopular: boolean;
  preparationTime?: number;
  calories?: number;
  allergens?: string[];
  productSizes: ProductSize[];
}

export interface CartItem {
  id: string;
  productId: number;
  productName: string;
  productImage?: string; // ✅
  sizeId: number;
  sizeDescription: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  specialInstructions?: string;
}

export interface Cart {
  items: CartItem[];
  subtotal: number;
  taxAmount: number;
  deliveryFee: number;
  totalAmount: number;
  itemCount: number;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  imageUrl?: string;
  kitchenDepartmentId: number;
}

export interface ProductSize {
  id: number;
  sizeName?: string;
  description: string;
  quantityInUnit: number;
  basePrice: number;
}

export interface ProductMenuOrder {
  productId: number;
  productSizeId: number;
  quantity: number;
  product?: Product;
  productSize?: ProductSize;
}

//  تعليق فاتورة
export interface HeldInvoice {
  id: number;
  time: Date;
  note: string;
  items: ProductMenuOrder[];
  tableNumber: number | null;
  subtotal: number;
  discount: number;
  discountType: 'percent' | 'value';
  total: number;
}
