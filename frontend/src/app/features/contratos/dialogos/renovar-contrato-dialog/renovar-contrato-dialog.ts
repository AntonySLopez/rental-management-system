import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { DetalleContratoResponse, RenovarContratoDto } from '../../modelos/contratos.models';
import { ContratosService } from '../../servicios/contratos.service';

export interface RenovarContratoDialogData {
  contrato: DetalleContratoResponse;
}

export interface RenovarContratoDialogResult {
  id: string;
}

/**
 * Diálogo D4 — Renovar Contrato (Smart Component).
 * Implementa D4A (renovarContrato) y D4B (cancelar).
 */
@Component({
  selector: 'app-renovar-contrato-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './renovar-contrato-dialog.html',
  styleUrl: './renovar-contrato-dialog.css',
})
export class RenovarContratoDialog {
  private readonly fb = inject(FormBuilder);
  private readonly contratosService = inject(ContratosService);
  private readonly dialogRef = inject(
    MatDialogRef<RenovarContratoDialog, RenovarContratoDialogResult>
  );
  readonly data = inject<RenovarContratoDialogData>(MAT_DIALOG_DATA);

  readonly enviando = signal<boolean>(false);
  readonly mensajeError = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    fecha_inicio: ['', [Validators.required, Validators.pattern(/^\d{4}-\d{2}-\d{2}$/)]],
    precio_mensual: [
      String(this.data.contrato.precio_mensual),
      [Validators.min(0.01), Validators.pattern(/^\d+(\.\d{1,2})?$/)],
    ],
    observaciones: ['', [Validators.maxLength(255)]],
  });

  /**
   * D4A.renovarContrato(id): Valida y envía POST /contrato/:id/renovar (EP#14).
   */
  renovarContrato(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const dto: RenovarContratoDto = {
      fecha_inicio: raw.fecha_inicio,
      ...(raw.precio_mensual.trim() ? { precio_mensual: Number(raw.precio_mensual) } : {}),
      ...(raw.observaciones.trim() ? { observaciones: raw.observaciones.trim() } : {}),
    };

    this.enviando.set(true);
    this.mensajeError.set(null);

    this.contratosService.renovar(this.data.contrato.id, dto).subscribe({
      next: (res) => {
        this.enviando.set(false);
        this.dialogRef.close({ id: res.id });
      },
      error: (err) => {
        this.enviando.set(false);
        this.mensajeError.set(
          err?.error?.message ?? 'No se pudo renovar el contrato. Verifica que no tenga deuda pendiente.'
        );
      },
    });
  }

  /**
   * D4B.cancelar(): Cierra el diálogo sin resultado.
   */
  cancelar(): void {
    this.dialogRef.close();
  }
}
