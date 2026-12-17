import type { PoolClient } from "pg";
import pool from "../../../infrastructure/postgres.js";
import type { AdministradorRow, RegisterInput } from "../interface/types/auth.types.js";

/**
 * Auth Repository
 * Operaciones directas a la tabla administrador
 */
export class AuthRepository {

    /**
     * Guarda un usuario administrador
     */
    async saveAdmin(user: RegisterInput, client?: PoolClient): Promise<{ id: number }> {
        const result = await (client ?? pool).query(
            `INSERT INTO administrador (nombre, email, password)
             VALUES ($1, $2, $3)
             RETURNING id`,
            [user.nombre, user.email, user.password]
        );
        return { id: Number(result.rows[0].id) };
    }

    /**
     * Busca un administrador por email
     */
    async findByEmail(email: string, client?: PoolClient): Promise<AdministradorRow | undefined> {
        const result = await (client ?? pool).query(
            `SELECT * FROM administrador WHERE email = $1`,
            [email]
        );
        return result.rows[0];
    }
}
