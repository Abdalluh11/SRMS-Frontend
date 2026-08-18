import { JsonPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'edit-unit',
  templateUrl: './delete.component.html',
  styleUrl: './delete.component.scss',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, JsonPipe],
})

export class UnitDeleteComponent {
  readonly dialogRef = inject(MatDialogRef);
  readonly data = inject(MAT_DIALOG_DATA);
}
