import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { BreadcrumbsComponent } from '../breadcrumbs/breadcrumbs.component';

/**
 * Contenedor principal (Layout Shell).
 * Ensambla Sidebar, Header, Breadcrumbs y el <router-outlet> interno
 * para todas las pantallas autenticadas del sistema.
 */
@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    MatSidenavModule,
    HeaderComponent,
    SidebarComponent,
    BreadcrumbsComponent,
  ],
  template: `
    <mat-sidenav-container class="h-screen w-full">
      <mat-sidenav
        mode="side"
        [opened]="sidebarAbierto()"
        class="w-64 border-r border-gray-200"
      >
        <app-sidebar />
      </mat-sidenav>

      <mat-sidenav-content class="flex h-full flex-col bg-gray-50">
        <app-header (toggleSidebar)="alternarSidebar()" />
        <app-breadcrumbs />

        <main class="flex-1 overflow-y-auto p-6">
          <router-outlet />
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
})
export class MainLayoutComponent {
  readonly sidebarAbierto = signal(true);

  alternarSidebar(): void {
    this.sidebarAbierto.update((abierto) => !abierto);
  }
}
