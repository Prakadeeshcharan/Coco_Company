import mongoose, { InferSchemaType } from "mongoose";
const {Schema} = mongoose;
const addressSchema = new Schema({
    userId : {
        type : Schema.Types.ObjectId,
        required : true,
        ref : "User",
        index : true
    },
    label : {
        type : String,
        required : true,
        trim : true,
        maxlength : 30,
        default : "Home"
    },
    recipientName : {
        type : String,
        required : true,
        trim : true
    },
    phone : {
        type : String,
        required : true,
        trim : true
    },
    addressLine1 : {
        type : String,
        required : true,
        trim : true
    },
    addressLine2 : {
        type : String,
        trim : true
    },
    landmark : {
        type : String,
        trim : true
    },
    city : {
        type : String,
        required : true,
        trim : true
    },
    state : {
        type : String,
        required : true,
        trim : true
    },
    pincode : {
        type : String,
        required : true,
        trim : true
    },
    isDefault : {
        type : Boolean,
        default : false,
        required : true
    }
},{timestamps : true});
addressSchema.index({userId : 1,isDefault : -1,createdAt :-1});
export type AddressDocument = InferSchemaType<typeof addressSchema>;
export const Address = mongoose.model("Address",addressSchema); 