import type { PoolClient } from "pg";
import { AuthRepository } from "../repository/auth.repository.js";
import { RD } from "./rule/rd.js";
import { AuthLogic } from "./logic/auth.logic.js";
import type { RegisterDto } from "../interface/dto/register.dto.js";
import type { LoginDto } from "../interface/dto/login.dto.js";
import type { LoginResponse, RegisterResponse } from "../interface/types/auth.types.js";

/**
 * Service: AuthService
 * Orquesta el flujo de autenticación y registro
 */
export class AuthService {
    private authRepository: AuthRepository;
    private RD: RD;
    private authLogic: AuthLogic;

    constructor() {
        this.authRepository = new AuthRepository();
        this.RD = new RD();
        this.authLogic = new AuthLogic(this.authRepository);
    }

    /**
     * Registra un nuevo administrador
     */
    async registerUser(dto: RegisterDto, client?: PoolClient): Promise<RegisterResponse> {
        await this.RD.emailUnico(dto.email, client);

        return await this.authLogic.registrarAdmin(dto, client);
    }

    /**
     * Inicia sesión de administrador
     */
    async loginUser(dto: LoginDto, client?: PoolClient): Promise<LoginResponse> {
        await this.RD.usuarioExiste(dto.email, client);

        const userFound = (await this.authRepository.findByEmail(dto.email, client))!;

        await this.RD.credencialesValidas(dto.password, userFound.password);

        return this.authLogic.generarSesion(userFound);
    }
}
