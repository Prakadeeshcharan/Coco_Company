import jwt from "jsonwebtoken";
import type { Response,CookieOptions } from "express";
import { env } from "../config/env.js";

export interface TokenPayload {
    id : string,
    role : "customer" | "admin"
}

export interface EmailPayload {
    email : string,
    purpose : "verifyEmail" | "passwordReset"
}

const baseCookieOption : CookieOptions = {
    httpOnly : true,
    secure : env.NODE_ENV === "production",
    sameSite : "lax"
};

export const signAccessToken = (payload : TokenPayload) : string =>{
    return jwt.sign(payload,env.JWT_ACCESS_SECRET,{
        expiresIn : "15m",
        algorithm : "HS256"
    });
}

export const signRefreshToken = (payload : TokenPayload) : string =>{
    return jwt.sign(payload,env.JWT_REFRESH_SECRET,{
        expiresIn : "7d",
        algorithm : "HS256"
    });
}

export const signEmailToken = (payload : EmailPayload) : string =>{
    return jwt.sign(payload,env.EMAIL_VERIFY_SECRET,{
        expiresIn : "10m",
        algorithm : "HS256"
    });
}

export const verifyAccessToken = (token : string) : TokenPayload =>{
    return jwt.verify(token,env.JWT_ACCESS_SECRET,{
        algorithms : ["HS256"]
    }) as unknown as TokenPayload;
}

export const verifyRefreshToken = (token : string) : TokenPayload =>{
    return jwt.verify(token,env.JWT_REFRESH_SECRET,{
        algorithms : ["HS256"]
    }) as unknown as TokenPayload;
}

export const verifyEmailToken = (token : string,expectedPurpose : EmailPayload["purpose"]) : EmailPayload =>{
    const decoded = jwt.verify(token,env.EMAIL_VERIFY_SECRET,{
        algorithms : ["HS256"]
    });
    if(typeof decoded !=="object" || decoded===null || typeof decoded.email !== "string" || decoded.purpose !==expectedPurpose){
        throw new Error("Invalid email token payload");
    }
    return {
        email : decoded.email,
        purpose : decoded.purpose
    }
}

export const setAuthCookies = (res : Response,payload : TokenPayload) : void => {
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);
    res.cookie("accessToken",accessToken,{
        ...baseCookieOption,
        path : "/",
        maxAge : 15*60*1000
    });
    res.cookie("refreshToken",refreshToken,{
        ...baseCookieOption,
        path : "/api/auth/refresh",
        maxAge : 7*24*60*60*1000
    });
}

export const clearAuthCookies = (res : Response) : void =>{
    res.clearCookie("accessToken",{
        ...baseCookieOption,
        path : "/"
    });
    res.clearCookie("refreshToken",{
        ...baseCookieOption,
        path : "/api/auth/refresh"
    });
}