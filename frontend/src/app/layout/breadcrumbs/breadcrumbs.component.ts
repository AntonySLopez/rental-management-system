import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { filter, map, startWith } from 'rxjs';

export interface BreadcrumbItem {
  readonly etiqueta: string;
  readonly url: string;
}

/**
 * Migas de pan reactivas basadas en la ruta activa.
 * Lee `data.breadcrumb` de la configuración de rutas o formatea el segmento de URL.
 */
@Component({
  selector: 'app-breadcrumbs',
  standalone: true,
  imports: [RouterLink, MatIconModule],
  template: `
    <nav aria-label="Breadcrumb" class="flex items-center gap-1 border-b border-gray-200 bg-gray-50 px-6 py-2 text-sm text-gray-600">
      <a routerLink="/dashboard" class="flex items-center gap-1 hover:text-gray-900">
        <mat-icon class="!text-base !h-4 !w-4">home</mat-icon>
        <span>Inicio</span>
      </a>

      @for (crumb of breadcrumbs(); track crumb.url; let last = $last) {
        <mat-icon class="!text-base !h-4 !w-4 text-gray-400">chevron_right</mat-icon>
        @if (last) {
          <span class="font-medium text-gray-900">{{ crumb.etiqueta }}</span>
        } @else {
          <a [routerLink]="crumb.url" class="hover:text-gray-900">{{ crumb.etiqueta }}</a>
        }
      }
    </nav>
  `,
})
export class BreadcrumbsComponent {
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);

  readonly breadcrumbs = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(null),
      map(() => this.construirBreadcrumbs(this.router.routerState.root))
    ),
    { initialValue: [] as BreadcrumbItem[] }
  );

  private construirBreadcrumbs(
    route: ActivatedRoute,
    urlAcumulada = '',
    resultado: BreadcrumbItem[] = []
  ): BreadcrumbItem[] {
    for (const child of route.children) {
      if (!child.snapshot) {
        continue;
      }

      const segmento = child.snapshot.url.map((s) => s.path).join('/');
      
      const siguienteUrl = segmento ? `${urlAcumulada}/${segmento}` : urlAcumulada;
      console.log(child);
    
      const etiqueta = child.routeConfig?.data?.['breadcrumb'] as string | undefined;

      if (etiqueta && siguienteUrl) {
        resultado.push({ etiqueta, url: siguienteUrl });
      }

      this.construirBreadcrumbs(child, siguienteUrl, resultado);
    }

    return resultado;
  }
}
