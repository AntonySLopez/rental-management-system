import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { CargandoSpinnerComponent } from '../../../../shared/componentes/cargando-spinner/cargando-spinner.component';
import { FechaPipe } from '../../../../shared/pipes/fecha.pipe';
import { MonedaPipe } from '../../../../shared/pipes/moneda.pipe';
import { PagoAlquilerResponse } from '../../modelos/alquiler.models';
import { AlquilerService } from '../../servicios/alquiler.service';

export interface DetallePagoCuotaDialogData {
  contratoId: string;
  cuotaId: string;
}

type EstadoDialog = 'cargando' | 'con-datos' | 'error';

/**
 * Diálogo D7 — Detalle de Pago de Cuota (Smart Component).
 * Implementa D7A (cargarPago) y D7B (cerrar).
 */
@Component({
  selector: 'app-detalle-pago-cuota-dialog',
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    CargandoSpinnerComponent,
    MonedaPipe,
    FechaPipe,
  ],
  templateUrl: './detalle-pago-cuota-dialog.html',
  styleUrl: './detalle-pago-cuota-dialog.css',
})
export class DetallePagoCuotaDialog implements OnInit {
  private readonly alquilerService = inject(AlquilerService);
  private readonly dialogRef = inject(MatDialogRef<DetallePagoCuotaDialog>);
  readonly data = inject<DetallePagoCuotaDialogData>(MAT_DIALOG_DATA);

  readonly estado = signal<EstadoDialog>('cargando');
  readonly pago = signal<PagoAlquilerResponse | null>(null);
  readonly mensajeError = signal<string | null>(null);

  ngOnInit(): void {
    this.cargarPago();
  }

  /**
   * D7A.cargarPago(contrato_id, cuota_id): Consume EP#19.
   */
  cargarPago(): void {
    this.estado.set('cargando');
    this.mensajeError.set(null);

    this.alquilerService
      .obtenerPagoCuota(this.data.contratoId, this.data.cuotaId)
      .subscribe({
        next: (res) => {
          this.pago.set(res);
          this.estado.set('con-datos');
        },
        error: () => {
          this.mensajeError.set('No se pudo cargar el comprobante de pago de la cuota.');
          this.estado.set('error');
        },
      });
  }

  /**
   * D7B.cerrar(): Cierra el diálogo.
   */
  cerrar(): void {
    this.dialogRef.close();
  }
}
