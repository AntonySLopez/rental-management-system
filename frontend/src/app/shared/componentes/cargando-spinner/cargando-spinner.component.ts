import { Component, input } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

/**
 * Dumb Component: Renderiza un spinner centrado durante el estado 'cargando'
 */
@Component({
  selector: 'app-cargando-spinner',
  standalone: true,
  imports: [MatProgressSpinnerModule],
  template: `
    <div class="flex flex-col items-center justify-center p-8 gap-4 min-h-[200px]">
      <mat-spinner [diameter]="diametro()" color="primary"></mat-spinner>
      @if (mensaje()) {
        <p class="text-sm text-gray-500 font-medium">{{ mensaje() }}</p>
      }
    </div>
  `
})
export class CargandoSpinnerComponent {
  readonly diametro = input<number>(48);
  readonly mensaje = input<string>('Cargando información...');
}
