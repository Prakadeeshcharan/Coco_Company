import express from "express";
const authRouter = express.Router();
import passport from "../config/passport.js";
import { env } from "../config/env.js";
import { sendVerificationOtp, verifyEmailOtp, register, sendResetOtp, verifyResetOtp, resetPassword,login ,logout ,refresh,
    userInfo, googleCallback } from "../controllers/auth.controller.js";
import { otpSendLimiter,otpVerifyLimiter ,authLimiter } from "../middlewares/rateLimiter.middleware.js";
import { authorize, AdminAccess } from "../middlewares/auth,middleware.js";

authRouter.get("/google",
    passport.authenticate("google",{
        scope :["profile","email"],
        session : false
    })
);
authRouter.get("/google/callback",
    passport.authenticate("google",{
        session : false,
        failureRedirect : `${env.CLIENT_URL}/login?error=google_auth_failed`
    }),
    googleCallback
);
authRouter.post("/send-verification-otp",otpSendLimiter,sendVerificationOtp);
authRouter.post("/verify-email-otp",otpVerifyLimiter,verifyEmailOtp);
authRouter.post("/register",authLimiter,register);
authRouter.post("/send-reset-otp",otpSendLimiter,sendResetOtp);
authRouter.post("/verify-reset-otp",otpVerifyLimiter,verifyResetOtp);
authRouter.post("/reset-password",authLimiter,resetPassword);
authRouter.post("/login",authLimiter,login);
authRouter.post("/logout",authLimiter,logout);
authRouter.post("/refresh",refresh);
authRouter.get("/user-info",authorize,userInfo);
export default authRouter;