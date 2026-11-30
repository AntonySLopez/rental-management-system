import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

/**
 * Dumb Component: Ilustración y mensaje cuando una lista viene vacía (total === 0)
 */
@Component({
  selector: 'app-estado-vacio',
  standalone: true,
  imports: [MatButtonModule, MatIconModule],
  template: `
    <div class="flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50 my-4">
      <div class="w-16 h-16 mb-4 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
        <mat-icon class="text-3xl h-8 w-8">{{ icono() }}</mat-icon>
      </div>
      <h3 class="text-base font-semibold text-gray-800 mb-1">{{ titulo() }}</h3>
      <p class="text-sm text-gray-500 max-w-sm mb-6">{{ mensaje() }}</p>
      @if (textoBoton()) {
        <button mat-flat-button color="primary" (click)="accion.emit()">
          <mat-icon class="mr-1">{{ iconoBoton() }}</mat-icon>
          {{ textoBoton() }}
        </button>
      }
    </div>
  `
})
export class EstadoVacioComponent {
  readonly icono = input<string>('inbox');
  readonly titulo = input<string>('No hay datos disponibles');
  readonly mensaje = input<string>('Aún no se han registrado elementos en esta sección.');
  readonly textoBoton = input<string | null>(null);
  readonly iconoBoton = input<string>('add');

  readonly accion = output<void>();
}
