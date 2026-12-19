import mongoose from "mongoose";
const schema=new mongoose.Schema({name:{type:String,required:true},email:{type:String,required:true,unique:true,lowercase:true},phone:{type:String,default:""},password:{type:String,required:true},wishlist:[{type:mongoose.Schema.Types.ObjectId,ref:"Product"}]},{timestamps:true});
export default mongoose.model("Customer",schema);
