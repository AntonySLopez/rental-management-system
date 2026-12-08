import { Component, effect, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { CargandoSpinnerComponent } from '../../../../shared/componentes/cargando-spinner/cargando-spinner.component';
import {
  FormularioLocalDialog,
  FormularioLocalDialogData,
  FormularioLocalDialogResult,
} from '../../dialogos/formulario-local-dialog/formulario-local-dialog';
import { DetalleLocalResponse } from '../../modelos/locales.models';
import { LocalesService } from '../../servicios/locales.service';

type EstadoVista = 'cargando' | 'con-datos' | 'error';

/**
 * Pantalla P4 — Detalle de Local (Smart Component).
 * Recibe `:id` mediante withComponentInputBinding() e implementa
 * P4A (cargarLocal) y P4B (abrirModalEdicion).
 */
@Component({
  selector: 'app-locales-detalle',
  imports: [
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    CargandoSpinnerComponent,
  ],
  templateUrl: './locales-detalle.html',
  styleUrl: './locales-detalle.css',
})
export class LocalesDetalle {
  private readonly localesService = inject(LocalesService);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);

  readonly id = input.required<string>();

  readonly estado = signal<EstadoVista>('cargando');
  readonly local = signal<DetalleLocalResponse | null>(null);
  readonly mensajeError = signal<string | null>(null);

  constructor() {
    effect(() => {
      this.cargarLocal(this.id());
    });
  }

  /**
   * P4A.cargarLocal(id): Consume EP#7 (GET /locales/:id).
   */
  cargarLocal(id: string): void {
    this.estado.set('cargando');
    this.mensajeError.set(null);

    this.localesService.obtenerPorId(id).subscribe({
      next: (res) => {
        this.local.set(res);
        this.estado.set('con-datos');
      },
      error: () => {
        this.local.set(null);
        this.mensajeError.set(
          'No se pudo cargar el detalle del local. Verifica que exista e inténtalo nuevamente.'
        );
        this.estado.set('error');
      },
    });
  }

  /**
   * P4B.abrirModalEdicion(): Abre D2 precargado con los datos del local
   * y refresca la ficha al confirmarse la actualización.
   */
  abrirModalEdicion(): void {
    const actual = this.local();
    if (!actual) {
      return;
    }

    const ref = this.dialog.open<
      FormularioLocalDialog,
      FormularioLocalDialogData,
      FormularioLocalDialogResult | undefined
    >(FormularioLocalDialog, {
      width: '480px',
      data: { local: actual },
    });

    ref.afterClosed().subscribe((resultado) => {
      if (resultado?.actualizado) {
        this.cargarLocal(actual.id);
      }
    });
  }

  volverALista(): void {
    this.router.navigate(['/locales']);
  }
}
