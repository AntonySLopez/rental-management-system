import bcrypt from "bcryptjs";
import type { PoolClient } from "pg";
import { AppError } from "../../../../shared/appError.js";
import { RDRepository } from "../../repository/rd.repository.js";

/**
 * RD - Reglas de Dominio para Auth
 */
export class RD {
    private rdRepository: RDRepository;

    constructor() {
        this.rdRepository = new RDRepository();
    }

    async emailUnico(email: string, client?: PoolClient): Promise<boolean> {
        const existe = await this.rdRepository.emailExiste(email, client);
        if (existe) {
            throw new AppError("El email ya está registrado", 409);
        }
        return true;
    }

    async usuarioExiste(email: string, client?: PoolClient): Promise<boolean> {
        const existe = await this.rdRepository.emailExiste(email, client);
        if (!existe) {
            throw new AppError("Usuario no encontrado", 404);
        }
        return true;
    }

    async credencialesValidas(password: string, hashedPassword: string): Promise<boolean> {
        const isPasswordValid = await bcrypt.compare(password, hashedPassword);
        if (!isPasswordValid) {
            throw new AppError("Contraseña incorrecta", 401);
        }
        return true;
    }
}
