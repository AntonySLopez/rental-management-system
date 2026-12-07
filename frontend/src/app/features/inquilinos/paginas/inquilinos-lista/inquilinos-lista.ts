import { Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { CargandoSpinnerComponent } from '../../../../shared/componentes/cargando-spinner/cargando-spinner.component';
import { EstadoVacioComponent } from '../../../../shared/componentes/estado-vacio/estado-vacio.component';
import { TablaPaginadaComponent } from '../../../../shared/componentes/tabla-paginada/tabla-paginada.component';
import {
  FormularioInquilinoDialog,
  FormularioInquilinoDialogResult,
} from '../../dialogos/formulario-inquilino-dialog/formulario-inquilino-dialog';
import { InquilinoItem } from '../../modelos/inquilinos.models';
import { InquilinosService } from '../../servicios/inquilinos.service';

type EstadoVista = 'cargando' | 'con-datos' | 'vacio' | 'error';

/**
 * Pantalla P1 — Lista de Inquilinos (Smart Component).
 * Implementa los métodos F8: P1A (abrirModalRegistro), P1B (cargarInquilinos),
 * P1C (cambiarPagina) y P1D (verDetalleInquilino).
 */
@Component({
  selector: 'app-inquilinos-lista',
  imports: [
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    CargandoSpinnerComponent,
    EstadoVacioComponent,
    TablaPaginadaComponent,
  ],
  templateUrl: './inquilinos-lista.html',
  styleUrl: './inquilinos-lista.css',
})
export class InquilinosLista implements OnInit {
  private readonly inquilinosService = inject(InquilinosService);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);

  readonly estado = signal<EstadoVista>('cargando');
  readonly inquilinos = signal<InquilinoItem[]>([]);
  readonly total = signal<number>(0);
  readonly pagina = signal<number>(1);
  readonly limite = signal<number>(10);
  readonly mensajeError = signal<string | null>(null);

  readonly columnasVisibles: readonly string[] = [
    'nombre',
    'documento',
    'telefono',
    'estado',
    'acciones',
  ];

  ngOnInit(): void {
    this.cargarInquilinos();
  }

  /**
   * P1B.cargarInquilinos(page, limit): Consume EP#2 (GET /inquilinos)
   * y actualiza el estado reactivo de la vista.
   */
  cargarInquilinos(page = this.pagina(), limit = this.limite()): void {
    this.estado.set('cargando');
    this.mensajeError.set(null);

    this.inquilinosService.listar(page, limit).subscribe({
      next: (res) => {
        this.total.set(res.total);
        this.pagina.set(res.page);
        this.limite.set(res.limit);

        if (res.total === 0) {
          this.inquilinos.set([]);
          this.estado.set('vacio');
          return;
        }

        this.inquilinos.set(res.data);
        this.estado.set('con-datos');
      },
      error: () => {
        this.mensajeError.set(
          'No se pudo cargar la lista de inquilinos. Inténtalo nuevamente.'
        );
        this.estado.set('error');
      },
    });
  }

  /**
   * P1C.cambiarPagina(evento): Re-invoca P1B con la nueva página o límite.
   */
  cambiarPagina(evento: { page: number; limit: number }): void {
    this.cargarInquilinos(evento.page, evento.limit);
  }

  /**
   * P1A.abrirModalRegistro(): Abre el modal D1 para registrar un inquilino.
   * Al recibir { id }, navega a /inquilinos/:id (P2).
   */
  abrirModalRegistro(): void {
    const ref = this.dialog.open<
      FormularioInquilinoDialog,
      undefined,
      FormularioInquilinoDialogResult | undefined
    >(FormularioInquilinoDialog, {
      width: '480px',
    });

    ref.afterClosed().subscribe((resultado) => {
      if (resultado?.id) {
        this.router.navigate(['/inquilinos', resultado.id]);
      }
    });
  }

  /**
   * P1D.verDetalleInquilino(id): Navega a la ficha técnica del inquilino (P2).
   */
  verDetalleInquilino(id: string): void {
    this.router.navigate(['/inquilinos', id]);
  }
}
