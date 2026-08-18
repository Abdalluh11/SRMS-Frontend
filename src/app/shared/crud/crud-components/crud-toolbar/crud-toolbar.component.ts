import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-crud-toolbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './crud-toolbar.component.html',
  styleUrl: './crud-toolbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CrudToolbarComponent {
  // عنوان الصفحة
  title = input.required<string>();

  // اسم العنصر
  entityNameToolBar = input.required<string>();

  // الأيقونة
  icon = input<string>('bi bi-grid');

  // عدد العناصر
  totalCount = input<number>(0);

  // قيمة البحث الحالية
  search = input<string>('');

  // الأحداث

  searchChanged = output<string>();

  onSearch(event: Event) {
    const value = (event.target as HTMLInputElement).value;

    this.searchChanged.emit(value);
  }
}
