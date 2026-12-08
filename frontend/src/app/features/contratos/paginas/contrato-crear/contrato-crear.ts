import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { CargandoSpinnerComponent } from '../../../../shared/componentes/cargando-spinner/cargando-spinner.component';
import { InquilinoItem } from '../../../inquilinos/modelos/inquilinos.models';
import { InquilinosService } from '../../../inquilinos/servicios/inquilinos.service';
import { LocalItem } from '../../../locales/modelos/locales.models';
import { LocalesService } from '../../../locales/servicios/locales.service';
import { MetodoPago, NuevoContratoDto } from '../../modelos/contratos.models';
import { ContratosService } from '../../servicios/contratos.service';

type EstadoVista = 'cargando' | 'listo' | 'error';

/**
 * Pantalla P6 — Crear Contrato (Smart Component).
 * Implementa P6A (cargarSelectores) y P6B (crearContrato).
 */
@Component({
  selector: 'app-contrato-crear',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    CargandoSpinnerComponent,
  ],
  templateUrl: './contrato-crear.html',
  styleUrl: './contrato-crear.css',
})
export class ContratoCrear implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly contratosService = inject(ContratosService);
  private readonly inquilinosService = inject(InquilinosService);
  private readonly localesService = inject(LocalesService);

  readonly estado = signal<EstadoVista>('cargando');
  readonly enviando = signal<boolean>(false);
  readonly mensajeError = signal<string | null>(null);
  readonly errorFormulario = signal<string | null>(null);

  readonly inquilinos = signal<InquilinoItem[]>([]);
  readonly locales = signal<LocalItem[]>([]);

  readonly metodosPago: readonly { value: MetodoPago; label: string }[] = [
    { value: 'efectivo', label: 'Efectivo' },
    { value: 'transferencia', label: 'Transferencia' },
    { value: 'deposito_bancario', label: 'Depósito bancario' },
  ];

  readonly form = this.fb.nonNullable.group({
    inquilino_id: ['', [Validators.required]],
    local_id: ['', [Validators.required]],
    precio_mensual: [
      '',
      [Validators.required, Validators.min(0.01), Validators.pattern(/^\d+(\.\d{1,2})?$/)],
    ],
    garantia: [
      '',
      [Validators.required, Validators.min(0.01), Validators.pattern(/^\d+(\.\d{1,2})?$/)],
    ],
    lectura_inicial_luz: [
      '0',
      [Validators.required, Validators.min(0), Validators.pattern(/^\d+(\.\d{1,2})?$/)],
    ],
    fecha_inicio: [
      new Date().toISOString().slice(0, 10),
      [Validators.required, Validators.pattern(/^\d{4}-\d{2}-\d{2}$/)],
    ],
    duracion_meses: [
      '12',
      [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)],
    ],
    metodo_pago: ['efectivo' as MetodoPago, [Validators.required]],
    referencia: ['', [Validators.maxLength(100)]],
    observaciones: ['', [Validators.maxLength(255)]],
  });

  ngOnInit(): void {
    this.cargarSelectores();
  }

  /**
   * P6A.cargarSelectores(): Carga en paralelo inquilinos activos (EP#2)
   * y locales libres (EP#6) para poblar los selectores del formulario.
   */
  cargarSelectores(): void {
    this.estado.set('cargando');
    this.mensajeError.set(null);

    forkJoin({
      inquilinos: this.inquilinosService.listar(1, 100),
      locales: this.localesService.listar(1, 100),
    }).subscribe({
      next: ({ inquilinos, locales }) => {
        this.inquilinos.set(inquilinos.data.filter((item) => item.estado === 'activo'));
        this.locales.set(locales.data.filter((item) => item.estado === 'libre'));
        this.estado.set('listo');
      },
      error: () => {
        this.mensajeError.set(
          'No se pudieron cargar los inquilinos y locales disponibles.'
        );
        this.estado.set('error');
      },
    });
  }

  /**
   * P6B.crearContrato(): Valida el formulario y envía POST /contrato/registrar (EP#9).
   * Al éxito, navega al Hub Central /contratos/:id (P7).
   */
  crearContrato(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const dto: NuevoContratoDto = {
      inquilino_id: Number(raw.inquilino_id),
      local_id: Number(raw.local_id),
      precio_mensual: Number(raw.precio_mensual),
      garantia: Number(raw.garantia),
      lectura_inicial_luz: Number(raw.lectura_inicial_luz),
      fecha_inicio: raw.fecha_inicio,
      duracion_meses: Number(raw.duracion_meses),
      metodo_pago: raw.metodo_pago,
      ...(raw.referencia.trim() ? { referencia: raw.referencia.trim() } : {}),
      ...(raw.observaciones.trim() ? { observaciones: raw.observaciones.trim() } : {}),
    };

    this.enviando.set(true);
    this.errorFormulario.set(null);

    this.contratosService.crear(dto).subscribe({
      next: (res) => {
        this.enviando.set(false);
        this.router.navigate(['/contratos', res.id]);
      },
      error: (err) => {
        this.enviando.set(false);
        this.errorFormulario.set(
          err?.error?.message ?? 'No se pudo crear el contrato. Verifica los datos.'
        );
      },
    });
  }

  volverALista(): void {
    this.router.navigate(['/contratos']);
  }
}
