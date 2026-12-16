import mongoose, { InferSchemaType } from "mongoose";
const {Schema} = mongoose;
const orderSchema = new Schema({
    userId : {
        type : Schema.Types.ObjectId,
        ref : "User",
        required : true,
        index : true
    },
    orderNumber : {
        type : String,
        required : true,
        unique: true
    },
    items : [{
        _id : false,
        productId : {
            type : Schema.Types.ObjectId,
            ref : "Product",
            required : true
        },
        name : {
            type : String,
            required : true,
        },
        quantity : {
            type : Number,
            default : 1,
            min : 1,
            required : true
        },
        price : {
            type : Number,
            required : true,
            min : 0
        },
        image : {
            type : String
        },
        category : {
            type : String,
            required : true
        }
    }],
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
    addressId : {
        type : Schema.Types.ObjectId,
        ref : "Address"
    },
    subTotal : {
        type : Number,
        min : 0,
        required :true
    },
    deliveryFee : {
        type : Number,
        min : 0,
        required : true,
        default : 0
    },
    totalAmount : {
        type : Number,
        min : 0,
        required : true
    },
    status : {
        type : String,
        enum : [
            "PENDING",
            "PAID",
            "PREPARING",
            "SHIPPED",
            "DELIVERED",
            "CANCELLED",
            "FAILED",
            "REFUNDED"
        ],  
        default : "PENDING",
        required : true
    },
    provider : {
        type : String,
        enum : [
            "razorpay"
        ],
        default : "razorpay"
    },
    razorpayOrderId : {
        type : String,
        unique : true,
        sparse : true
    },
    razorpayPaymentId : {
        type : String,
        unique : true,
        sparse : true
    },
    paidAt : {
        type : Date
    }
},{timestamps : true});
orderSchema.index({userId : 1,createdAt : -1});
export type OrderDocument = InferSchemaType<typeof orderSchema>;
export const Order = mongoose.model("Order",orderSchema);