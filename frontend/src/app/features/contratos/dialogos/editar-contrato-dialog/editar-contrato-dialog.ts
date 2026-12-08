import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { LocalItem } from '../../../locales/modelos/locales.models';
import { LocalesService } from '../../../locales/servicios/locales.service';
import { ActualizarContratoDto, DetalleContratoResponse } from '../../modelos/contratos.models';
import { ContratosService } from '../../servicios/contratos.service';

export interface EditarContratoDialogData {
  contrato: DetalleContratoResponse;
}

/**
 * Diálogo D3 — Editar Contrato (Smart Component).
 * Implementa D3A (cargarLocalesLibres), D3B (actualizarContrato) y D3C (cancelar).
 */
@Component({
  selector: 'app-editar-contrato-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './editar-contrato-dialog.html',
  styleUrl: './editar-contrato-dialog.css',
})
export class EditarContratoDialog implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly contratosService = inject(ContratosService);
  private readonly localesService = inject(LocalesService);
  private readonly dialogRef = inject(MatDialogRef<EditarContratoDialog, boolean>);
  readonly data = inject<EditarContratoDialogData>(MAT_DIALOG_DATA);

  readonly locales = signal<LocalItem[]>([]);
  readonly cargandoLocales = signal<boolean>(true);
  readonly enviando = signal<boolean>(false);
  readonly mensajeError = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    local_id: [this.data.contrato.local.id, [Validators.required]],
    observaciones: [this.data.contrato.observaciones ?? '', [Validators.maxLength(255)]],
  });

  ngOnInit(): void {
    this.cargarLocalesLibres();
  }

  /**
   * D3A.cargarLocalesLibres(): Obtiene locales libres (EP#6) incluyendo el local actual.
   */
  cargarLocalesLibres(): void {
    this.cargandoLocales.set(true);
    this.localesService.listar(1, 100).subscribe({
      next: (res) => {
        const libres = res.data.filter(
          (loc) => loc.estado === 'libre' || loc.id === this.data.contrato.local.id
        );
        this.locales.set(libres);
        this.cargandoLocales.set(false);
      },
      error: () => {
        this.cargandoLocales.set(false);
        this.mensajeError.set('No se pudieron cargar los locales disponibles.');
      },
    });
  }

  /**
   * D3B.actualizarContrato(id): Envía PATCH /contrato/:id (EP#12).
   */
  actualizarContrato(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const dto: ActualizarContratoDto = {
      local_id: Number(raw.local_id),
      ...(raw.observaciones.trim() ? { observaciones: raw.observaciones.trim() } : {}),
    };

    this.enviando.set(true);
    this.mensajeError.set(null);

    this.contratosService.actualizar(this.data.contrato.id, dto).subscribe({
      next: () => {
        this.enviando.set(false);
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.enviando.set(false);
        this.mensajeError.set(
          err?.error?.message ?? 'No se pudo actualizar el contrato. Verifica los datos.'
        );
      },
    });
  }

  /**
   * D3C.cancelar(): Cierra el diálogo sin cambios.
   */
  cancelar(): void {
    this.dialogRef.close(false);
  }
}
