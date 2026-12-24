import express from "express";
const productRouter = express.Router();
import { authorize , AdminAccess } from "../middlewares/auth.middleware.js";
import { getProductBySlug, listProducts, createProduct, 
    updateProduct,deactivateProduct } from "../controllers/product.controller.js";

productRouter.get("/",listProducts);
productRouter.get("/:slug",getProductBySlug);
productRouter.post("/",authorize,AdminAccess,createProduct);
productRouter.patch("/:id",authorize,AdminAccess,updateProduct);
productRouter.delete("/:id",authorize,AdminAccess,deactivateProduct);

export default productRouter;