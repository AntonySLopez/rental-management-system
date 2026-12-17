export interface LoginDto {
  email: string;
  password: string;
}

export interface LoginResponse {
  nombre: string;
  token: string;
}
