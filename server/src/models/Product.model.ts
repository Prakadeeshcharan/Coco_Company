import mongoose, { InferSchemaType } from "mongoose";
const {Schema} = mongoose;
const productSchema = new Schema({
    name : {
        type : String,
        required : true,
        trim : true
    },
    description : {
        type : String,
        required : true,
        trim : true
    },
    unit : {
        type : Number,
        default : 1,
        required : true,
        min : 1
    },
    price : {
        type : Number,
        required : true,
        min : 0
    },
    ogPrice : { //used for showing original price whereas current price is the discounted one.
        type : Number,
        min : 0
    },
    media : [
        {
            url : {
                type : String,
                required: true
            },
            publicId : {
                type : String,
                required : true
            },
            type : {
                type : String,
                enum : [
                    "image",
                    "video"
                ],
                default : "image",
                required : true
            }
        }
    ],
    category : {
        type : String,
        required : true,
        enum : [
            "exotic",
            "muffin",
            "cookie"
        ],
        lowercase : true,
        trim : true
    },
    slug : {
        type : String,
        required : true,
        trim : true,
        lowercase : true,
        unique : true
    },
    isActive : {
        type : Boolean,
        required : true,
        index : true,
        default : true
    },
    averageRating : {
        type : Number,
        min : 0,
        default : 0,
        max : 5
    },
    ratingCount : {
        type : Number,
        min : 0,
        default : 0
    }
},{timestamps : true});
productSchema.index({isActive :1 ,category : 1});
productSchema.index({name : "text",description : "text"});
export type ProductDocument = InferSchemaType<typeof productSchema>;
export const Product = mongoose.model("Product",productSchema);