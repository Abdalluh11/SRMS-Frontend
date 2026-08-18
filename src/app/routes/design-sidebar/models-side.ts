export interface MenuBadge {
  color: string;
  value: string;
}

export interface MenuItem {
  name: string; // اسم الصفحة أو الملف الذي سيظهر للمستخدم
  route?: string; // مسار الصفحة (الرابط)
  type: 'link' | 'sub'; // 'link' للصفحة العادية، 'sub' للملف/المجموعة
  icon: string; // أيقونة الماتيريال
  badge?: MenuBadge;
  children?: MenuItem[]; // الصفحات الفرعية داخل الملف (إن وجدت)
}

export interface MenuSaveRequest {
  roleName: string;
  menu: MenuItem[];
}
