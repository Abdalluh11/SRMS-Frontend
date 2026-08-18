// import { Signal } from '@angular/core';

import { AsyncValidatorFn, FormGroup, ValidatorFn } from '@angular/forms';

// export interface CrudField<T> {
//   key: keyof T;

//   label: string;

//   type: 'text' | 'number' | 'select' | 'textarea' | 'checkbox' | 'date' | 'file';

//   required?: boolean;

//   placeholder?: string;

//   options?: Signal<any[]>;

//   optionLabel?: string;

//   optionValue?: string;

//   width?: number;

//   hidden?: boolean;

//   disabled?: boolean;
// }

// export type CrudFieldType =
//   | 'text'
//   | 'number'
//   | 'select'
//   | 'date'
//   | 'checkbox'
//   | 'file'
//   | 'textarea';

// export interface CrudField<T> {
//   key: Extract<keyof T, string>;

//   label: string;

//   type: CrudFieldType;

//   required?: boolean;

//   placeholder?: string;

//   width?: number;

//   options?: any[];

//   optionLabel?: string;

//   optionValue?: string;
// }
// // export interface CrudField<T> {
// //   key: keyof T;

// //   label: string;

// //   type: CrudFieldType;

// //   required?: boolean;

// //   placeholder?: string;

// //   width?: number;

// //   options?: any[];

// //   optionLabel?: string;

// //   optionValue?: string;
// // }

export interface CrudField<T = any> {
  key: Extract<keyof T, string>;
  label: string;

  type:
    | 'text'
    | 'number'
    | 'textarea'
    | 'date'
    | 'checkbox'
    | 'select'
    | 'email'
    | 'password'
    | 'tel'
    | 'file'
    | 'radio'
    | 'switch';

  defaultValue?: any;

  placeholder?: string;

  hint?: string;

  width?: number;

  disabled?: boolean;

  hidden?: boolean;

  readonly?: boolean;

  required?: boolean;

  validators?: ValidatorFn[];

  asyncValidators?: AsyncValidatorFn[];

  appearance?: 'fill' | 'outline';

  // select

  options?: any[];

  optionLabel?: string;

  optionValue?: string;

  // events

  onChange?: (value: any, form: FormGroup) => void;
}
