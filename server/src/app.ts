import { env } from "./config/env.js";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRouter from "./routes/auth.route.js";
import uploadRouter from "./routes/upload.route.js";
import productRouter from "./routes/product.route.js";
import { globalLimiter } from "./middlewares/rateLimiter.middleware.js";

const app = express();
app.use(cors({
    origin: [
        env.CLIENT_URL
    ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials : true
}));
if (env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}
app.use(globalLimiter);
app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use(cookieParser());
app.use(globalLimiter);
app.use("/api/auth",authRouter);
app.use("/api/upload",uploadRouter);
app.use("/api/product",productRouter);
export default app;