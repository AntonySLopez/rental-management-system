import type { Request, Response } from "express";
import { AuthService } from "../service/auth.service.js";
import { registerSchema } from "../interface/dto/register.dto.js";
import { loginSchema } from "../interface/dto/login.dto.js";

const authService = new AuthService();

export class AuthController {

    /**
     * Registrar nuevo administrador
     */
    register = async (req: Request, res: Response) => {
        const dto = registerSchema.parse(req.body);
        const result = await authService.registerUser(dto);
        res.status(201).json(result);
    };

    /**
     * Login de administrador
     * POST /auth/login
     */
    login = async (req: Request, res: Response) => {
        const dto = loginSchema.parse(req.body);
        const result = await authService.loginUser(dto);
        res.status(200).json(result);
    };
}
