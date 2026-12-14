import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MetodoPago } from '../../../contratos/modelos/contratos.models';
import { ConsumoItem, NuevoPagoConsumoDto } from '../../modelos/consumo.models';
import { ConsumoService } from '../../servicios/consumo.service';

export interface RegistrarPagoConsumoDialogData {
  contratoId: string;
  consumo: ConsumoItem;
}

/**
 * Diálogo D11 — Registrar Pago de Consumo de Luz (Smart Component).
 * Precarga el monto exacto del consumo e implementa D11A (registrarPago) y D11B (cancelar).
 */
@Component({
  selector: 'app-registrar-pago-consumo-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './registrar-pago-consumo-dialog.html',
  styleUrl: './registrar-pago-consumo-dialog.css',
})
export class RegistrarPagoConsumoDialog {
  private readonly fb = inject(FormBuilder);
  private readonly consumoService = inject(ConsumoService);
  private readonly dialogRef = inject(MatDialogRef<RegistrarPagoConsumoDialog, boolean>);
  readonly data = inject<RegistrarPagoConsumoDialogData>(MAT_DIALOG_DATA);

  readonly enviando = signal<boolean>(false);
  readonly mensajeError = signal<string | null>(null);

  readonly metodosPago: readonly { value: MetodoPago; label: string }[] = [
    { value: 'efectivo', label: 'Efectivo' },
    { value: 'transferencia', label: 'Transferencia' },
    { value: 'deposito_bancario', label: 'Depósito bancario' },
  ];

  readonly form = this.fb.nonNullable.group({
    monto: [
      { value: String(this.data.consumo.monto), disabled: true },
      [Validators.required, Validators.min(0.01), Validators.max(1000)],
    ],
    metodo_pago: ['efectivo' as MetodoPago, [Validators.required]],
    referencia: ['', [Validators.maxLength(100)]],
    observaciones: ['', [Validators.maxLength(255)]],
  });

  /**
   * D11A.registrarPago(contrato_id, consumo_id): Envía EP#24.
   */
  registrarPago(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const dto: NuevoPagoConsumoDto = {
      monto: Number(this.data.consumo.monto),
      metodo_pago: raw.metodo_pago,
      ...(raw.referencia.trim() ? { referencia: raw.referencia.trim() } : {}),
      ...(raw.observaciones.trim() ? { observaciones: raw.observaciones.trim() } : {}),
    };

    this.enviando.set(true);
    this.mensajeError.set(null);

    this.consumoService
      .pagar(this.data.contratoId, this.data.consumo.id, dto)
      .subscribe({
        next: () => {
          this.enviando.set(false);
          this.dialogRef.close(true);
        },
        error: (err) => {
          this.enviando.set(false);
          this.mensajeError.set(
            err?.error?.message ?? 'No se pudo registrar el pago del consumo.'
          );
        },
      });
  }

  /**
   * D11B.cancelar(): Cierra el diálogo sin cambios.
   */
  cancelar(): void {
    this.dialogRef.close(false);
  }
}
