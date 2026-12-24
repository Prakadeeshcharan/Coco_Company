import { Product } from "../models/Product.model.js";
import { createProductSchema , updateProductSchema , listProductQuerySchema } from "../validators/upload.validator.js";
import crypto from "node:crypto";
import {z} from "zod";
import { env } from "../config/env.js";
import type {Request, Response, NextFunction } from "express";

export const listProducts = async(
    req : Request,
    res : Response,
    next : NextFunction
) : Promise <void> =>{
    const parsed = listProductQuerySchema.safeParse(req.query);
    if(!parsed.success){
        res.status(400).json({
            message : "validation failed"
        });
        return;
    }
    let filter : Record<string,unknown >= {
        isActive : true
    }
    if(parsed.data.category){
        filter.category = parsed.data.category
    }
    if(parsed.data.search){
        const escaped = parsed.data.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const regex = { $regex: escaped, $options: "i" };
        filter.$or = [{ name: regex }, { description: regex }];
    }
}