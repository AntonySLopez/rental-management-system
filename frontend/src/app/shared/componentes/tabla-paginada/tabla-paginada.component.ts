import { Component, input, output } from '@angular/core';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';

/**
 * Dumb Component: Control reutilizable para paginación de tablas
 */
@Component({
  selector: 'app-tabla-paginada',
  standalone: true,
  imports: [MatPaginatorModule],
  template: `
    <div class="w-full bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
      <div class="overflow-x-auto">
        <ng-content select="table"></ng-content>
      </div>
      <mat-paginator
        [length]="total()"
        [pageSize]="limite()"
        [pageIndex]="pagina() - 1"
        [pageSizeOptions]="opcionesPagina()"
        [showFirstLastButtons]="true"
        (page)="onCambiarPagina($event)"
      >
      </mat-paginator>
    </div>
  `
})
export class TablaPaginadaComponent {
  readonly total = input.required<number>();
  readonly pagina = input<number>(1);
  readonly limite = input<number>(10);
  readonly opcionesPagina = input<number[]>([5, 10, 25, 50]);

  readonly cambioPagina = output<{ page: number; limit: number }>();

  onCambiarPagina(event: PageEvent): void {
    this.cambioPagina.emit({
      page: event.pageIndex + 1,
      limit: event.pageSize
    });
  }
}
