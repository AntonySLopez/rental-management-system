import { Injectable, computed, signal } from '@angular/core';

const TOKEN_KEY = 'token';
const USER_NAME_KEY = 'auth_nombre';

@Injectable({
  providedIn: 'root',
})
export class AuthState {
  private readonly _token = signal<string | null>(this.leerStorage(TOKEN_KEY));
  private readonly _nombre = signal<string | null>(this.leerStorage(USER_NAME_KEY));

  readonly token = this._token.asReadonly();
  readonly currentUser = this._nombre.asReadonly();
  readonly isAuthenticated = computed(() => Boolean(this._token()));

  establecerSesion(token: string, nombre: string): void {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_NAME_KEY, nombre);
    this._token.set(token);
    this._nombre.set(nombre);
  }

  limpiarSesion(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_NAME_KEY);
    this._token.set(null);
    this._nombre.set(null);
  }

  private leerStorage(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }
}
