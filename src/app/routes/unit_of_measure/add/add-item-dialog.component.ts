import {
  ChangeDetectorRef,
  Component,
  inject,
  Inject,
  InjectionToken,
  input,
  signal,
} from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { UnitElement, UnitOfMeasureDataService } from '../unit_of_measure.service';

import { MtxGridModule } from '@ng-matero/extensions/grid';
import { CommonModule } from '@angular/common';
// import { MtxDialogModule } from '@ng-matero/extensions/dialog';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ReactiveFormsModule } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';

import { MtxDialogData } from '@ng-matero/extensions/dialog';
import { MatInputModule } from '@angular/material/input';
import { CrudService } from 'app/routes/crud-page-requirement/crud-service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-unit-measure-add-dialog',
  templateUrl: './add-item-dialog.component.html',
  styleUrl: './add-item-dialog.component.scss',
  standalone: true,
  imports: [
    MtxGridModule,
    CommonModule,
    // MtxDialogModule,
    MatIconModule,
    MatButtonModule,
    MatDialogModule,
    ReactiveFormsModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
  ],
})
export class UnitMeasureAddDialogComponent {
  private cdr: ChangeDetectorRef = inject(ChangeDetectorRef);
  public ServApi: UnitOfMeasureDataService = inject(UnitOfMeasureDataService);
  public dialogRef = inject(MatDialogRef<UnitMeasureAddDialogComponent>);
  // public data = Inject(MAT_DIALOG_DATA);

  // isEditMode = input<boolean>(false);
  private fb: FormBuilder = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    symbol: ['', [Validators.required]],
  });

  unitService: CrudService<UnitElement>;
  constructor(@Inject(MAT_DIALOG_DATA) public data: any) {
    if (this.data.isEditMode) {
      this.form.controls.name.setValue(this.data.unit.name);
      this.form.controls.symbol.setValue(this.data.unit.symbol);
    }

    this.unitService = new CrudService<UnitElement>();
    this.unitService.requesthttpStrings = {
      getAll: '/UnitMeasure/GetAllUOM',
      getById: '/UnitMeasure/GetUOM',
      getWithPagination: '/UnitMeasure',
      create: '/UnitMeasure/Create',
      delete: '/UnitMeasure/Delete',
      edit: '/UnitMeasure/Edit',
    };
  }

  get name() {
    return this.form.get('name')!;
  }

  get symbol() {
    return this.form.get('symbol')!;
  }

  public submit() {
    if (this.form.invalid) return;
    const fData = new FormData();
    if (this.data.isEditMode) {
      fData.append('id', this.data.unit.id);
    }

    fData.append('name', this.form.controls.name.value);
    fData.append('symbol', this.form.controls.symbol.value);
    this.data.isEditMode
      ? // this.unitService.edit({id:this.data.unit.id!})
        this.unitService
          .edit({
            Id: this.data.unit.id,
            Name: this.form.controls.name.value,
            symbol: this.form.controls.symbol.value,
          })
          .subscribe(() => {
            this.dialogRef.close({
              Id: this.data.unit.id,
              Name: this.form.controls.name.value,
              symbol: this.form.controls.symbol.value,
            });
          })
      : this.unitService.create(this.form.value).subscribe(res => {
          this.dialogRef.close(res.data);
        });

    this.cdr.detectChanges();
  }

  close() {
    this.dialogRef.close();
  }
}
