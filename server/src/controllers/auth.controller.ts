import type { Response ,Request ,NextFunction } from "express";
import bcrypt from "bcryptjs";
import { registerSchema, loginSchema ,sendVerificationOtpSchema , verifyOtpSchema} from "../validators/auth.validator.js";
import { setAuthCookies ,clearAuthCookies ,verifyRefreshToken, signEmailToken,verifyEmailToken,
    type TokenPayload,type EmailPayload} from "../utils/jwt.js";
import { User} from "../models/User.model.js";
import { Otp } from "../models/Otp.model.js";
import { z } from "zod";
import crypto from "node:crypto";
import { sendOtp } from "../services/email.service.js";
import { env } from "../config/env.js";

export const sendVerificationOtp = async(
    req : Request,
    res : Response,
    next : NextFunction
) : Promise<void> =>{
    try{
        const parsed = sendVerificationOtpSchema.safeParse(req.body);
        if(!parsed.success){
            res.status(400).json({
                message : "Validation failed",
                errors : z.flattenError(parsed.error).fieldErrors
            });
            return;
        }
        const {email} = parsed.data;
        const user = await User.findOne({email}).select("_id").lean();
        if(user){
            res.status(409).json({
                message : "Email is already registered"
            });
            return;
        }
        const otp = await Otp.findOne({email,purpose : "verifyEmail"});
        if(otp){
            if(Date.now() - otp.createdAt.getTime() < 60*1000){
                res.status(429).json({
                    message : "Too many requests"
                });
                return;
            }
        }
        await Otp.deleteMany({email,purpose: "verifyEmail"});
        const rawOtp = crypto.randomInt(100000,1000000).toString();
        const hashedOtp = await bcrypt.hash(rawOtp,10);
        const otpDoc = await Otp.create({email,otp : hashedOtp,purpose : "verifyEmail",attempts : 0});
        try{
            await sendOtp(email,rawOtp,"verifyEmail");
        }
        catch(e){
            await Otp.deleteOne({_id:otpDoc._id});
            next(e);
            return;
        }
        res.status(200).json({
            message : "Verification code sent"
        });
    }
    catch(e){
        next(e);
    }
}

export const verifyEmailOtp = async(
    req : Request,
    res : Response,
    next : NextFunction
) : Promise<void> =>{
    try{
        const parsed = verifyOtpSchema.safeParse(req.body);
        if(!parsed.success){
            res.status(400).json({
                message : "Validation failed",
                errors : z.flattenError(parsed.error).fieldErrors
            });
            return;
        }
        const {email} = parsed.data;
        const otp = await Otp.findOne({email,purpose : "verifyEmail"});
        if(!otp){
            res.status(400).json({
                message : "Verification code invalid or expired"
            });
            return;
        }
        if(Date.now()-otp.createdAt.getTime() > 5*60*1000){
            await Otp.deleteOne({_id : otp._id});
            res.status(400).json({
                message : "Verification code invalid or expired"
            });
            return;
        }
        if(otp.attempts >= 5){
            await Otp.deleteOne({_id : otp._id});
            res.status(429).json({
                message : "Too many attempts. pls try again later"
            });
            return;
        }
        const success = await bcrypt.compare(parsed.data.otp,otp.otp);
        if(!success){
            otp.attempts +=1;
            await otp.save();
            res.status(400).json({
                message : "Invalid verification code"
            });
            return;
        }
        const emailVerificationToken = signEmailToken({email,purpose : "verifyEmail"});
        await Otp.deleteOne({_id : otp._id});
        res.status(200).json({
            message : "Email verification successful",
            emailVerificationToken
        });
    }
    catch(e){
        next(e);
    }
}

