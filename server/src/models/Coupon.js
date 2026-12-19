import mongoose from "mongoose";
const schema=new mongoose.Schema({code:{type:String,required:true,unique:true,uppercase:true},type:{type:String,enum:["percent","flat"],default:"percent"},value:{type:Number,required:true,min:0},minOrder:{type:Number,default:0},active:{type:Boolean,default:true},expiresAt:Date},{timestamps:true});
export default mongoose.model("Coupon",schema);
