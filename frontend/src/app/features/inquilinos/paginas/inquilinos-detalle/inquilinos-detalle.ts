import { Component, effect, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { CargandoSpinnerComponent } from '../../../../shared/componentes/cargando-spinner/cargando-spinner.component';
import { FechaPipe } from '../../../../shared/pipes/fecha.pipe';
import {
  FormularioInquilinoDialog,
  FormularioInquilinoDialogData,
  FormularioInquilinoDialogResult,
} from '../../dialogos/formulario-inquilino-dialog/formulario-inquilino-dialog';
import { DetalleInquilinoResponse } from '../../modelos/inquilinos.models';
import { InquilinosService } from '../../servicios/inquilinos.service';

type EstadoVista = 'cargando' | 'con-datos' | 'error';

/**
 * Pantalla P2 — Detalle de Inquilino (Smart Component).
 * Recibe `:id` mediante withComponentInputBinding() e implementa
 * P2A (cargarInquilino) y P2B (abrirModalEdicion).
 */
@Component({
  selector: 'app-inquilinos-detalle',
  imports: [
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    CargandoSpinnerComponent,
    FechaPipe,
  ],
  templateUrl: './inquilinos-detalle.html',
  styleUrl: './inquilinos-detalle.css',
})
export class InquilinosDetalle {
  private readonly inquilinosService = inject(InquilinosService);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);

  readonly id = input.required<string>();

  readonly estado = signal<EstadoVista>('cargando');
  readonly inquilino = signal<DetalleInquilinoResponse | null>(null);
  readonly mensajeError = signal<string | null>(null);

  constructor() {
    effect(() => {
      this.cargarInquilino(this.id());
    });
  }

  /**
   * P2A.cargarInquilino(id): Consume EP#3 (GET /inquilinos/:id).
   */
  cargarInquilino(id: string): void {
    this.estado.set('cargando');
    this.mensajeError.set(null);

    this.inquilinosService.obtenerPorId(id).subscribe({
      next: (res) => {
        this.inquilino.set(res);
        this.estado.set('con-datos');
      },
      error: () => {
        this.inquilino.set(null);
        this.mensajeError.set(
          'No se pudo cargar el detalle del inquilino. Verifica que exista e inténtalo nuevamente.'
        );
        this.estado.set('error');
      },
    });
  }

  /**
   * P2B.abrirModalEdicion(): Abre D1 precargado con los datos del inquilino
   * y refresca la ficha al confirmarse la actualización.
   */
  abrirModalEdicion(): void {
    const actual = this.inquilino();
    if (!actual) {
      return;
    }

    const ref = this.dialog.open<
      FormularioInquilinoDialog,
      FormularioInquilinoDialogData,
      FormularioInquilinoDialogResult | undefined
    >(FormularioInquilinoDialog, {
      width: '480px',
      data: { inquilino: actual },
    });

    ref.afterClosed().subscribe((resultado) => {
      if (resultado?.actualizado) {
        this.cargarInquilino(actual.id);
      }
    });
  }

  volverALista(): void {
    this.router.navigate(['/inquilinos']);
  }
}
