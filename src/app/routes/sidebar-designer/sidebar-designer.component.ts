import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { MatLabel } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
// الاستعانة بالـ Interfaces الخاصة بك
export interface ApiResponse<T> {
  statusCode: number;
  succeeded: boolean;
  message: string;
  data: T;
}

export interface Role {
  id: number;
  name: string;
}

@Component({
  selector: 'app-sidebar-designer',
  standalone: true,
  templateUrl: './sidebar-designer.component.html',
  styleUrls: ['./sidebar-designer.component.scss'],
  imports: [MatLabel, MatSelectModule, MatIconModule, CommonModule, DragDropModule],
})
export class SidebarDesignerComponent implements OnInit {
  roles: Role[] = [];
  selectedRoleId: number | null = null;

  availablePages: any[] = []; // الصفحات الخام من جدول Page
  roleGroups: any[] = []; // المجموعات والصفحات المرتبطة بها (تصميم السايدبار)

  // لربط قوائم السحب والإفلات ببعضها
  connectedTo: string[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadRoles();
    this.loadAvailablePages();
  }

  // 1. جلب الأدوار من الرابط الخاص بك
  loadRoles() {
    this.http.get<ApiResponse<Role[]>>('Roles/Role-List').subscribe(res => {
      if (res.succeeded) {
        this.roles = res.data;
      }
    });
  }

  // 2. جلب كافة الصفحات المعرفة في النظام (Master Pages)
  loadAvailablePages() {
    this.http.get<ApiResponse<any[]>>('api/sidebar-designer/available-pages').subscribe(res => {
      if (res.succeeded) this.availablePages = res.data;
    });
  }

  // 3. عند تغيير الدور، نجلب السايدبار المصمم لهذا الدور
  onRoleChange() {
    if (!this.selectedRoleId) return;

    this.http
      .get<ApiResponse<any[]>>(`api/sidebar-designer/design/${this.selectedRoleId}`)
      .subscribe(res => {
        if (res.succeeded) {
          this.roleGroups = res.data;
          // تحديث قائمة الـ IDs المسموح بالسحب إليها
          this.connectedTo = this.roleGroups.map(g => 'group-' + g.id);
        }
      });
  }

  // 4. معالجة عملية الإفلات (Drop)
  onDrop(event: CdkDragDrop<any[]>, groupId: number) {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      const page = event.previousContainer.data[event.previousIndex];

      const payload = {
        roleId: this.selectedRoleId,
        groupId: groupId,
        pageId: page.id,
        titleEn: page.nameComponent || page.path, // اسم افتراضي
        icon: 'link',
        orderIndex: event.currentIndex,
        inSidebar: true,
        readPermission: true,
      };

      this.http
        .post<ApiResponse<any>>('api/sidebar-designer/assign-page', payload)
        .subscribe(res => {
          if (res.succeeded) {
            this.onRoleChange(); // إعادة تحميل التصميم
          }
        });
    }
  }

  // 5. إنشاء مجموعة جديدة (UL)
  createNewGroup() {
    const groupName = prompt('Enter Group Name (e.g. Settings):');
    if (!groupName || !this.selectedRoleId) return;

    const newGroup = {
      titleEn: groupName,
      roleId: this.selectedRoleId,
      icon: 'folder',
      orderIndex: this.roleGroups.length,
      inSidebar: true,
    };

    this.http.post<ApiResponse<any>>('api/sidebar-designer/groups', newGroup).subscribe(res => {
      if (res.succeeded) this.onRoleChange();
    });
  }
}
