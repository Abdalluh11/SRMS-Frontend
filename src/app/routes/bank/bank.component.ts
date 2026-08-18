// import { Component, OnInit, signal, computed, inject, DestroyRef } from '@angular/core';
// import { BankFormDto } from '../models/models';
// import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
// import { catchError, finalize } from 'rxjs/operators';
// import { of } from 'rxjs';
// import { requestsStrings, RequestStrings } from 'app/routes/crud-page-requirement/icrud.service';
// import { CrudService } from 'app/routes/crud-page-requirement/crud-service';
// // import { SidebarDesignerComponent } from 'app/routes/sidebar-designer/sidebar-designer.component';
// import { GenericCrudComponent } from 'app/routes/generic-crud/generic-crud.component';
// import { CrudPageConfig } from '@shared/crud/models/crud-page-config';
// import { CrudPageComponent } from '@shared/crud/crud-components/crud-page/crud-page.component';
// import { BankService } from 'app/service/bank.service';

// @Component({
//   selector: 'app-bank',
//   standalone: true,
//   imports: [CrudPageComponent],
//   template: `<app-crud-page [config]="config"> </app-crud-page>`,
//   // styleUrls: ['./department-employee.component.scss'],
// })
// export class BankComponent implements OnInit {
//   paymentMethods: any;
//   private bankService: BankService = inject(BankService);
//   ngOnInit(): void {
//     throw new Error('Method not implemented.');
//   }
//   public config: CrudPageConfig<BankFormDto> = {
//     title: 'البنوك',

//     icon: 'bi-bank',

//     entityName: 'بنك',

//     api: this.bankService,

//     columns: [
//       {
//         key: 'bankId',
//         title: 'الرقم',
//       },

//       {
//         key: 'name',
//         title: 'الاسم',
//       },

//       {
//         key: 'balance',
//         title: 'الرصيد',
//       },
//     ],

//     fields: [
//       {
//         key: 'name',
//         label: 'اسم البنك',
//         type: 'text',
//         required: true,
//       },

//       {
//         key: 'secretKey',
//         label: 'Secret Key',
//         type: 'text',
//       },

//       {
//         key: 'balance',
//         label: 'الرصيد',
//         type: 'number',
//       },

//       {
//         key: 'paymentMethodId',
//         label: 'طريقة الدفع',
//         type: 'string',
//       },

//       {
//         key: 'image',
//         label: 'الشعار',
//         type: 'file',
//       },
//     ],
//   };
// }
