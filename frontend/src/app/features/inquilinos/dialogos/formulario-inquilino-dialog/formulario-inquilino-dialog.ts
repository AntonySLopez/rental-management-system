import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import {
  ActualizarInquilinoDto,
  DetalleInquilinoResponse,
  NuevoInquilinoDto,
} from '../../modelos/inquilinos.models';
import { InquilinosService } from '../../servicios/inquilinos.service';

export interface FormularioInquilinoDialogData {
  inquilino?: DetalleInquilinoResponse;
}

export interface FormularioInquilinoDialogResult {
  id: string;
  actualizado?: boolean;
}

function noSoloEspaciosValidator(control: AbstractControl): ValidationErrors | null {
  const valor = control.value as string | null;
  if (typeof valor === 'string' && valor.length > 0 && valor.trim().length === 0) {
    return { soloEspacios: true };
  }
  return null;
}

/**
 * Diálogo D1 — Formulario de Inquilino (Smart Component).
 * Reutilizable para Creación (D1A -> EP#1) y Edición (D1C -> EP#4).
 */
@Component({
  selector: 'app-formulario-inquilino-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './formulario-inquilino-dialog.html',
  styleUrl: './formulario-inquilino-dialog.css',
})
export class FormularioInquilinoDialog {
  private readonly fb = inject(FormBuilder);
  private readonly inquilinosService = inject(InquilinosService);
  private readonly dialogRef = inject(
    MatDialogRef<FormularioInquilinoDialog, FormularioInquilinoDialogResult>
  );
  private readonly data = inject<FormularioInquilinoDialogData | null>(MAT_DIALOG_DATA, {
    optional: true,
  });

  readonly inquilinoEditar = this.data?.inquilino;
  readonly esEdicion = Boolean(this.inquilinoEditar);

  readonly enviando = signal<boolean>(false);
  readonly mensajeError = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    documento: [
      this.inquilinoEditar?.documento ?? '',
      [Validators.required, Validators.pattern(/^\d{8}$/)],
    ],
    nombre: [
      this.inquilinoEditar?.nombre ?? '',
      [Validators.required, Validators.maxLength(200), noSoloEspaciosValidator],
    ],
    telefono: [
      this.inquilinoEditar?.telefono ?? '',
      [Validators.pattern(/^\d{9}$/)],
    ],
    email: [
      this.inquilinoEditar?.email ?? '',
      [Validators.email, Validators.maxLength(100)],
    ],
  });

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.inquilinoEditar) {
      this.actualizarInquilino(this.inquilinoEditar.id);
    } else {
      this.registrarInquilino();
    }
  }

  /**
   * D1A.registrarInquilino(): Valida y envía POST /inquilinos/register (EP#1).
   */
  registrarInquilino(): void {
    const raw = this.form.getRawValue();
    const dto: NuevoInquilinoDto = {
      documento: raw.documento.trim(),
      nombre: raw.nombre.trim(),
      ...(raw.telefono.trim() ? { telefono: raw.telefono.trim() } : {}),
      ...(raw.email.trim() ? { email: raw.email.trim() } : {}),
    };

    this.enviando.set(true);
    this.mensajeError.set(null);

    this.inquilinosService.registrar(dto).subscribe({
      next: (res) => {
        this.enviando.set(false);
        this.dialogRef.close({ id: res.id });
      },
      error: (err) => {
        this.enviando.set(false);
        this.mensajeError.set(
          err?.error?.message ?? 'No se pudo registrar el inquilino. Verifica los datos.'
        );
      },
    });
  }

  /**
   * D1C.actualizarInquilino(id): Valida y envía PATCH /inquilinos/:id (EP#4).
   */
  actualizarInquilino(id: string): void {
    const raw = this.form.getRawValue();
    const dto: ActualizarInquilinoDto = {
      documento: raw.documento.trim(),
      nombre: raw.nombre.trim(),
      ...(raw.telefono.trim() ? { telefono: raw.telefono.trim() } : {}),
      ...(raw.email.trim() ? { email: raw.email.trim() } : {}),
    };

    this.enviando.set(true);
    this.mensajeError.set(null);

    this.inquilinosService.actualizar(id, dto).subscribe({
      next: (res) => {
        this.enviando.set(false);
        this.dialogRef.close({ id: res.id, actualizado: true });
      },
      error: (err) => {
        this.enviando.set(false);
        this.mensajeError.set(
          err?.error?.message ?? 'No se pudo actualizar el inquilino. Verifica los datos.'
        );
      },
    });
  }

  /**
   * D1B.cancelar(): Cierra el diálogo sin emitir resultado.
   */
  cancelar(): void {
    this.dialogRef.close();
  }
}
