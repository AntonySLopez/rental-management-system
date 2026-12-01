import { Component, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';

interface NavItem {
  readonly etiqueta: string;
  readonly ruta: string;
  readonly icono: string;
}

/**
 * Menú lateral de navegación principal (Dumb Component).
 * Enlaza mediante routerLink a los módulos principales definidos en F9.
 */
@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, MatListModule, MatIconModule],
  template: `
    <div class="flex h-full flex-col bg-white">
      <div class="border-b border-gray-200 px-5 py-4">
        <p class="text-lg font-bold text-gray-900">Alquileres</p>
        <p class="text-xs text-gray-500">Panel Administrativo</p>
      </div>

      <mat-nav-list class="flex-1 px-2 py-3">
        @for (item of navItems; track item.ruta) {
          <a
            mat-list-item
            [routerLink]="item.ruta"
            routerLinkActive="!bg-emerald-50 !text-emerald-800 font-semibold"
            (click)="navegado.emit()"
            class="mb-1 rounded-lg"
          >
            <mat-icon matListItemIcon>{{ item.icono }}</mat-icon>
            <span matListItemTitle>{{ item.etiqueta }}</span>
          </a>
        }
      </mat-nav-list>
    </div>
  `,
})
export class SidebarComponent {
  readonly navegado = output<void>();

  readonly navItems: readonly NavItem[] = [
    { etiqueta: 'Dashboard', ruta: '/dashboard', icono: 'dashboard' },
    { etiqueta: 'Inquilinos', ruta: '/inquilinos', icono: 'group' },
    { etiqueta: 'Locales', ruta: '/locales', icono: 'storefront' },
    { etiqueta: 'Contratos', ruta: '/contratos', icono: 'description' },
  ];
}
