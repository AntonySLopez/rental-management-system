import { Component, effect, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { CargandoSpinnerComponent } from '../../../../shared/componentes/cargando-spinner/cargando-spinner.component';
import { EstadoVacioComponent } from '../../../../shared/componentes/estado-vacio/estado-vacio.component';
import { TablaPaginadaComponent } from '../../../../shared/componentes/tabla-paginada/tabla-paginada.component';
import { FechaPipe } from '../../../../shared/pipes/fecha.pipe';
import { MonedaPipe } from '../../../../shared/pipes/moneda.pipe';
import {
  MovimientoGarantiaDialog,
  MovimientoGarantiaDialogData,
} from '../../dialogos/movimiento-garantia-dialog/movimiento-garantia-dialog';
import { DetalleGarantiaResponse, MovimientoGarantiaItem } from '../../modelos/garantia.models';
import { GarantiaService } from '../../servicios/garantia.service';

export type EstadoGarantiaTab = 'cargando' | 'con-datos' | 'error';
export type EstadoMovimientosTab = 'cargando' | 'con-datos' | 'vacio' | 'error';

/**
 * Pestaña Garantía dentro del Hub P7 (Smart Component).
 * Gestiona el balance de garantía (EP#15), historial paginado de movimientos (EP#16)
 * y el diálogo de registro de movimientos (D6 / EP#17).
 */
@Component({
  selector: 'app-garantia-tab',
  imports: [
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatTableModule,
    CargandoSpinnerComponent,
    EstadoVacioComponent,
    TablaPaginadaComponent,
    MonedaPipe,
    FechaPipe,
  ],
  templateUrl: './garantia-tab.html',
  styleUrl: './garantia-tab.css',
})
export class GarantiaTab {
  private readonly garantiaService = inject(GarantiaService);
  private readonly dialog = inject(MatDialog);

  readonly contratoId = input.required<string>();

  readonly estadoGarantia = signal<EstadoGarantiaTab>('cargando');
  readonly garantia = signal<DetalleGarantiaResponse | null>(null);
  readonly errorGarantia = signal<string | null>(null);

  readonly estadoMovimientos = signal<EstadoMovimientosTab>('cargando');
  readonly movimientos = signal<MovimientoGarantiaItem[]>([]);
  readonly totalMovimientos = signal<number>(0);
  readonly paginaMovimientos = signal<number>(1);
  readonly limiteMovimientos = signal<number>(10);
  readonly errorMovimientos = signal<string | null>(null);

  readonly columnasVisibles: readonly string[] = [
    'fecha_registro',
    'tipo_accion',
    'monto',
    'metodo_pago',
    'referencia',
    'observaciones',
  ];

  constructor() {
    effect(() => {
      const id = this.contratoId();
      this.cargarGarantia(id);
      this.cargarMovimientos(id, 1, this.limiteMovimientos());
    });
  }

  /** P7E.cargarGarantia(contrato_id): Consume EP#15. */
  cargarGarantia(contratoId = this.contratoId()): void {
    this.estadoGarantia.set('cargando');
    this.errorGarantia.set(null);

    this.garantiaService.obtenerPorContrato(contratoId).subscribe({
      next: (res) => {
        this.garantia.set(res);
        this.estadoGarantia.set('con-datos');
      },
      error: () => {
        this.garantia.set(null);
        this.errorGarantia.set('No se pudo cargar la información de la garantía.');
        this.estadoGarantia.set('error');
      },
    });
  }

  /** P7F.cargarMovimientos(contrato_id, page, limit): Consume EP#16. */
  cargarMovimientos(
    contratoId = this.contratoId(),
    page = this.paginaMovimientos(),
    limit = this.limiteMovimientos()
  ): void {
    this.estadoMovimientos.set('cargando');
    this.errorMovimientos.set(null);

    this.garantiaService.listarMovimientos(contratoId, page, limit).subscribe({
      next: (res) => {
        this.totalMovimientos.set(res.total);
        this.paginaMovimientos.set(res.page);
        this.limiteMovimientos.set(res.limit);

        if (res.total === 0) {
          this.movimientos.set([]);
          this.estadoMovimientos.set('vacio');
          return;
        }

        this.movimientos.set(res.data);
        this.estadoMovimientos.set('con-datos');
      },
      error: () => {
        this.errorMovimientos.set('No se pudieron cargar los movimientos de garantía.');
        this.estadoMovimientos.set('error');
      },
    });
  }

  /** P7G.cambiarPaginaMovimientos(evento) */
  cambiarPaginaMovimientos(evento: { page: number; limit: number }): void {
    this.cargarMovimientos(this.contratoId(), evento.page, evento.limit);
  }

  /** P7H.abrirModalMovimiento(): Abre D6 y refresca balance y movimientos al éxito. */
  abrirModalMovimiento(): void {
    const gar = this.garantia();
    if (!gar) {
      return;
    }

    const ref = this.dialog.open<
      MovimientoGarantiaDialog,
      MovimientoGarantiaDialogData,
      boolean
    >(MovimientoGarantiaDialog, {
      width: '480px',
      data: { contratoId: this.contratoId(), saldoActual: gar.saldo },
    });

    ref.afterClosed().subscribe((registrado) => {
      if (registrado) {
        this.cargarGarantia(this.contratoId());
        this.cargarMovimientos(this.contratoId(), 1, this.limiteMovimientos());
      }
    });
  }
}
