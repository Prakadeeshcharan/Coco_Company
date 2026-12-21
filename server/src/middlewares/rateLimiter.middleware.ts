import rateLimit from "express-rate-limit";

const baseLimiterOptions = {
    standardHeaders : "draft-8" as const,
    legacyHeaders : false,
    message : {message : "Too many requests, please try again later"}
}

export const globalLimiter = rateLimit({
    ...baseLimiterOptions,
    windowMs : 15*60*1000,
    limit : 400
});

export const otpSendLimiter = rateLimit({
    ...baseLimiterOptions,
    windowMs : 15*60*1000,
    limit : 5
});

export const otpVerifyLimiter = rateLimit({
    ...baseLimiterOptions,
    windowMs : 15*60*1000,
    limit : 10
});

export const authLimiter = rateLimit({
    ...baseLimiterOptions,
    windowMs : 15*60*1000,
    limit : 10
});