import mongoose, { InferSchemaType } from "mongoose";
const {Schema} = mongoose;
const wishlistSchema = new Schema({
    userId : {
        type : Schema.Types.ObjectId,
        ref : "User",
        required : true
    },
    productId : {
        type : Schema.Types.ObjectId,
        ref : "Product",
        required : true
    }
},{timestamps : true});
wishlistSchema.index({userId : 1,productId : 1},{unique : true});
wishlistSchema.index({userId : 1,createdAt : -1});
export type WishlistDocument = InferSchemaType<typeof wishlistSchema>;
export const Wishlist = mongoose.model("Wishlist",wishlistSchema);