import type { Response ,Request ,NextFunction } from "express";
import cloudinary from "../config/cloudinary.js";
import { env } from "../config/env.js";

export const getSignature = (
    req : Request,
    res : Response,
    next : NextFunction
) : void =>{
    try{
        const timestamp = Math.round(Date.now()/1000);
        const folder = "coco-company/products"
        const signature = cloudinary.utils.api_sign_request({timestamp,folder},env.CLOUDINARY_API_SECRET);
        res.status(200).json({
            signature,
            timestamp,
            folder,
            cloudName : env.CLOUDINARY_CLOUD_NAME,
            apiKey : env.CLOUDINARY_API_KEY
        });
    }
    catch(e){
        next(e);
    }
}
