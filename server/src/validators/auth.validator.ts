import {z} from "zod";

export const registerSchema = z.object({
    name : z.string().trim().min(2).max(30),
    password : z.string().min(8).max(72),
    verificationToken : z.string().min(1)
});

export const resetPasswordSchema = z.object({
    newPassword : z.string().min(8).max(72),
    verificationToken : z.string().min(1)
});

export const loginSchema = z.object({
    email : z.email().trim().toLowerCase(),
    password : z.string().min(1)
});

export const sendVerificationOtpSchema = z.object({
    email :z.email().trim().toLowerCase()
});

export const sendResetOtpSchema = z.object({
    email : z.email().trim().toLowerCase()
});

export const verifyOtpSchema = z.object({
    email : z.email().trim().toLowerCase(),
    otp : z.string().regex(/^\d{6}$/,"otp must be a 6-digit code")
});

export const resetOtpSchema = z.object({
    email : z.email().trim().toLowerCase(),
    otp : z.string().regex(/^\d{6}$/,"otp must be a 6-digit code")
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type SendVerificationOtpInput = z.infer<typeof sendVerificationOtpSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type SendResetOtpInput = z.infer<typeof sendResetOtpSchema>;
export type ResetOtpInput = z.infer<typeof resetOtpSchema>;