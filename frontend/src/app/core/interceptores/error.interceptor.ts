import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../auth/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const snackBar = inject(MatSnackBar);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !req.url.includes('/auth/login')) {
        authService.logout();
        router.navigate(['/login']);
      } else if (error.status === 403) {
        snackBar.open('No tienes permisos para realizar esta acción.', 'Cerrar', {
          duration: 4000,
        });
      } else if (error.status >= 500) {
        snackBar.open(
          'Error interno del servidor. Inténtalo nuevamente más tarde.',
          'Cerrar',
          { duration: 4000 }
        );
      }

      return throwError(() => error);
    })
  );
};
