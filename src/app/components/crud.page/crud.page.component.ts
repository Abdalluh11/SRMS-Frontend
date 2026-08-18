// import { Component, ContentChild, TemplateRef, input, output } from '@angular/core';
// import { CrudColumn } from './crud-column';

// @Component({
//   selector: 'app-crud-page',
//   standalone: true,
//   templateUrl: './crud.page.component.html',
// })
// export class CrudPageComponent<T> {
//   title = input.required<string>();

//   icon = input('bi bi-grid');

//   items = input.required<T[]>();

//   columns = input.required<CrudColumn<T>[]>();

//   loading = input(false);

//   totalCount = input(0);

//   pageNumber = input(1);

//   pageSize = input(10);

//   search = output<string>();

//   previous = output<void>();

//   next = output<void>();

//   save = output<void>();

//   cancel = output<void>();

//   edit = output<T>();

//   delete = output<T>();

//   @ContentChild('form')
//   formTemplate!: TemplateRef<any>;

//   @ContentChild('row')
//   rowTemplate!: TemplateRef<any>;
// }
