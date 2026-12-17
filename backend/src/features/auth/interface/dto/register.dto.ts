import { z } from "zod";

export const registerSchema = z.object({
    nombre: z.string().trim().min(1, "El nombre es obligatorio").max(100, "El nombre debe tener máximo 100 caracteres"),
    email: z.string().email("Formato de email inválido").max(255, "El email debe tener máximo 255 caracteres"),
    password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres").max(200, "La contraseña debe tener máximo 200 caracteres")
});

export type RegisterDto = z.infer<typeof registerSchema>;
