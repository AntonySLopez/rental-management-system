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
  DetallePagoCuotaDialog,
  DetallePagoCuotaDialogData,
} from '../../dialogos/detalle-pago-cuota-dialog/detalle-pago-cuota-dialog';
import {
  RegistrarPagoCuotaDialog,
  RegistrarPagoCuotaDialogData,
} from '../../dialogos/registrar-pago-cuota-dialog/registrar-pago-cuota-dialog';
import { CuotaItem } from '../../modelos/alquiler.models';
import { AlquilerService } from '../../servicios/alquiler.service';

export type EstadoCuotasTab = 'cargando' | 'con-datos' | 'vacio' | 'error';

/**
 * Pestaña Cuotas de Alquiler dentro del Hub P7 (Smart Component).
 * Gestiona el cronograma de cuotas (EP#18) y los diálogos de detalle (D7) y pago (D8).
 */
@Component({
  selector: 'app-cuotas-tab',
  imports: [
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    CargandoSpinnerComponent,
    EstadoVacioComponent,
    MonedaPipe,
    FechaPipe,
  ],
  templateUrl: './cuotas-tab.html',
  styleUrl: './cuotas-tab.css',
})
export class CuotasTab {
  private readonly alquilerService = inject(AlquilerService);
  private readonly dialog = inject(MatDialog);

  readonly contratoId = input.required<string>();
  readonly contratoActivo = input<boolean>(false);

  readonly pagoRegistrado = output<void>();

  readonly estado = signal<EstadoCuotasTab>('cargando');
  readonly cuotas = signal<CuotaItem[]>([]);
  readonly mensajeError = signal<string | null>(null);

  readonly columnasVisibles: readonly string[] = [
    'fecha_inicio',
    'fecha_vencimiento',
    'monto',
    'estado',
    'acciones',
  ];

  constructor() {
    effect(() => {
      const id = this.contratoId();
      this.cargarCuotas(id);
    });
  }

  /** P7I.cargarCuotas(contrato_id): Consume EP#18. */
  cargarCuotas(contratoId = this.contratoId()): void {
    this.estado.set('cargando');
    this.mensajeError.set(null);

    this.alquilerService.listarCuotas(contratoId).subscribe({
      next: (res) => {
        if (res.data.length === 0) {
          this.cuotas.set([]);
          this.estado.set('vacio');
          return;
        }

        this.cuotas.set(res.data);
        this.estado.set('con-datos');
      },
      error: () => {
        this.mensajeError.set('No se pudieron cargar las cuotas de alquiler.');
        this.estado.set('error');
      },
    });
  }

  /** P7J.verDetallePago(cuota_id): Abre D7 (EP#19). */
  verDetallePago(cuotaId: string): void {
    this.dialog.open<DetallePagoCuotaDialog, DetallePagoCuotaDialogData>(
      DetallePagoCuotaDialog,
      {
        width: '480px',
        data: { contratoId: this.contratoId(), cuotaId },
      }
    );
  }

  /** P7K.abrirModalPagoCuota(cuota): Abre D8 (EP#20) y notifica al padre para recalcular deuda. */
  abrirModalPagoCuota(cuota: CuotaItem): void {
    const ref = this.dialog.open<
      RegistrarPagoCuotaDialog,
      RegistrarPagoCuotaDialogData,
      boolean
    >(RegistrarPagoCuotaDialog, {
      width: '480px',
      data: { contratoId: this.contratoId(), cuota },
    });

    ref.afterClosed().subscribe((pagado) => {
      if (pagado) {
        this.cargarCuotas(this.contratoId());
        this.pagoRegistrado.emit();
      }
    });
  }

  esPagable(cuota: CuotaItem): boolean {
    return (
      this.contratoActivo() &&
      (cuota.estado === 'pendiente' ||
        cuota.estado === 'activo' ||
        cuota.estado === 'atrasado')
    );
  }
}
