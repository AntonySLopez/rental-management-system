import type { PoolClient } from "pg";
import pool from "../../../infrastructure/postgres.js";

/**
 * RD Repository - Reglas de Dominio para Auth
 */
export class RDRepository {

    /**
     * Verifica si existe un administrador con el email recibido
     */
    async emailExiste(email: string, client?: PoolClient): Promise<boolean> {
        const result = await (client ?? pool).query(
            `SELECT id FROM administrador WHERE email = $1`,
            [email]
        );
        return result.rows.length > 0;
    }
}
