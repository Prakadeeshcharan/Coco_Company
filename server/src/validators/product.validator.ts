import {z} from "zod";

export const mediaItemSchema = z.object({
    url : z.url(),
    publicId : z.string().trim().min(1),
    type : z.enum(["image","video"])
});

export const createProductSchema = z.object({
    name : z.string().trim().min(3).max(120),
    description : z.string().trim().min(10).max(300),
    unit : z.number().int().positive(),
    price : z.number().int().positive(),
    ogPrice : z.number().int().positive(),
    media : z.array(mediaItemSchema).min(1).max(10),
    category : z.enum(["exotic","muffin","cookie"]),
    isActive : z.boolean().optional()
});

export const updateProductSchema = createProductSchema.partial().refine(
    (data) => Object.keys(data).length > 0 ,
    "Atleast one field is required to update"
);

export const listProductQuerySchema = z.object({
    search : z.string().trim().optional(),
    category : z.enum(["exotic","muffin","cookie"]).optional(),
    page : z.coerce.number().int().min(1).default(1),
    limit : z.coerce.number().int().min(1).max(50).default(12)
});

export const getProductBySlugSchema = z.object({
    slug : z.string().trim().toLowerCase()
});

export type MediaItemInput = z.infer<typeof mediaItemSchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ListProductQueryInput = z.infer<typeof listProductQuerySchema>;