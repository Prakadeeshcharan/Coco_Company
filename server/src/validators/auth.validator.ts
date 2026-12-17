import {z} from "zod";

export const registerSchema = z.object({
    name : z.string().min(2).max(30),
    email : z.email().trim().lowercase(),
    password : z.string().min(8).max(72)
});

export const loginSchema = z.object({
    email : z.email().trim().lowercase(),
    password : z.string().min(1)
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;