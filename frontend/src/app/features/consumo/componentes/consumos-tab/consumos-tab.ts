import { Component, effect, inject, input, output, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { CargandoSpinnerComponent } from '../../../../shared/componentes/cargando-spinner/cargando-spinner.component';
import { EstadoVacioComponent } from '../../../../shared/componentes/estado-vacio/estado-vacio.component';
import { FechaPipe } from '../../../../shared/pipes/fecha.pipe';
import { MonedaPipe } from '../../../../shared/pipes/moneda.pipe';
import {
  DetalleConsumoDialog,
  DetalleConsumoDialogData,
} from '../../dialogos/detalle-consumo-dialog/detalle-consumo-dialog';
import {
  RegistrarConsumoDialog,
  RegistrarConsumoDialogData,
} from '../../dialogos/registrar-consumo-dialog/registrar-consumo-dialog';
import {
  RegistrarPagoConsumoDialog,
  RegistrarPagoConsumoDialogData,
} from '../../dialogos/registrar-pago-consumo-dialog/registrar-pago-consumo-dialog';
import { ConsumoItem } from '../../modelos/consumo.models';
import { ConsumoService } from '../../servicios/consumo.service';

export type EstadoConsumosTab = 'cargando' | 'con-datos' | 'vacio' | 'error';

/**
 * Pestaña Consumos de Luz dentro del Hub P7 (Smart Component).
 * Gestiona la tabla de consumos (EP#22) y los diálogos de registro (D9),
 * detalle (D10) y pago (D11).
 */
@Component({
  selector: 'app-consumos-tab',
  imports: [
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    CargandoSpinnerComponent,
    EstadoVacioComponent,
    MonedaPipe,
    FechaPipe,
  ],
  templateUrl: './consumos-tab.html',
  styleUrl: './consumos-tab.css',
})
export class ConsumosTab {
  private readonly consumoService = inject(ConsumoService);
  private readonly dialog = inject(MatDialog);

  readonly contratoId = input.required<string>();
  readonly contratoActivo = input<boolean>(false);
  readonly lecturaSugerida = input<number | undefined>(undefined);

  readonly consumoActualizado = output<void>();

  readonly estado = signal<EstadoConsumosTab>('cargando');
  readonly consumos = signal<ConsumoItem[]>([]);
  readonly mensajeError = signal<string | null>(null);

  readonly columnasVisibles: readonly string[] = [
    'fecha_inicio',
    'fecha_fin',
    'consumo_kwh_total',
    'monto',
    'estado',
    'acciones',
  ];

  constructor() {
    effect(() => {
      const id = this.contratoId();
      this.cargarConsumos(id);
    });
  }

  /** P7M.cargarConsumos(contrato_id): Consume EP#22. */
  cargarConsumos(contratoId = this.contratoId()): void {
    this.estado.set('cargando');
    this.mensajeError.set(null);

    this.consumoService.listar(contratoId).subscribe({
      next: (res) => {
        if (res.data.length === 0) {
          this.consumos.set([]);
          this.estado.set('vacio');
          return;
        }

        this.consumos.set(res.data);
        this.estado.set('con-datos');
      },
      error: () => {
        this.mensajeError.set('No se pudieron cargar los consumos de luz.');
        this.estado.set('error');
      },
    });
  }

  /** P7L.abrirModalRegistroConsumo(): Abre D9 (EP#21) y notifica al padre para recalcular deuda. */
  abrirModalRegistroConsumo(): void {
    const ref = this.dialog.open<
      RegistrarConsumoDialog,
      RegistrarConsumoDialogData,
      boolean
    >(RegistrarConsumoDialog, {
      width: '540px',
      data: {
        contratoId: this.contratoId(),
        lecturaSugerida: this.lecturaSugerida(),
      },
    });

    ref.afterClosed().subscribe((registrado) => {
      if (registrado) {
        this.cargarConsumos(this.contratoId());
        this.consumoActualizado.emit();
      }
    });
  }

  /** P7N.verDetalleConsumo(consumo_id): Abre D10 (EP#23). */
  verDetalleConsumo(consumoId: string): void {
    this.dialog.open<DetalleConsumoDialog, DetalleConsumoDialogData>(
      DetalleConsumoDialog,
      {
        width: '520px',
        data: { contratoId: this.contratoId(), consumoId },
      }
    );
  }

  /** P7O.abrirModalPagoConsumo(consumo): Abre D11 (EP#24) y notifica al padre para recalcular deuda. */
  abrirModalPagoConsumo(consumo: ConsumoItem): void {
    const ref = this.dialog.open<
      RegistrarPagoConsumoDialog,
      RegistrarPagoConsumoDialogData,
      boolean
    >(RegistrarPagoConsumoDialog, {
      width: '480px',
      data: { contratoId: this.contratoId(), consumo },
    });

    ref.afterClosed().subscribe((pagado) => {
      if (pagado) {
        this.cargarConsumos(this.contratoId());
        this.consumoActualizado.emit();
      }
    });
  }

  esPagable(consumo: ConsumoItem): boolean {
    return this.contratoActivo() && consumo.estado === 'pendiente';
  }
}
