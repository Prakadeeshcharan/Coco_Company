import mongoose, { InferSchemaType } from "mongoose";
const {Schema} = mongoose;
const ratingSchema = new Schema({
    userId : {
        type : Schema.Types.ObjectId,
        ref : "User",
        required : true,
        index : true
    },
    productId : {
        type : Schema.Types.ObjectId,
        ref : "Product",
        required : true
    },
    rating : {
        type : Number,
        required : true,
        min : 1,
        max : 5
    }
},{timestamps : true});
ratingSchema.index({productId : 1,userId :1},{unique : true});
export type RatingDocument = InferSchemaType<typeof ratingSchema>;
export const Rating = mongoose.model("Rating",ratingSchema);