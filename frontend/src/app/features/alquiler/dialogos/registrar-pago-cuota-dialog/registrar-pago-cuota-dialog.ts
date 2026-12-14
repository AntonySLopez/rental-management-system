import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MetodoPago } from '../../../contratos/modelos/contratos.models';
import { CuotaItem, NuevoPagoAlquilerDto } from '../../modelos/alquiler.models';
import { AlquilerService } from '../../servicios/alquiler.service';

export interface RegistrarPagoCuotaDialogData {
  contratoId: string;
  cuota: CuotaItem;
}

/**
 * Diálogo D8 — Registrar Pago de Cuota (Smart Component).
 * Precarga el monto exacto de la cuota e implementa D8A (registrarPago) y D8B (cancelar).
 */
@Component({
  selector: 'app-registrar-pago-cuota-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './registrar-pago-cuota-dialog.html',
  styleUrl: './registrar-pago-cuota-dialog.css',
})
export class RegistrarPagoCuotaDialog {
  private readonly fb = inject(FormBuilder);
  private readonly alquilerService = inject(AlquilerService);
  private readonly dialogRef = inject(MatDialogRef<RegistrarPagoCuotaDialog, boolean>);
  readonly data = inject<RegistrarPagoCuotaDialogData>(MAT_DIALOG_DATA);

  readonly enviando = signal<boolean>(false);
  readonly mensajeError = signal<string | null>(null);

  readonly metodosPago: readonly { value: MetodoPago; label: string }[] = [
    { value: 'efectivo', label: 'Efectivo' },
    { value: 'transferencia', label: 'Transferencia' },
    { value: 'deposito_bancario', label: 'Depósito bancario' },
  ];

  readonly form = this.fb.nonNullable.group({
    monto: [
      { value: String(this.data.cuota.monto), disabled: true },
      [Validators.required, Validators.min(0.01), Validators.max(10000)],
    ],
    metodo_pago: ['efectivo' as MetodoPago, [Validators.required]],
    referencia: ['', [Validators.maxLength(100)]],
    observaciones: ['', [Validators.maxLength(255)]],
  });

  /**
   * D8A.registrarPago(contrato_id, cuota_id): Envía EP#20.
   */
  registrarPago(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const dto: NuevoPagoAlquilerDto = {
      monto: Number(this.data.cuota.monto),
      metodo_pago: raw.metodo_pago,
      ...(raw.referencia.trim() ? { referencia: raw.referencia.trim() } : {}),
      ...(raw.observaciones.trim() ? { observaciones: raw.observaciones.trim() } : {}),
    };

    this.enviando.set(true);
    this.mensajeError.set(null);

    this.alquilerService
      .registrarPago(this.data.contratoId, this.data.cuota.id, dto)
      .subscribe({
        next: () => {
          this.enviando.set(false);
          this.dialogRef.close(true);
        },
        error: (err) => {
          this.enviando.set(false);
          this.mensajeError.set(
            err?.error?.message ?? 'No se pudo registrar el pago de la cuota.'
          );
        },
      });
  }

  /**
   * D8B.cancelar(): Cierra el diálogo sin cambios.
   */
  cancelar(): void {
    this.dialogRef.close(false);
  }
}
