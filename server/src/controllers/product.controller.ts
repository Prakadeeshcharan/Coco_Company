import { Product } from "../models/Product.model.js";
import { createProductSchema , updateProductSchema , listProductQuerySchema , getProductBySlugSchema } from "../validators/product.validator.js";
import crypto from "node:crypto";
import {z} from "zod";
import { env } from "../config/env.js";
import type {Request, Response, NextFunction } from "express";
import { generateSlug } from "../utils/slug.js";
import mongoose from "mongoose";
import cloudinary from "../config/cloudinary.js";

export const listProducts = async(
    req : Request,
    res : Response,
    next : NextFunction
) : Promise <void> =>{
    try{
    const parsed = listProductQuerySchema.safeParse(req.query);
    if(!parsed.success){
        res.status(400).json({
            message : "validation failed",
            errors : z.flattenError(parsed.error).fieldErrors
        });
        return;
    }
    const {page,limit} = parsed.data;
    const filter : Record<string,unknown >= {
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
    const skip = (page-1)*limit;
    const [products,total] = await Promise.all([
        Product.find(filter).sort({createdAt : -1}).skip(skip).limit(limit).lean(),
        Product.countDocuments(filter)
    ]);
    const totalPages = Math.ceil(total/limit);
    res.status(200).json({
        products,
        pagination : {
            page,
            limit,
            total,
            totalPages
        }
    });
    }
    catch(e){
        next(e);
    }
}

export const getProductBySlug = async(
    req : Request,
    res : Response,
    next : NextFunction
) : Promise<void> =>{
    try{
        const parsed = getProductBySlugSchema.safeParse(req.params);
        if(!parsed.success){
            res.status(400).json({
                message : "validation failed",
                errors : z.flattenError(parsed.error).fieldErrors
            });
            return;
        }
        const {slug} = parsed.data;
        const product = await Product.findOne({slug,isActive : true}).lean();
        if(!product){
            res.status(404).json({
                message : "Product not found"
            });
            return;
        }
        res.status(200).json({
            product
        });
    }
    catch(e){
        next(e);
    }
}

export const createProduct = async(
    req : Request,
    res : Response,
    next : NextFunction
) : Promise<void> =>{
    try{
        const parsed = createProductSchema.safeParse(req.body);
        if(!parsed.success){
            res.status(400).json({
                message : "Validation failed",
                errors : z.flattenError(parsed.error).fieldErrors
            });
            return;
        }
        const {name,description,unit,price,ogPrice,media,category,isActive} = parsed.data;
        const baseSlug = generateSlug(name) || `${category}`;
        let slug = baseSlug;
        while(await Product.exists({slug})){
            const suffix = crypto.randomBytes(3).toString("hex");
            slug  = `${baseSlug}-${suffix}`
        }
        const product = await Product.create({name,description,unit,price,ogPrice,media,category,isActive,slug});
        res.status(201).json({
            message : "Product created",
            product
        });
    }
    catch(e){
        next(e);
    }
}

export const updateProduct = async(
    req : Request,
    res : Response,
    next : NextFunction
) : Promise<void> =>{
    try{
        const {id} = req.params;
        if(!mongoose.isValidObjectId(id)){
            res.status(400).json({
                message : "Invalid product id"
            });
            return;
        }
        const parsed = updateProductSchema.safeParse(req.body);
        if(!parsed.success){
            res.status(400).json({
                message : "Validation failed",
                errors : z.flattenError(parsed.error).fieldErrors
            });
            return;
        }
        let existingMedia : {publicId : string,type : "image" | "video"}[] = [];
        if(parsed.data.media){
            const existingProduct = await Product.findById(id).select("media").lean();
            existingMedia = existingProduct?.media ?? [];
        }
        const product = await Product.findByIdAndUpdate(id,{$set : parsed.data},{new : true,runValidators : true});
        if(!product){
            res.status(404).json({
                message : "Product not found"
            });
            return;
        }
        if(parsed.data.media && existingMedia.length > 0){
            const newPublicIds = new Set(parsed.data.media.map((item)=>item.publicId));
            const removedMedia = existingMedia.filter((media)=>{
                return !newPublicIds.has(media.publicId)
            });
            if(removedMedia.length>0){
                await Promise.allSettled(
                    removedMedia.map((media)=>{
                        return cloudinary.uploader.destroy(media.publicId,{
                            resource_type : media.type
                        })
                    })
                );
            }
        }
        res.status(200).json({
            message : "Product updated",
            product
        });
    }
    catch(e){
        next(e);
    }
}

export const deactivateProduct = async(
    req : Request,
    res : Response,
    next : NextFunction
) : Promise<void> =>{
    try{
        const {id} = req.params;
        if(!mongoose.isValidObjectId(id)){
            res.status(400).json({
                message : "Invalid product id"
            });
            return;
        }
        const product = await Product.findByIdAndUpdate(id,{$set : {isActive:false}},{new : true});
        if(!product){
            res.status(404).json({
                message : "Product not found"
            });
            return;
        }
        res.status(200).json({
            message : "Product deactivated",
            product
        });
    }
    catch(e){
        next(e);
    }
}