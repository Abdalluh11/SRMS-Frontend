// import { Component } from '@angular/core';
// // import { HttpClient } from '@angular/common/http';
// import { MenuItem, MenuSaveRequest } from '../models-side';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';
// @Component({
//   selector: 'app-menu-builder',
//   standalone: true,
//   imports: [CommonModule, FormsModule],
//   templateUrl: './menubuild.component.html',
//   styleUrl: './menubuild.component.scss',
// })
// export class MenuBuilderComponent {
//   selectedRole: string = '';
//   roles: string[] = ['Admin', 'Teacher', 'Student', 'Manager']; // يمكن جلبها من API

//   // القائمة التي نقوم بتصميمها الآن
//   menuItems: MenuItem[] = [];

//   constructor() {}

//   // 1. إضافة ملف (مجموعة رئيسية)
//   addGroup() {
//     this.menuItems.push({
//       name: 'مجموعة جديدة',
//       type: 'sub',
//       icon: 'folder',
//       children: [],
//     });
//   }

//   // 2. إضافة صفحة (رابط) داخل مجموعة معينة
//   addPageToGroup(group: MenuItem) {
//     if (!group.children) {
//       group.children = [];
//     }
//     group.children.push({
//       name: 'صفحة جديدة',
//       route: 'new-route',
//       type: 'link',
//       icon: 'description',
//     });
//   }

//   // 3. إضافة صفحة (رابط) رئيسية (خارج المجموعات)
//   addMainPage() {
//     this.menuItems.push({
//       name: 'صفحة رئيسية جديدة',
//       route: 'main-route',
//       type: 'link',
//       icon: 'link',
//     });
//   }

//   // 4. حذف عنصر (سواء كان ملف أو صفحة)
//   removeItem(array: MenuItem[], index: number) {
//     array.splice(index, 1);
//   }

//   // 5. حفظ التصميم في قاعدة البيانات
//   saveMenu() {
//     if (!this.selectedRole) {
//       alert('الرجاء اختيار الدور (Role) أولاً');
//       return;
//     }

//     const requestData: MenuSaveRequest = {
//       roleName: this.selectedRole,
//       menu: this.menuItems,
//     };

//     // إرسال البيانات إلى Asp.Net Core API
//     // this.http.post('https://localhost:your_port/api/menu/save', requestData).subscribe({
//     //   next: res => alert('تم حفظ القائمة بنجاح!'),
//     //   error: err => alert('حدث خطأ أثناء الحفظ'),
//     // });
//   }
// }
import { Component, OnInit } from '@angular/core';
import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DragDropModule } from '@angular/cdk/drag-drop'; // <-- أضف هذا السطر
@Component({
  selector: 'app-menu-builder',
  standalone: true,
  imports: [CommonModule, FormsModule, DragDropModule],
  templateUrl: './menubuild.component.html',
  styleUrl: './menubuild.component.scss',
})
export class MenuBuildComponent implements OnInit {
  selectedRole: string = 'Admin';
  roles: string[] = ['Admin', 'Teacher', 'Student'];

  // هذه هي القائمة التي سيتم تعديلها بالسحب والإفلات
  menuItems: any[] = [
    {
      name: 'مجموعة الإدارة',
      type: 'dropdown',
      icon: 'folder',
      children: [{ name: 'المستخدمين', route: 'users', type: 'link', icon: 'person' }],
    },
    {
      name: 'teachers',
      route: 'teachers',
      type: 'link',
      icon: 'groups',
    },
  ];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {}

  // إضافة ملف (مجموعة جديدة)
  addGroup() {
    this.menuItems.push({
      name: 'ملف جديد',
      type: 'dropdown',
      icon: 'folder',
      children: [],
    });
  }

  // إضافة صفحة داخل ملف معين
  addPageToGroup(group: any) {
    if (!group.children) {
      group.children = [];
    }
    group.children.push({
      name: 'صفحة جديدة',
      route: 'new-route',
      type: 'link',
      icon: 'description',
    });
  }

  // حذف عنصر
  removeItem(item: any, list: any[]) {
    const index = list.indexOf(item);
    if (index > -1) {
      list.splice(index, 1);
    }
  }

  // دالة السحب والإفلات الرئيسية
  drop(event: CdkDragDrop<any[]>) {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    }
  }

  // حفظ التصميم وإرساله للـ Backend
  saveSidebar() {
    const payload = {
      role: this.selectedRole,
      menu: this.menuItems,
    };

    this.http.post('https://localhost:5001/admin/menu/save', payload).subscribe({
      next: res => alert('تم الحفظ بنجاح!'),
      error: err => console.error('خطأ في الحفظ', err),
    });
  }
}
