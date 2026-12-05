import { env } from "./config/env.js";
import express from "express";
import cors from "cors";
const app = express();
app.use(cors({
    origin: [
        env.CLIENT_URL
    ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials : true
}));
app.use(express.json());
app.use(express.urlencoded({extended:true}));
export default app;