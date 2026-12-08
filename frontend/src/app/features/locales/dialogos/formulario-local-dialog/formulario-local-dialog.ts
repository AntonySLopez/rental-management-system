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
  ActualizarLocalDto,
  DetalleLocalResponse,
  NuevoLocalDto,
} from '../../modelos/locales.models';
import { LocalesService } from '../../servicios/locales.service';

export interface FormularioLocalDialogData {
  local?: DetalleLocalResponse;
}

export interface FormularioLocalDialogResult {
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
 * Diálogo D2 — Formulario de Local (Smart Component).
 * Reutilizable para Creación (D2A -> EP#5) y Edición (D2C -> EP#8).
 */
@Component({
  selector: 'app-formulario-local-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './formulario-local-dialog.html',
  styleUrl: './formulario-local-dialog.css',
})
export class FormularioLocalDialog {
  private readonly fb = inject(FormBuilder);
  private readonly localesService = inject(LocalesService);
  private readonly dialogRef = inject(
    MatDialogRef<FormularioLocalDialog, FormularioLocalDialogResult>
  );
  private readonly data = inject<FormularioLocalDialogData | null>(MAT_DIALOG_DATA, {
    optional: true,
  });

  readonly localEditar = this.data?.local;
  readonly esEdicion = Boolean(this.localEditar);

  readonly enviando = signal<boolean>(false);
  readonly mensajeError = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    nombre: [
      this.localEditar?.nombre ?? '',
      [Validators.required, Validators.maxLength(100), noSoloEspaciosValidator],
    ],
    area: [
      this.localEditar ? String(this.localEditar.area) : '',
      [
        Validators.required,
        Validators.min(0.01),
        Validators.max(1000),
        Validators.pattern(/^\d+(\.\d{1,2})?$/),
      ],
    ],
    descripcion: [
      this.localEditar?.descripcion ?? '',
      [Validators.maxLength(255)],
    ],
  });

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.localEditar) {
      this.actualizarLocal(this.localEditar.id);
    } else {
      this.registrarLocal();
    }
  }

  /**
   * D2A.registrarLocal(): Valida y envía POST /locales/register (EP#5).
   */
  registrarLocal(): void {
    const raw = this.form.getRawValue();
    const dto: NuevoLocalDto = {
      nombre: raw.nombre.trim(),
      area: Number(raw.area),
      ...(raw.descripcion.trim() ? { descripcion: raw.descripcion.trim() } : {}),
    };

    this.enviando.set(true);
    this.mensajeError.set(null);

    this.localesService.registrar(dto).subscribe({
      next: (res) => {
        this.enviando.set(false);
        this.dialogRef.close({ id: res.id });
      },
      error: (err) => {
        this.enviando.set(false);
        this.mensajeError.set(
          err?.error?.message ?? 'No se pudo registrar el local. Verifica los datos.'
        );
      },
    });
  }

  /**
   * D2C.actualizarLocal(id): Valida y envía PATCH /locales/:id (EP#8).
   */
  actualizarLocal(id: string): void {
    const raw = this.form.getRawValue();
    const dto: ActualizarLocalDto = {
      nombre: raw.nombre.trim(),
      area: Number(raw.area),
      ...(raw.descripcion.trim() ? { descripcion: raw.descripcion.trim() } : {}),
    };

    this.enviando.set(true);
    this.mensajeError.set(null);

    this.localesService.actualizar(id, dto).subscribe({
      next: (res) => {
        this.enviando.set(false);
        this.dialogRef.close({ id: res.id, actualizado: true });
      },
      error: (err) => {
        this.enviando.set(false);
        this.mensajeError.set(
          err?.error?.message ?? 'No se pudo actualizar el local. Verifica los datos.'
        );
      },
    });
  }

  /**
   * D2B.cancelar(): Cierra el diálogo sin emitir resultado.
   */
  cancelar(): void {
    this.dialogRef.close();
  }
}
