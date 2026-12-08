import { Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { FechaPipe } from '../../../../shared/pipes/fecha.pipe';
import { MonedaPipe } from '../../../../shared/pipes/moneda.pipe';
import { DetalleContratoResponse } from '../../modelos/contratos.models';

/**
 * Componente Dumb: Pestaña Resumen del Hub Central P7.
 * Muestra ficha técnica, balance de deuda y emite acciones al padre (P7B, P7C, P7D).
 */
@Component({
  selector: 'app-resumen-tab',
  imports: [MatButtonModule, MatCardModule, MatIconModule, MonedaPipe, FechaPipe],
  templateUrl: './resumen-tab.html',
  styleUrl: './resumen-tab.css',
})
export class ResumenTab {
  readonly contrato = input.required<DetalleContratoResponse>();

  readonly editar = output<void>();
  readonly cerrar = output<void>();
  readonly renovar = output<void>();

  readonly esVigente = computed(() => {
    const estado = this.contrato().estado;
    return estado === 'activo' || estado === 'renovado';
  });

  readonly puedeRenovar = computed(() => {
    return this.contrato().estado === 'activo';
  });
}
