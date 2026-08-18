import { FormControl, FormGroup } from '@angular/forms';
import { CrudField } from '../models';

export class CrudFormBuilder {
  build(fields: CrudField[]): FormGroup {
    const group: any = {};

    for (const field of fields) {
      group[field.key] = new FormControl(
        field.defaultValue,
        field.validators,
        field.asyncValidators
      );
    }

    return new FormGroup(group);
  }
}
