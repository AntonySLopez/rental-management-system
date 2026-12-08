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
  FormularioLocalDialog,
  FormularioLocalDialogResult,
} from '../../dialogos/formulario-local-dialog/formulario-local-dialog';
import { LocalItem } from '../../modelos/locales.models';
import { LocalesService } from '../../servicios/locales.service';

type EstadoVista = 'cargando' | 'con-datos' | 'vacio' | 'error';

/**
 * Pantalla P3 — Lista de Locales (Smart Component).
 * Implementa los métodos F8: P3A (abrirModalRegistro), P3B (cargarLocales),
 * P3C (cambiarPagina) y P3D (verDetalleLocal).
 */
@Component({
  selector: 'app-locales-lista',
  imports: [
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    CargandoSpinnerComponent,
    EstadoVacioComponent,
    TablaPaginadaComponent,
  ],
  templateUrl: './locales-lista.html',
  styleUrl: './locales-lista.css',
})
export class LocalesLista implements OnInit {
  private readonly localesService = inject(LocalesService);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);

  readonly estado = signal<EstadoVista>('cargando');
  readonly locales = signal<LocalItem[]>([]);
  readonly total = signal<number>(0);
  readonly pagina = signal<number>(1);
  readonly limite = signal<number>(10);
  readonly mensajeError = signal<string | null>(null);

  readonly columnasVisibles: readonly string[] = [
    'nombre',
    'area',
    'estado',
    'acciones',
  ];

  ngOnInit(): void {
    this.cargarLocales();
  }

  /**
   * P3B.cargarLocales(page, limit): Consume EP#6 (GET /locales)
   * y actualiza el estado reactivo de la vista.
   */
  cargarLocales(page = this.pagina(), limit = this.limite()): void {
    this.estado.set('cargando');
    this.mensajeError.set(null);

    this.localesService.listar(page, limit).subscribe({
      next: (res) => {
        this.total.set(res.total);
        this.pagina.set(res.page);
        this.limite.set(res.limit);

        if (res.total === 0) {
          this.locales.set([]);
          this.estado.set('vacio');
          return;
        }

        this.locales.set(res.data);
        this.estado.set('con-datos');
      },
      error: () => {
        this.mensajeError.set(
          'No se pudo cargar la lista de locales. Inténtalo nuevamente.'
        );
        this.estado.set('error');
      },
    });
  }

  /**
   * P3C.cambiarPagina(evento): Re-invoca P3B con la nueva página o límite.
   */
  cambiarPagina(evento: { page: number; limit: number }): void {
    this.cargarLocales(evento.page, evento.limit);
  }

  /**
   * P3A.abrirModalRegistro(): Abre el modal D2 para registrar un local.
   * Al recibir { id }, navega a /locales/:id (P4).
   */
  abrirModalRegistro(): void {
    const ref = this.dialog.open<
      FormularioLocalDialog,
      undefined,
      FormularioLocalDialogResult | undefined
    >(FormularioLocalDialog, {
      width: '480px',
    });

    ref.afterClosed().subscribe((resultado) => {
      if (resultado?.id) {
        this.router.navigate(['/locales', resultado.id]);
      }
    });
  }

  /**
   * P3D.verDetalleLocal(id): Navega a la ficha técnica del local (P4).
   */
  verDetalleLocal(id: string): void {
    this.router.navigate(['/locales', id]);
  }
}