export const register = async (
    req : Request,
    res : Response,
    next : NextFunction
) : Promise<void> =>{
    try{
        const parsed = registerSchema.safeParse(req.body);
        if(!parsed.success){
            res.status(400).json({
                message : "Validation failed",
                errors : z.flattenError(parsed.error).fieldErrors
            });
            return;
        }
        const {name,password,verificationToken} = parsed.data;
        let email;
        try{
            const payload : EmailPayload = verifyEmailToken(verificationToken,"verifyEmail");
            email = payload.email;
        }
        catch(e){
            res.status(401).json({
                message : "Invalid verification token"
            });
            return;
        }
        const existingUser = await User.findOne({email}).select("_id").lean();
        if(existingUser){
            res.status(409).json({
                message : "Email already registered"
            });
            return;
        }
        const hashedPassword = await bcrypt.hash(password,12);
        const user = await User.create({name,email,password :hashedPassword});
        setAuthCookies(res,{
            id : user._id.toString(),
            role : user.role
        });
        res.status(201).json({
            message : "Registered Successfully",
            user : {
                id : user._id,
                name : user.name,
                email : user.email,
                role : user.role,
                profilePicture : user.profilePicture,
                orderCount : user.orderCount
            }
        });
    }
    catch(e){
        next(e);
    }
}

export const login = async (
    req : Request,
    res : Response,
    next : NextFunction
) : Promise<void> =>{
    try{
        const parsed = loginSchema.safeParse(req.body);
        if(!parsed.success){
            res.status(400).json({
                message : "validation Error",
                errors : z.flattenError(parsed.error).fieldErrors
            });
            return;
        }
        const {email,password} = parsed.data;
        const user = await User.findOne({email}).select("+password");
        if(!user){
            res.status(401).json({
                message : "Invalid email or password"
            });
            return;
        }
        if(!user.password){
            res.status(401).json({
                message : "Please sign in with google"
            });
            return;
        }
        const success = await bcrypt.compare(password,user.password);
        if(!success){
            res.status(401).json({
                message : "Invalid email or password"
            });
            return;
        }
        setAuthCookies(res,{
            id : user._id.toString(),
            role : user.role
        });
        res.status(200).json({
            message : "successfully logged in",
            user : {
                id : user._id,
                name : user.name,
                email : user.email,
                role : user.role,
                profilePicture : user.profilePicture,
                orderCount : user.orderCount
            }
        });
    }   
    catch(e){
        next(e);
    }
}

export const logout = async(
    req : Request,
    res : Response,
    next : NextFunction
) : Promise<void> =>{
    try{
        clearAuthCookies(res);
        res.status(200).json({
            message : "logged out successfully"
        });
    }
    catch(e){
        next(e);
    }
}

export const refresh = async(
    req : Request,
    res : Response,
    next : NextFunction
) : Promise<void> =>{
    try{
        const refreshToken = req.cookies?.refreshToken;
        if(!refreshToken){
            res.status(401).json({
                message : "Invalid refresh token"
            });
            return;
        }
        let payload : TokenPayload;
        try{
            payload = verifyRefreshToken(refreshToken);
        }
        catch(e){
            clearAuthCookies(res);
            res.status(401).json({
                message : "Invalid refresh token"
            });
            return;
        }
        const user = await User.findById(payload.id);
        if(!user){
            clearAuthCookies(res);
            res.status(401).json({
                message : "Invalid refresh token"
            });
            return;
        }
        setAuthCookies(res,{
            id : user._id.toString(),
            role : user.role
        });
        res.status(200).json({
            message : "token refreshed successfully"
        });
    }
    catch(e){
        next(e);
    }
}

export const userInfo = async (
    req : Request,
    res : Response,
    next : NextFunction
) : Promise<void> =>{
    try{
        if(!req.user){
            res.status(401).json({
                message : "Unauthorized"
            });
            return;
        }
        const user = await User.findById(req.user.id).select("-password").lean();
        if(!user){
            res.status(404).json({
                message : "user not found"
            });
            return;
        }
        res.status(200).json({
            message : "user details found",
            name : user.name,
            email : user.email,
            role : user.role,
            profilePicture : user.profilePicture,
            orderCount : user.orderCount
        });
    }
    catch(e){
        next(e);
    }
}

export const googleCallback = async(
    req : Request,
    res : Response,
    next : NextFunction
) : Promise <void> =>{
    try{
        if(!req.user){
            res.redirect(`${env.CLIENT_URL}/login?error=google_auth_failed`);
            return;
        }
        setAuthCookies(res,{
            id : req.user.id,
            role : req.user.role
        });
        res.redirect(env.CLIENT_URL);
    }
    catch(e){
        next(e);
    }
}