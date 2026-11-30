import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface ConfirmDialogData {
  titulo: string;
  mensaje: string;
  textoConfirmar?: string;
  textoCancelar?: string;
  color?: 'primary' | 'warn' | 'accent';
  icono?: string;
}

/**
 * Dumb Dialog: Diálogo de confirmación genérico reutilizable (usado para D5 y alertas críticas)
 */
@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <h2 mat-dialog-title class="flex items-center gap-2">
      @if (data.icono) {
        <mat-icon [color]="data.color || 'primary'">{{ data.icono }}</mat-icon>
      }
      <span>{{ data.titulo }}</span>
    </h2>
    <mat-dialog-content>
      <p class="text-sm text-gray-600">{{ data.mensaje }}</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end" class="gap-2">
      <button mat-button (click)="cancelar()">
        {{ data.textoCancelar || 'Cancelar' }}
      </button>
      <button mat-flat-button [color]="data.color || 'primary'" (click)="confirmar()">
        {{ data.textoConfirmar || 'Confirmar' }}
      </button>
    </mat-dialog-actions>
  `
})
export class ConfirmDialogComponent {
  readonly data: ConfirmDialogData = inject(MAT_DIALOG_DATA);
  private dialogRef = inject(MatDialogRef<ConfirmDialogComponent>);

  confirmar(): void {
    this.dialogRef.close(true);
  }

  cancelar(): void {
    this.dialogRef.close(false);
  }
}
