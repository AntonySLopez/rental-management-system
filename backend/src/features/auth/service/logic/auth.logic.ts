import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { PoolClient } from "pg";
import env from "../../../../config/env.js";
import { AuthRepository } from "../../repository/auth.repository.js";
import type { RegisterDto } from "../../interface/dto/register.dto.js";
import type { AdministradorRow, LoginResponse, RegisterResponse } from "../../interface/types/auth.types.js";

/**
 * AuthLogic
 * Lógica de negocio para registro y autenticación de administradores
 */
export class AuthLogic {
    private authRepository: AuthRepository;

    constructor(authRepository: AuthRepository) {
        this.authRepository = authRepository;
    }

    /**
     * Hashea la contraseña y registra el nuevo administrador
     */
    async registrarAdmin(dto: RegisterDto, client?: PoolClient): Promise<RegisterResponse> {
        const hashedPassword = await bcrypt.hash(dto.password, 10);

        const result = await this.authRepository.saveAdmin(
            {
                nombre: dto.nombre,
                email: dto.email,
                password: hashedPassword
            },
            client
        );

        return {
            id: result.id.toString()
        };
    }

    /**
     * Genera el token JWT de sesión para el administrador autenticado
     */
    generarSesion(user: AdministradorRow): LoginResponse {
        const expiresIn = 60 * 60 * 24; // 24 horas
        const token = jwt.sign({ email: user.email }, env.JWT_SECRET, { expiresIn });

        return {
            nombre: user.nombre,
            token
        };
    }
}
