// // // import { ChangeDetectionStrategy, Component, input } from '@angular/core';
// // // import * as XLSX from 'xlsx';

// // // interface UserExcel {
// // //   id: number;
// // //   name: string;
// // //   email: string;
// // //   department: string;
// // //   salary: number;
// // // }

// // // @Component({
// // //   selector: 'btn-excel',
// // //   standalone: true,
// // //   template: `

// // //     <button type="button" (click)="exportToExcel()">تصدير إلى Excel</button>
// // // `,
// // //   changeDetection: ChangeDetectionStrategy.OnPush,
// // // })

// // // export class BtnExcelComponent<T extends object> {
// // //   userExcel = input<T[]>([]);
// // //   // userExcel: UserExcel[] = [
// // //   //   {
// // //   //     id: 1,
// // //   //     name: 'أحمد علي',
// // //   //     email: 'ahmad@example.com',
// // //   //     department: 'المبيعات',
// // //   //     salary: 7000,
// // //   //   },
// // //   //   {
// // //   //     id: 2,
// // //   //     name: 'سارة محمد',
// // //   //     email: 'sara@example.com',
// // //   //     department: 'التسويق',
// // //   //     salary: 8500,
// // //   //   },
// // //   //   {
// // //   //     id: 3,
// // //   //     name: 'خالد حسن',
// // //   //     email: 'khaled@example.com',
// // //   //     department: 'تقنية المعلومات',
// // //   //     salary: 10000,
// // //   //   },
// // //   // ];

// // //   exportToExcel(): void {
// // //     // تحويل البيانات إلى ورقة Excel
// // //     const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.userExcel);
// // //     // إنشاء ملف Excel جديد
// // //     const workbook: XLSX.WorkBook = XLSX.utils.book_new();
// // //     // إضافة الورقة إلى الملف باسم الموظفين
// // //     XLSX.utils.book_append_sheet(workbook, worksheet, 'الموظفون');
// // //     // تنزيل الملف
// // //     XLSX.writeFile(workbook, 'قائمة-الموظفين.xlsx');
// // //   }
// // // }

// // import { Component, input } from '@angular/core';
// // import * as XLSX from 'xlsx';

// // @Component({
// //   selector: 'btn-excel',
// //   standalone: true,
// //   template: ` <button type="button" (click)="exportToExcel()">تصدير إلى Excel</button> `,
// // })
// // export class BtnExcelComponent {
// //   // المصفوفة التي سيعطيها الـ Parent
// //   // data = input<Record<string, any>[]>([]);
// //   data = input<any[]>([]);
// //   // اسم الملف
// //   fileName = input<string>('export.xlsx');

// //   exportToExcel(): void {
// //     const data = this.data();

// //     if (!data || data.length === 0) {
// //       console.warn('لا توجد بيانات للتصدير');
// //       return;
// //     }

// //     // تحويل البيانات إلى Worksheet
// //     const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(data);

// //     // إنشاء Workbook
// //     const workbook: XLSX.WorkBook = XLSX.utils.book_new();

// //     // إضافة Worksheet
// //     XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');

// //     // تحميل الملف
// //     XLSX.writeFile(workbook, this.fileName());
// //   }
// // }

// import { Component, input } from '@angular/core';
// import ExcelJS from 'exceljs';
// import { saveAs } from 'file-saver';

// @Component({
//   selector: 'btn-excel',
//   standalone: true,
//   template: ` <button type="button" (click)="exportToExcel()">تصدير إلى Excel</button> `,
// })
// export class BtnExcelComponent {
//   data = input<Record<string, any>[]>([]);

//   fileName = input<string>('export.xlsx');

//   imageColumn = input<string | null>(null);

//   async exportToExcel(): Promise<void> {
//     const data = this.data();

//     if (!data || data.length === 0) {
//       console.warn('لا توجد بيانات للتصدير');
//       return;
//     }

//     const workbook = new ExcelJS.Workbook();

//     const worksheet = workbook.addWorksheet('Data');

//     // الحصول على أسماء الأعمدة
//     const columns = Object.keys(data[0]);

//     // إنشاء Header
//     worksheet.columns = columns.map(column => ({
//       header: column,
//       key: column,
//       width: 20,
//     }));

//     // إضافة البيانات
//     data.forEach(item => {
//       const row = worksheet.addRow(item);

//       // إذا كان هناك عمود صورة
//       const imageColumnName = this.imageColumn();

//       if (imageColumnName && item[imageColumnName]) {
//         const imageUrl = item[imageColumnName];

//         // حذف رابط الصورة من الخلية
//         const cell = row.getCell(columns.indexOf(imageColumnName) + 1);

//         cell.value = '';

//         this.addImage(workbook, worksheet, imageUrl, row.number, cell.col);
//       }
//     });

//     // تنسيق Header
//     const headerRow = worksheet.getRow(1);

//     headerRow.font = {
//       bold: true,
//       color: {
//         argb: 'FFFFFF',
//       },
//     };

//     headerRow.fill = {
//       type: 'pattern',
//       pattern: 'solid',
//       fgColor: {
//         argb: '1976D2',
//       },
//     };

//     headerRow.alignment = {
//       vertical: 'middle',
//       horizontal: 'center',
//     };

//     // تحميل الملف
//     const buffer = await workbook.xlsx.writeBuffer();

//     const blob = new Blob([buffer], {
//       type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
//     });

//     saveAs(blob, this.fileName());
//   }

//   private async addImage(
//     workbook: ExcelJS.Workbook,
//     worksheet: ExcelJS.Worksheet,
//     imageUrl: string,
//     rowNumber: number,
//     columnNumber: number
//   ): Promise<void> {
//     try {
//       const response = await fetch(imageUrl);

//       if (!response.ok) {
//         console.error('فشل تحميل الصورة:', imageUrl);
//         return;
//       }

//       const blob = await response.blob();

//       const arrayBuffer = await blob.arrayBuffer();

//       const extension = blob.type.includes('png') ? 'png' : 'jpeg';

//       const imageId = workbook.addImage({
//         buffer: arrayBuffer,
//         extension: extension,
//       });

//       worksheet.addImage(imageId, {
//         tl: {
//           col: columnNumber - 1,
//           row: rowNumber - 1,
//         },
//         ext: {
//           width: 100,
//           height: 100,
//         },
//       });

//       // زيادة ارتفاع الصف
//       worksheet.getRow(rowNumber).height = 80;
//     } catch (error) {
//       console.error('خطأ أثناء إضافة الصورة:', error);
//     }
//   }
// }
