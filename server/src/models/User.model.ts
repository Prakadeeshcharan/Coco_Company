import mongoose, { InferSchemaType } from "mongoose";
const {Schema} = mongoose;
const userSchema = new Schema({
    name:{
        type : String,
        required : true,
        trim : true
    },
    password:{
        type : String,
        select : false
    },
    email : {
        type : String,
        required : true,
        unique : true,
        trim : true,
        lowercase : true
    },
    phone : {
        type : String,
        unique : true,
        sparse : true,
        trim : true
    },
    googleId : {
        type : String,
        unique : true,
        sparse : true
    },
    role : {
        type : String,
        enum : [
            "customer",
            "admin"
        ],
        default : "customer"
    },
    profilePicture : {
        url : {
            type : String
        },
        publicId : {
            type : String
        }
    },
    orderCount : {
        type : Number,
        default : 0,
        min : 0
    }
},{timestamps : true});

export type userDocument = InferSchemaType<typeof userSchema>;
export const User = mongoose.model("User",userSchema);