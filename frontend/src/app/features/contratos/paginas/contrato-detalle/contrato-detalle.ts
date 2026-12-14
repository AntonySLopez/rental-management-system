import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { CargandoSpinnerComponent } from '../../../../shared/componentes/cargando-spinner/cargando-spinner.component';
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
} from '../../../../shared/componentes/confirm-dialog/confirm-dialog.component';
import { CuotasTab } from '../../../alquiler';
import { ConsumosTab } from '../../../consumo';
import { GarantiaTab } from '../../../garantia';
import { ResumenTab } from '../../componentes/resumen-tab/resumen-tab';
import {
  EditarContratoDialog,
  EditarContratoDialogData,
} from '../../dialogos/editar-contrato-dialog/editar-contrato-dialog';
import {
  RenovarContratoDialog,
  RenovarContratoDialogData,
  RenovarContratoDialogResult,
} from '../../dialogos/renovar-contrato-dialog/renovar-contrato-dialog';
import { DetalleContratoResponse } from '../../modelos/contratos.models';
import { ContratosService } from '../../servicios/contratos.service';

type EstadoVista = 'cargando' | 'con-datos' | 'error';

/**
 * Pantalla P7 — Hub Central de Detalle de Contrato (Smart Component).
 * Orquesta el contrato (P7A–P7D) y compone los features Garantía,
 * Alquiler/Cuotas y Consumo de Luz.
 */
@Component({
  selector: 'app-contrato-detalle',
  imports: [
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    CargandoSpinnerComponent,
    ResumenTab,
    GarantiaTab,
    CuotasTab,
    ConsumosTab,
  ],
  templateUrl: './contrato-detalle.html',
  styleUrl: './contrato-detalle.css',
})
export class ContratoDetalle {
  private readonly contratosService = inject(ContratosService);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly id = input.required<string>();

  // Estado principal del contrato (P7A)
  readonly estado = signal<EstadoVista>('cargando');
  readonly contrato = signal<DetalleContratoResponse | null>(null);
  readonly mensajeError = signal<string | null>(null);
  readonly contratoActivo = computed(() => this.contrato()?.estado === 'activo');

  constructor() {
    effect(() => {
      this.cargarContrato(this.id());
    });
  }

  // ============================================================================
  // Contrato Base (P7A–P7D)
  // ============================================================================

  /** P7A.cargarContrato(id): Consume EP#11 (GET /contrato/:id). */
  cargarContrato(id: string): void {
    this.estado.set('cargando');
    this.mensajeError.set(null);

    this.contratosService.obtenerPorId(id).subscribe({
      next: (res) => {
        this.contrato.set(res);
        this.estado.set('con-datos');
      },
      error: () => {
        this.contrato.set(null);
        this.mensajeError.set(
          'No se pudo cargar el detalle del contrato. Verifica que exista e inténtalo nuevamente.'
        );
        this.estado.set('error');
      },
    });
  }

  /** P7B.abrirModalEdicion(): Abre D3 y recarga el contrato si se actualizó. */
  abrirModalEdicion(): void {
    const actual = this.contrato();
    if (!actual) {
      return;
    }

    const ref = this.dialog.open<EditarContratoDialog, EditarContratoDialogData, boolean>(
      EditarContratoDialog,
      { width: '480px', data: { contrato: actual } }
    );

    ref.afterClosed().subscribe((actualizado) => {
      if (actualizado) {
        this.cargarContrato(actual.id);
      }
    });
  }

  /** P7C.solicitarCerrarContrato(): Abre D5 (confirm-dialog) y ejecuta EP#13. */
  solicitarCerrarContrato(): void {
    const actual = this.contrato();
    if (!actual) {
      return;
    }

    const ref = this.dialog.open<ConfirmDialogComponent, ConfirmDialogData, boolean>(
      ConfirmDialogComponent,
      {
        width: '420px',
        data: {
          titulo: 'Cerrar Contrato',
          mensaje: `¿Estás seguro de cerrar el contrato #${actual.id}? Esta acción deshabilitará cobros y renovaciones.`,
          textoConfirmar: 'Cerrar contrato',
          textoCancelar: 'Cancelar',
          color: 'warn',
          icono: 'lock',
        },
      }
    );

    ref.afterClosed().subscribe((confirmado) => {
      if (!confirmado) {
        return;
      }

      this.contratosService.cerrar(actual.id).subscribe({
        next: (res) => {
          this.contrato.update((prev) => (prev ? { ...prev, estado: 'cerrado' } : prev));
          this.snackBar.open(res.message || 'Contrato cerrado correctamente.', 'Cerrar', {
            duration: 3500,
          });
        },
        error: (err) => {
          this.snackBar.open(
            err?.error?.message ?? 'No se pudo cerrar el contrato.',
            'Cerrar',
            { duration: 4000 }
          );
        },
      });
    });
  }

  /** P7D.abrirModalRenovacion(): Abre D4 y navega/recarga el contrato renovado. */
  abrirModalRenovacion(): void {
    const actual = this.contrato();
    if (!actual) {
      return;
    }

    const ref = this.dialog.open<
      RenovarContratoDialog,
      RenovarContratoDialogData,
      RenovarContratoDialogResult | undefined
    >(RenovarContratoDialog, {
      width: '480px',
      data: { contrato: actual },
    });

    ref.afterClosed().subscribe((resultado) => {
      if (!resultado?.id) {
        return;
      }

      if (resultado.id !== actual.id) {
        this.router.navigate(['/contratos', resultado.id]);
      } else {
        this.cargarContrato(actual.id);
      }
    });
  }

  volverALista(): void {
    this.router.navigate(['/contratos']);
  }
}
