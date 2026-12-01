import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';

@Component({
  selector: 'app-colaborador-detail-dialog',
  imports: [
    MatDialogModule,
    MatButtonModule,
    CurrencyPipe
  ],
  templateUrl: './colaborador-detail-dialog.html',
  styleUrl: './colaborador-detail-dialog.css',
})
export class ColaboradorDetailDialog {

  protected readonly data = inject(MAT_DIALOG_DATA);

}
