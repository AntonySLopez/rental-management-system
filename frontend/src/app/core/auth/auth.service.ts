import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { API_ENDPOINTS } from '../config/api.config';
import { LoginDto, LoginResponse } from './auth.models';
import { AuthState } from './auth.state';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly authState = inject(AuthState);

  /** EP#26 — POST /auth/login */
  login(dto: LoginDto): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(API_ENDPOINTS.auth.login, dto).pipe(
      tap((res) => {
        this.authState.establecerSesion(res.token, res.nombre);
      })
    );
  }

  logout(): void {
    this.authState.limpiarSesion();
  }

  getToken(): string | null {
    return this.authState.token();
  }

  isAuthenticated(): boolean {
    return this.authState.isAuthenticated();
  }
}
