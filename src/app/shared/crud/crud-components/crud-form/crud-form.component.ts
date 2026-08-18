import { ChangeDetectionStrategy, Component, effect, inject, input, output } from '@angular/core';

import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { CommonModule } from '@angular/common';

import { CrudField } from '../../models/crud-field';

@Component({
  selector: 'app-crud-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './crud-form.component.html',
  styleUrl: './crud-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CrudFormComponent<T extends object> {
  private fb = inject(FormBuilder);

  // الحقول المطلوبة
  fields = input.required<CrudField<T>[]>();

  // البيانات عند التعديل
  model = input<Partial<T>>({});

  // عنوان العنصر
  entityName = input<string>('');

  // هل نحن في وضع تعديل
  editMode = input<boolean>(false);

  // الأحداث
  save = output<T>();

  cancel = output<void>();

  form!: FormGroup;

  constructor() {
    effect(() => {
      this.createForm();
    });
  }

  private createForm() {
    const controls: any = {};
    this.fields().forEach(field => {
      controls[field.key] = [this.model()[field.key], field.required ? Validators.required : []];
    });

    this.form = this.fb.group(controls);
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();

      return;
    }

    this.save.emit(this.form.value as T);
  }

  reset() {
    this.form.reset();

    this.cancel.emit();
  }
}
