import { verifyAccessToken ,TokenPayload} from "../utils/jwt.js";
import type { Request,Response,NextFunction } from "express";

export const authorize = (
    req : Request,
    res : Response,
    next : NextFunction
) : void =>{
    const token = req.cookies?.accessToken;
    if(!token){
        res.status(401).json({
            message : "Authentication required"
        });
    }
    let payLoad : TokenPayload;
    try{
        payLoad = verifyAccessToken(token);
    }
    catch(e){
        res.status(401).json({
            message : "Token invalid or expired"
        });
        return;
    }
    req.user = {
        id : payLoad.id,
        role : payLoad.role
    }
    next();
}

export const AdminAccess = (
    req : Request,
    res : Response,
    next : NextFunction
) : void =>{
    if(!req.user){
        res.status(401).json({
            message : "unauthorized access"
        });
        return;
    }
    if(req.user.role!=="admin"){
        res.status(403).json({
            message : "Only admins can access"
        });
        return;
    }
    next();
}