import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { CommonModule } from '@angular/common';

import { CrudField } from '../../models/crud-field';

@Component({
  selector: 'app-dynamic-field',

  standalone: true,

  imports: [CommonModule, ReactiveFormsModule],

  templateUrl: './dynamic-field.component.html',

  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DynamicFieldComponent {
  field = input.required<CrudField>();

  form = input.required<FormGroup>();
}
