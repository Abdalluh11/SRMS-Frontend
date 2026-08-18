import { Injectable } from '@angular/core';

import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

import { CrudField } from '../models/crud-field';

@Injectable({
  providedIn: 'root',
})
export class CrudFormBuilderService {
  constructor(private fb: FormBuilder) {}

  build<T>(fields: CrudField<T>[]): FormGroup {
    const controls: any = {};

    for (const field of fields) {
      const validators: any[] = [];

      if (field.required) {
        validators.push(Validators.required);
      }

      if (field.validators) {
        validators.push(...field.validators);
      }

      controls[field.key as string] = new FormControl(
        {
          value: field.defaultValue ?? null,

          disabled: field.disabled ?? false,
        },

        validators,

        field.asyncValidators
      );
    }

    return this.fb.group(controls);
  }
}
