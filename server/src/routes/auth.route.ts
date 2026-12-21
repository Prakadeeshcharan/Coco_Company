import express from "express";
const authRouter = express.Router();
import { sendVerificationOtp, verifyEmailOtp, register, login ,logout ,refresh ,userInfo } from "../controllers/auth.controller.js";
import { otpSendLimiter,otpVerifyLimiter ,authLimiter } from "../middlewares/rateLimiter.middleware.js";

authRouter.post("/send-verification-otp",otpSendLimiter,sendVerificationOtp);
authRouter.post("/verify-email-otp",otpVerifyLimiter,verifyEmailOtp);
authRouter.post("/register",authLimiter,register);
authRouter.post("/login",authLimiter,login);
authRouter.post("/logout",authLimiter,logout);
authRouter.post("/refresh",refresh);
authRouter.get("/user-info",userInfo);
export default authRouter;