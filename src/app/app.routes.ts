import { Routes } from '@angular/router';
import { authGuard } from '@core';
import { AdminLayoutComponent } from '@theme/admin-layout/admin-layout.component';
import { AuthLayoutComponent } from '@theme/auth-layout/auth-layout.component';
// import { DashboardComponent } from './routes/dashboard/dashboard.component';
import { Error403Component } from './routes/sessions/403.component';
import { Error404Component } from './routes/sessions/404.component';
import { Error500Component } from './routes/sessions/500.component';
import { LoginComponent } from './routes/sessions/login/login.component';
import { RegisterComponent } from './routes/sessions/register/register.component';
// import { UnitOfMeasureComponent } from './routes/unit_of_measure/unit_of_measure.component';
// import { RoleComponent } from './routes/role/role.component';
// import { AppMainShell } from './routes/mainshell';

// import { CreateOrderComponent } from './routes/pos/create-order/create-order.component';
// import { DispensingFormComponent } from '@shared/later/dispensing-form.component';
// import { AlertsDashboardComponent } from './routes/pos/alert-dashboard/alert-dashboard.component';
// import { InventoryUpdateFormComponent } from './routes/pos/inventory/inventory-update-form.component';
// import { UploadComponent } from './routes/pos/uploadcomponent/upload.component';
// import { UserComponent } from './routes/user/user.component';
// import { UserDialogComponent } from './routes/user-dialog/user-dialog.component';
// import { UserFormComponent } from './user-form/user-form.component';
// import { UserListComponent } from './user-list/user-list.component';
// import { ProductsComponent } from './routes/products/products.component';
// import { MenuComponent } from './routes/menu/menu.component';
// import { CheckoutComponent } from './components/checkout.component';
// import { OrderSuccessComponent } from './components/order-success.component';
// import { KitchenDepartmentComponent } from './components/kitchen-department/kitchen-department.component';
// import { DepartmentOrdersComponent } from './components/department-order/department-order.component';
// import { TakeawayMainComponent } from './routes/takeway-main.component';
// import { TakeawayOrdersComponent } from './routes/takeaway-orders.component';
// import { TakeawayDailySalesComponent } from './routes/takeaway-daily-sales.component';
// import { DeliveryRepsComponent } from './routes/delivery-reps.component';
// import { SessionPaymentComponent } from './components/session-payment/session-payment.component';
// import { LocalDailySalesComponent } from './components/localdaily-sales/localdaily-sales.component';
// import { EmployeesComponent } from './components/employees/employees.component';
import { TestUsersComponent } from './routes/testuser/testuser.component';
import { RolesAppComponent } from './routes/roles/pages/role-list/roles-app.component';
import { DepartmentEmployeeManagementComponent } from './routes/department-employee/department-employee-management.component';
import { BankComponentComponent } from './routes/bank-component/bank-component.component';
import { UnitOfMeasureComponent } from './routes/unit_of_measure/unit_of_measure.component';
import { EmployeesComponent } from './routes/employees/employees.component';
import { EmployeeMealComponent } from './routes/employee-meal/employee-meal.component';
import { CustomersComponent } from './routes/customers/customers.component';
import { DashboardComponent } from './routes/dashboard/dashboard.component';
import { MockResourcePageComponent } from './routes/mock-resource-page/mock-resource-page.component';

import { ProductsComponent } from './routes/products/products.component';

import { SuppliersComponent } from './routes/suppliers/suppliers.component';

import { KitchensComponent } from './routes/kitchens/kitchens.component';
import { KitchenDepartmentsComponent } from './routes/kitchen-departments/kitchen-departments.component';
import { PosManagementComponent } from './routes/pos-management/pos-management.component';

// import { DepartmentEmpComponent } from './routes/departmentemp/department-emp/department-emp.component';
import { SessionManagementComponent } from './routes/sessions/session-management.component';

// import { Appshell } from './routes/appshell';

export const routes: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'products', component: ProductsComponent },
      { path: 'inventory', component: MockResourcePageComponent, data: { screenKey: 'inventory' } },
      { path: 'suppliers', component: SuppliersComponent },
      { path: 'orders', component: MockResourcePageComponent, data: { screenKey: 'orders' } },
      { path: 'pos-management', component: PosManagementComponent },
      { path: 'kitchen', component: KitchensComponent },
      {
        path: 'kitchen-departments',
        component: KitchenDepartmentsComponent,
      },
      // { path: 'unitofmeasure', component: UnitOfMeasureComponent },
      // { path:'CreateOrder', component: CreateOrderComponent},
      // { path: 'dispensing', component: DispensingFormComponent },
      // { path: 'inventory', component: InventoryUpdateFormComponent },
      // { path: 'upload', component: UploadComponent },
      // { path: 'product', component: ProductsComponent},
      // { path: 'menu', component: MenuComponent},

      { path: 'testuser', component: TestUsersComponent },
      { path: 'roles', component: RolesAppComponent },
      { path: 'DepartmentEmployee', component: DepartmentEmployeeManagementComponent },
      { path: 'departmentemployeecrud', redirectTo: 'DepartmentEmployee', pathMatch: 'full' },
      { path: 'bank', component: BankComponentComponent },
      { path: 'unitmeasure', component: UnitOfMeasureComponent },
      { path: 'employees', component: EmployeesComponent },
      { path: 'employee-meal', component: EmployeeMealComponent },

      { path: 'customers', component: CustomersComponent },

      { path: 'sessions', component: SessionManagementComponent },

      // { path: 'kitchenDepartment', component: KitchenDepartmentComponent },
      // { path: 'kitchenDepartment/:id', component: DepartmentOrdersComponent },
      // { path: 'users', component: UserListComponent },
      // { path: 'add-user', component: UserFormComponent },
      // { path: 'edit-user/:id', component: UserFormComponent },
      // { path: 'sessionPayment' ,component: SessionPaymentComponent},
      // { path: 'localDailySales', component: LocalDailySalesComponent},

      // { path: 'orders', component: TakeawayOrdersComponent },
      // { path: 'pos', component: MenuComponent },
      // { path: 'takeawaydailysales', component: TakeawayDailySalesComponent },
      // { path: 'delivery-reps', component: DeliveryRepsComponent },

      //  { path: 'menu', component: MenuComponent },

      //  { path: 'menu/:departmentId', component: MenuComponent },

      //  { path: 'checkout', component: CheckoutComponent },

      //  { path: 'order-success', component: OrderSuccessComponent },

      // { path: 'role', component: RoleComponent },

      { path: '403', component: Error403Component },

      { path: '404', component: Error404Component },

      { path: '500', component: Error500Component },

      // {
      // path: 'permissions',
      // loadChildren: () => import('./routes/permissions/permissions.routes').then(m => m.routes),
      // },
    ],
  },
  {
    path: 'auth',
    component: AuthLayoutComponent,
    children: [
      { path: 'login', component: LoginComponent },
      { path: 'register', component: RegisterComponent },
    ],
  },
  { path: '**', redirectTo: 'auth/login' },
];
