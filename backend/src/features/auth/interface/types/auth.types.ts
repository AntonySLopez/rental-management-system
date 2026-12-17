// Tipos de entrada y salida para el módulo auth

export interface RegisterInput {
    nombre: string;
    email: string;
    password: string;
}

export interface RegisterResponse {
    id: string;
}

export interface LoginResponse {
    nombre: string;
    token: string;
}

export interface AdministradorRow {
    id: string | number;
    nombre: string;
    email: string;
    password: string;
}
