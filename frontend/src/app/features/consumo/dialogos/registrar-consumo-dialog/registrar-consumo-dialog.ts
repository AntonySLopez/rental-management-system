import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { NuevoConsumoDto } from '../../modelos/consumo.models';
import { ConsumoService } from '../../servicios/consumo.service';

export interface RegistrarConsumoDialogData {
  contratoId: string;
  lecturaSugerida?: number;
}

/**
 * Diálogo D9 — Registrar Consumo de Luz (Smart Component).
 * Implementa D9A (registrarConsumo) y D9B (cancelar).
 */
@Component({
  selector: 'app-registrar-consumo-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './registrar-consumo-dialog.html',
  styleUrl: './registrar-consumo-dialog.css',
})
export class RegistrarConsumoDialog {
  private readonly fb = inject(FormBuilder);
  private readonly consumoService = inject(ConsumoService);
  private readonly dialogRef = inject(MatDialogRef<RegistrarConsumoDialog, boolean>);
  readonly data = inject<RegistrarConsumoDialogData>(MAT_DIALOG_DATA);

  readonly enviando = signal<boolean>(false);
  readonly mensajeError = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    fecha_inicio: ['', [Validators.required, Validators.pattern(/^\d{4}-\d{2}-\d{2}$/)]],
    fecha_fin: [
      new Date().toISOString().slice(0, 10),
      [Validators.required, Validators.pattern(/^\d{4}-\d{2}-\d{2}$/)],
    ],
    lectura_anterior: [
      this.data.lecturaSugerida !== undefined ? String(this.data.lecturaSugerida) : '0',
      [
        Validators.required,
        Validators.min(0),
        Validators.max(10000),
        Validators.pattern(/^\d+(\.\d{1,2})?$/),
      ],
    ],
    lectura_actual: [
      '',
      [
        Validators.required,
        Validators.min(0),
        Validators.max(10000),
        Validators.pattern(/^\d+(\.\d{1,2})?$/),
      ],
    ],
    precio_kwh: [
      '',
      [
        Validators.required,
        Validators.min(0.0001),
        Validators.max(10),
        Validators.pattern(/^\d+(\.\d{1,4})?$/),
      ],
    ],
    alumbrado_publico: [
      '0',
      [
        Validators.min(0),
        Validators.max(10000),
        Validators.pattern(/^\d+(\.\d{1,2})?$/),
      ],
    ],
  });

  /**
   * D9A.registrarConsumo(contrato_id): Valida y envía EP#21.
   */
  registrarConsumo(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const dto: NuevoConsumoDto = {
      fecha_inicio: raw.fecha_inicio,
      fecha_fin: raw.fecha_fin,
      lectura_anterior: Number(raw.lectura_anterior),
      lectura_actual: Number(raw.lectura_actual),
      precio_kwh: Number(raw.precio_kwh),
      ...(raw.alumbrado_publico
        ? { alumbrado_publico: Number(raw.alumbrado_publico) }
        : {}),
    };

    this.enviando.set(true);
    this.mensajeError.set(null);

    this.consumoService.registrar(this.data.contratoId, dto).subscribe({
      next: () => {
        this.enviando.set(false);
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.enviando.set(false);
        this.mensajeError.set(
          err?.error?.message ?? 'No se pudo registrar el consumo de luz.'
        );
      },
    });
  }

  /**
   * D9B.cancelar(): Cierra el diálogo sin cambios.
   */
  cancelar(): void {
    this.dialogRef.close(false);
  }
}
