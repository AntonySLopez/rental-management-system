import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { CargandoSpinnerComponent } from '../../../../shared/componentes/cargando-spinner/cargando-spinner.component';
import { EstadoVacioComponent } from '../../../../shared/componentes/estado-vacio/estado-vacio.component';
import { FechaPipe } from '../../../../shared/pipes/fecha.pipe';
import { MonedaPipe } from '../../../../shared/pipes/moneda.pipe';
import { ContratoItem } from '../../../contratos/modelos/contratos.models';
import { ContratosService } from '../../../contratos/servicios/contratos.service';
import {
  FormularioInquilinoDialog,
  FormularioInquilinoDialogResult,
} from '../../../inquilinos/dialogos/formulario-inquilino-dialog/formulario-inquilino-dialog';
import { InquilinoItem } from '../../../inquilinos/modelos/inquilinos.models';
import { InquilinosService } from '../../../inquilinos/servicios/inquilinos.service';
import {
  FormularioLocalDialog,
  FormularioLocalDialogResult,
} from '../../../locales/dialogos/formulario-local-dialog/formulario-local-dialog';
import { LocalItem } from '../../../locales/modelos/locales.models';
import { LocalesService } from '../../../locales/servicios/locales.service';

type EstadoBloque = 'cargando' | 'con-datos' | 'error';

/**
 * Pantalla P8 — Dashboard Ejecutivo (Smart Component).
 * Carga de forma desacoplada Locales, Contratos e Inquilinos para que un fallo
 * parcial no bloquee el resto del tablero ni los accesos rápidos.
 */
@Component({
  selector: 'app-dashboard',
  imports: [
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatTableModule,
    CargandoSpinnerComponent,
    EstadoVacioComponent,
    MonedaPipe,
    FechaPipe,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly inquilinosService = inject(InquilinosService);
  private readonly localesService = inject(LocalesService);
  private readonly contratosService = inject(ContratosService);

  // Estado independiente: Locales
  readonly estadoLocales = signal<EstadoBloque>('cargando');
  readonly errorLocales = signal<string | null>(null);
  readonly locales = signal<LocalItem[]>([]);
  readonly totalLocales = signal<number>(0);

  // Estado independiente: Contratos
  readonly estadoContratos = signal<EstadoBloque>('cargando');
  readonly errorContratos = signal<string | null>(null);
  readonly contratos = signal<ContratoItem[]>([]);
  readonly totalContratos = signal<number>(0);

  // Estado independiente: Inquilinos
  readonly estadoInquilinos = signal<EstadoBloque>('cargando');
  readonly errorInquilinos = signal<string | null>(null);
  readonly inquilinos = signal<InquilinoItem[]>([]);
  readonly totalInquilinos = signal<number>(0);

  readonly cargandoAlguno = computed(
    () =>
      this.estadoLocales() === 'cargando' ||
      this.estadoContratos() === 'cargando' ||
      this.estadoInquilinos() === 'cargando'
  );

  readonly localesLibres = computed(
    () => this.locales().filter((l) => l.estado === 'libre').length
  );
  readonly localesOcupados = computed(
    () => this.locales().filter((l) => l.estado !== 'libre').length
  );
  readonly contratosVigentes = computed(
    () =>
      this.contratos().filter(
        (c) => c.estado === 'activo' || c.estado === 'renovado'
      ).length
  );
  readonly contratosPrioritarios = computed(() =>
    this.contratos()
      .filter((c) => c.estado === 'activo' || c.estado === 'renovado')
      .slice(0, 8)
  );

  readonly columnasVisibles: readonly string[] = [
    'inquilino',
    'local',
    'precio_mensual',
    'fecha_inicio',
    'estado',
    'acciones',
  ];

  ngOnInit(): void {
    this.cargarDashboard();
  }

  /**
   * P8A.cargarDashboard(): Dispara de forma independiente la carga de cada bloque.
   */
  cargarDashboard(): void {
    this.cargarLocales();
    this.cargarContratos();
    this.cargarInquilinos();
  }

  cargarLocales(): void {
    this.estadoLocales.set('cargando');
    this.errorLocales.set(null);

    this.localesService.listar(1, 100).subscribe({
      next: (res) => {
        this.locales.set(res.data);
        this.totalLocales.set(res.total);
        this.estadoLocales.set('con-datos');
      },
      error: () => {
        this.errorLocales.set('No se pudieron cargar los locales.');
        this.estadoLocales.set('error');
      },
    });
  }

  cargarContratos(): void {
    this.estadoContratos.set('cargando');
    this.errorContratos.set(null);

    this.contratosService.listar(1, 100).subscribe({
      next: (res) => {
        this.contratos.set(res.data);
        this.totalContratos.set(res.total);
        this.estadoContratos.set('con-datos');
      },
      error: () => {
        this.errorContratos.set('No se pudieron cargar los contratos.');
        this.estadoContratos.set('error');
      },
    });
  }

  cargarInquilinos(): void {
    this.estadoInquilinos.set('cargando');
    this.errorInquilinos.set(null);

    this.inquilinosService.listar(1, 100).subscribe({
      next: (res) => {
        this.inquilinos.set(res.data);
        this.totalInquilinos.set(res.total);
        this.estadoInquilinos.set('con-datos');
      },
      error: () => {
        this.errorInquilinos.set('No se pudieron cargar los inquilinos.');
        this.estadoInquilinos.set('error');
      },
    });
  }

  /** P8B.irAInquilinos() -> P1 */
  irAInquilinos(): void {
    this.router.navigate(['/inquilinos']);
  }

  /** P8C.irALocales() -> P3 */
  irALocales(): void {
    this.router.navigate(['/locales']);
  }

  /** P8D.irAContratos() -> P5 */
  irAContratos(): void {
    this.router.navigate(['/contratos']);
  }

  /** P8E.irACrearContrato() -> P6 */
  irACrearContrato(): void {
    this.router.navigate(['/contratos/crear']);
  }

  verContrato(id: string): void {
    this.router.navigate(['/contratos', id]);
  }

  abrirNuevoInquilino(): void {
    const ref = this.dialog.open<
      FormularioInquilinoDialog,
      undefined,
      FormularioInquilinoDialogResult | undefined
    >(FormularioInquilinoDialog, { width: '480px' });

    ref.afterClosed().subscribe((resultado) => {
      if (resultado?.id) {
        this.router.navigate(['/inquilinos', resultado.id]);
      }
    });
  }

  abrirNuevoLocal(): void {
    const ref = this.dialog.open<
      FormularioLocalDialog,
      undefined,
      FormularioLocalDialogResult | undefined
    >(FormularioLocalDialog, { width: '480px' });

    ref.afterClosed().subscribe((resultado) => {
      if (resultado?.id) {
        this.router.navigate(['/locales', resultado.id]);
      }
    });
  }
}
