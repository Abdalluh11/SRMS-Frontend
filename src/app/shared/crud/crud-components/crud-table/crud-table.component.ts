import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { CommonModule } from '@angular/common';

import { CrudColumn } from '../../models/crud-column';
import { CrudField } from '@shared/crud/models';

@Component({
  selector: 'app-crud-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './crud-table.component.html',
  styleUrl: './crud-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CrudTableComponent<T extends object> {
  // البيانات
  items = input<T[]>([]);
  // تعريف الأعمدة
  fields = input.required<CrudField<T>[]>();
  // حالة التحميل
  loading = input<boolean>(false);

  // الأحداث
  edit = output<T>();

  delete = output<T>();
}
