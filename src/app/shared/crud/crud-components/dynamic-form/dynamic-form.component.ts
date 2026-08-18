import { ChangeDetectionStrategy, Component, effect, inject, input, output } from '@angular/core';

import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { CommonModule } from '@angular/common';

import { CrudField } from '../../models/crud-field';

import { CrudFormBuilderService } from '../../services/crud-form-builder.service';

import { DynamicFieldComponent } from '../dynamic-field/dynamic-field.component';

@Component({
  selector: 'app-dynamic-form',

  standalone: true,

  imports: [CommonModule, ReactiveFormsModule, DynamicFieldComponent],

  templateUrl: './dynamic-form.component.html',

  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DynamicFormComponent {
  private builder = inject(CrudFormBuilderService);

  fields = input.required<CrudField[]>();

  model = input<any>({});

  save = output<any>();

  cancel = output<void>();

  form!: FormGroup;

  constructor() {
    effect(() => {
      if (!this.form) {
        this.form = this.builder.build(this.fields());
      }

      this.form.patchValue(this.model());
    });
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();

      return;
    }

    this.save.emit(this.form.value);
  }

  reset() {
    this.form.reset();

    this.cancel.emit();
  }
}
