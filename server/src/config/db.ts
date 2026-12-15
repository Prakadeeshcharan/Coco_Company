import mongoose from "mongoose";
import { env } from "./env.js";

const connectDb = async() =>{
    try{
        await mongoose.connect(env.MONGO_URI);
        console.log("database connected!");
    }
    catch(e){
        console.log(env.MONGO_URI);
        console.log(e);
    }
}

export default connectDb;