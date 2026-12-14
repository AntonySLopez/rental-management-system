import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MetodoPago } from '../../../contratos/modelos/contratos.models';
import {
  NuevoMovimientoGarantiaDto,
  TipoAccionGarantia,
} from '../../modelos/garantia.models';
import { GarantiaService } from '../../servicios/garantia.service';

export interface MovimientoGarantiaDialogData {
  contratoId: string;
  saldoActual: number;
}

/**
 * Diálogo D6 — Registrar Movimiento de Garantía (Smart Component).
 * Implementa D6A (registrarMovimiento) y D6B (cancelar).
 */
@Component({
  selector: 'app-movimiento-garantia-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './movimiento-garantia-dialog.html',
  styleUrl: './movimiento-garantia-dialog.css',
})
export class MovimientoGarantiaDialog {
  private readonly fb = inject(FormBuilder);
  private readonly garantiaService = inject(GarantiaService);
  private readonly dialogRef = inject(MatDialogRef<MovimientoGarantiaDialog, boolean>);
  readonly data = inject<MovimientoGarantiaDialogData>(MAT_DIALOG_DATA);

  readonly enviando = signal<boolean>(false);
  readonly mensajeError = signal<string | null>(null);

  readonly tiposAccion: readonly { value: TipoAccionGarantia; label: string }[] = [
    { value: 'deposito', label: 'Depósito' },
    { value: 'devuelta', label: 'Devolución' },
    { value: 'consumida', label: 'Consumo de garantía' },
  ];

  readonly metodosPago: readonly { value: MetodoPago; label: string }[] = [
    { value: 'efectivo', label: 'Efectivo' },
    { value: 'transferencia', label: 'Transferencia' },
    { value: 'deposito_bancario', label: 'Depósito bancario' },
  ];

  readonly form = this.fb.nonNullable.group({
    tipo_accion: ['deposito' as TipoAccionGarantia, [Validators.required]],
    monto: [
      '',
      [
        Validators.required,
        Validators.min(0.01),
        Validators.max(10000),
        Validators.pattern(/^\d+(\.\d{1,2})?$/),
      ],
    ],
    metodo_pago: ['efectivo' as MetodoPago, [Validators.required]],
    referencia: ['', [Validators.maxLength(100)]],
    observaciones: ['', [Validators.maxLength(255)]],
  });

  onTipoAccionChange(tipo: TipoAccionGarantia): void {
    if (tipo === 'consumida') {
      this.form.controls.metodo_pago.setValue('deposito_bancario');
    }
  }

  /**
   * D6A.registrarMovimiento(contrato_id): Valida y envía EP#17.
   */
  registrarMovimiento(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const dto: NuevoMovimientoGarantiaDto = {
      tipo_accion: raw.tipo_accion,
      monto: Number(raw.monto),
      metodo_pago:
        raw.tipo_accion === 'consumida' ? 'deposito_bancario' : raw.metodo_pago,
      ...(raw.referencia.trim() ? { referencia: raw.referencia.trim() } : {}),
      ...(raw.observaciones.trim() ? { observaciones: raw.observaciones.trim() } : {}),
    };

    this.enviando.set(true);
    this.mensajeError.set(null);

    this.garantiaService.registrarMovimiento(this.data.contratoId, dto).subscribe({
      next: () => {
        this.enviando.set(false);
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.enviando.set(false);
        this.mensajeError.set(
          err?.error?.message ?? 'No se pudo registrar el movimiento de garantía.'
        );
      },
    });
  }

  /**
   * D6B.cancelar(): Cierra el diálogo sin cambios.
   */
  cancelar(): void {
    this.dialogRef.close(false);
  }
}
