import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { CargandoSpinnerComponent } from '../../../../shared/componentes/cargando-spinner/cargando-spinner.component';
import { FechaPipe } from '../../../../shared/pipes/fecha.pipe';
import { MonedaPipe } from '../../../../shared/pipes/moneda.pipe';
import { DetalleConsumoResponse } from '../../modelos/consumo.models';
import { ConsumoService } from '../../servicios/consumo.service';

export interface DetalleConsumoDialogData {
  contratoId: string;
  consumoId: string;
}

type EstadoDialog = 'cargando' | 'con-datos' | 'error';

/**
 * Diálogo D10 — Detalle de Consumo de Luz (Smart Component).
 * Implementa D10A (cargarDetalle) y D10B (cerrar).
 */
@Component({
  selector: 'app-detalle-consumo-dialog',
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    CargandoSpinnerComponent,
    MonedaPipe,
    FechaPipe,
  ],
  templateUrl: './detalle-consumo-dialog.html',
  styleUrl: './detalle-consumo-dialog.css',
})
export class DetalleConsumoDialog implements OnInit {
  private readonly consumoService = inject(ConsumoService);
  private readonly dialogRef = inject(MatDialogRef<DetalleConsumoDialog>);
  readonly data = inject<DetalleConsumoDialogData>(MAT_DIALOG_DATA);

  readonly estado = signal<EstadoDialog>('cargando');
  readonly detalle = signal<DetalleConsumoResponse | null>(null);
  readonly mensajeError = signal<string | null>(null);

  ngOnInit(): void {
    this.cargarDetalle();
  }

  /**
   * D10A.cargarDetalle(contrato_id, consumo_id): Consume EP#23.
   */
  cargarDetalle(): void {
    this.estado.set('cargando');
    this.mensajeError.set(null);

    this.consumoService
      .obtenerDetalle(this.data.contratoId, this.data.consumoId)
      .subscribe({
        next: (res) => {
          this.detalle.set(res);
          this.estado.set('con-datos');
        },
        error: () => {
          this.mensajeError.set('No se pudo cargar el detalle del consumo de luz.');
          this.estado.set('error');
        },
      });
  }

  /**
   * D10B.cerrar(): Cierra el diálogo.
   */
  cerrar(): void {
    this.dialogRef.close();
  }
}
