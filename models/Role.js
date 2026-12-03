import mongoose, { Schema } from "mongoose";

const roleSchema = new Schema ({
    name : {
        type : String,
        required : true,
        unique : true
    },
    slug : {
        type : String,
        required : true,
        unique : true
    },
   permissions : [ {
         type : mongoose.Schema.Types.ObjectId,
         ref : "Permission"
}]
}, {timestamps : true})

export default mongoose.models.Role || mongoose.model("Role", roleSchema);