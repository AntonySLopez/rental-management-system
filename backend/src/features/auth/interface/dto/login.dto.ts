import { z } from "zod";

export const loginSchema = z.object({
    email: z.string().email("Formato de email inválido").min(10, "El email debe tener al menos 10 caracteres").max(255, "El email debe tener máximo 255 caracteres"),
    password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres")
});

export type LoginDto = z.infer<typeof loginSchema>;
