import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { LoginDto } from '../../../core/auth/auth.models';
import { AuthService } from '../../../core/auth/auth.service';

/**
 * Pantalla P0 — Iniciar Sesión (Smart Component).
 * Implementa P0A.iniciarSesion() contra POST /auth/login (Caso #26).
 */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly enviando = signal<boolean>(false);
  readonly ocultarPassword = signal<boolean>(true);
  readonly mensajeError = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  /**
   * P0A.iniciarSesion(): Valida credenciales, llama a AuthService.login()
   * y navega a /dashboard (P8) al obtener el token JWT.
   */
  iniciarSesion(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const dto: LoginDto = {
      email: raw.email.trim(),
      password: raw.password,
    };

    this.enviando.set(true);
    this.mensajeError.set(null);

    this.authService.login(dto).subscribe({
      next: () => {
        this.enviando.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.enviando.set(false);
        this.mensajeError.set(
          err?.error?.message ?? 'No se pudo iniciar sesión. Verifica tus credenciales.'
        );
      },
    });
  }

  alternarVisibilidad(): void {
    this.ocultarPassword.update((prev) => !prev);
  }
}
