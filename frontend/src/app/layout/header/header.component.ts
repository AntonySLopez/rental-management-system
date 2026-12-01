import { Component, inject, output } from '@angular/core';
import { Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

/**
 * Barra superior fija del MainLayout.
 * Muestra el botón de menú, el título institucional, el indicador de usuario
 * y la acción L1A.cerrarSesion().
 */
@Component({
  selector: 'app-header',
  standalone: true,
  imports: [MatToolbarModule, MatButtonModule, MatIconModule],
  template: `
    <mat-toolbar class="flex items-center justify-between border-b border-gray-200 bg-white px-4">
      <div class="flex items-center gap-2">
        <button
          mat-icon-button
          type="button"
          aria-label="Alternar menú lateral"
          (click)="toggleSidebar.emit()"
        >
          <mat-icon>menu</mat-icon>
        </button>
        <span class="text-base font-semibold tracking-tight text-gray-800">
          Sistema de Gestión de Alquileres
        </span>
      </div>

      <div class="flex items-center gap-3">
        <div class="hidden sm:flex items-center gap-1.5 text-sm text-gray-600">
          <mat-icon class="text-gray-500">account_circle</mat-icon>
          <span>Administrador</span>
        </div>

        <button
          mat-stroked-button
          type="button"
          (click)="cerrarSesion()"
        >
          <mat-icon>logout</mat-icon>
          <span>Cerrar sesión</span>
        </button>
      </div>
    </mat-toolbar>
  `,
})
export class HeaderComponent {
  private readonly router = inject(Router);

  readonly toggleSidebar = output<void>();

  /**
   * L1A.cerrarSesion(): Cierra la sesión actual y redirige a /login.
   * En Fase 5 limpiará el token JWT mediante AuthService.
   */
  cerrarSesion(): void {
    this.router.navigate(['/login']);
  }
}
