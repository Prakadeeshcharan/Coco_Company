import express from "express";
const uploadRouter = express.Router();
import { authorize , AdminAccess } from "../middlewares/auth.middleware.js";
import { getSignature } from "../controllers/upload.controller.js";

uploadRouter.post("/get-signature",authorize,AdminAccess,getSignature);

export default uploadRouter;