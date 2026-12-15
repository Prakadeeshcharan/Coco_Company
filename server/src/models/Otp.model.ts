import mongoose, { InferSchemaType } from "mongoose";
const {Schema} = mongoose;
const otpSchema = new Schema({
    email : {
        type:String,
        required:true,
        trim : true,
        lowercase : true,
        index : true
    },
    otp : {
        type: String,
        required : true
    },
    purpose : {
        type : String,
        enum : [
            "verifyEmail",
            "passwordReset",
            "confirmOrder"
        ],
        required : true
    },
    attempts : {
        type : Number,
        default : 0
    },
    createdAt : {
        type :  Date,
        default : Date.now,
        expires : 300
    }
});

export type otpDocument = InferSchemaType<typeof otpSchema>;
export const Otp = mongoose.model("Otp",otpSchema);