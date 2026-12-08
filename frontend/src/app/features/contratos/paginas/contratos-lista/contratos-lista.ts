import { Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { CargandoSpinnerComponent } from '../../../../shared/componentes/cargando-spinner/cargando-spinner.component';
import { EstadoVacioComponent } from '../../../../shared/componentes/estado-vacio/estado-vacio.component';
import { TablaPaginadaComponent } from '../../../../shared/componentes/tabla-paginada/tabla-paginada.component';
import { FechaPipe } from '../../../../shared/pipes/fecha.pipe';
import { MonedaPipe } from '../../../../shared/pipes/moneda.pipe';
import { ContratoItem } from '../../modelos/contratos.models';
import { ContratosService } from '../../servicios/contratos.service';

type EstadoVista = 'cargando' | 'con-datos' | 'vacio' | 'error';

/**
 * Pantalla P5 — Lista de Contratos (Smart Component).
 * Implementa los métodos F8: P5A (irACrearContrato), P5B (cargarContratos),
 * P5C (cambiarPagina) y P5D (verDetalleContrato).
 */
@Component({
  selector: 'app-contratos-lista',
  imports: [
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    CargandoSpinnerComponent,
    EstadoVacioComponent,
    TablaPaginadaComponent,
    MonedaPipe,
    FechaPipe,
  ],
  templateUrl: './contratos-lista.html',
  styleUrl: './contratos-lista.css',
})
export class ContratosLista implements OnInit {
  private readonly contratosService = inject(ContratosService);
  private readonly router = inject(Router);

  readonly estado = signal<EstadoVista>('cargando');
  readonly contratos = signal<ContratoItem[]>([]);
  readonly total = signal<number>(0);
  readonly pagina = signal<number>(1);
  readonly limite = signal<number>(10);
  readonly mensajeError = signal<string | null>(null);

  readonly columnasVisibles: readonly string[] = [
    'inquilino',
    'local',
    'precio_mensual',
    'fecha_inicio',
    'duracion_meses',
    'estado',
    'acciones',
  ];

  ngOnInit(): void {
    this.cargarContratos();
  }

  /**
   * P5B.cargarContratos(page, limit): Consume EP#10 (GET /contrato)
   * y actualiza el estado reactivo de la vista.
   */
  cargarContratos(page = this.pagina(), limit = this.limite()): void {
    this.estado.set('cargando');
    this.mensajeError.set(null);

    this.contratosService.listar(page, limit).subscribe({
      next: (res) => {
        this.total.set(res.total);
        this.pagina.set(res.page);
        this.limite.set(res.limit);

        if (res.total === 0) {
          this.contratos.set([]);
          this.estado.set('vacio');
          return;
        }

        this.contratos.set(res.data);
        this.estado.set('con-datos');
      },
      error: () => {
        this.mensajeError.set(
          'No se pudo cargar la lista de contratos. Inténtalo nuevamente.'
        );
        this.estado.set('error');
      },
    });
  }

  /**
   * P5C.cambiarPagina(evento): Re-invoca P5B con la nueva página o límite.
   */
  cambiarPagina(evento: { page: number; limit: number }): void {
    this.cargarContratos(evento.page, evento.limit);
  }

  /**
   * P5A.irACrearContrato(): Navega a /contratos/crear (P6).
   */
  irACrearContrato(): void {
    this.router.navigate(['/contratos/crear']);
  }

  /**
   * P5D.verDetalleContrato(id): Navega al Hub Central del contrato (P7).
   */
  verDetalleContrato(id: string): void {
    this.router.navigate(['/contratos', id]);
  }
}
