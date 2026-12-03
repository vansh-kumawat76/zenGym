import mongoose from "mongoose";
const { Schema } = mongoose;
const permissionSchema = new Schema({
    name : {
        type : String,
        required : true
    },
    key : {
        type : String,
        required : true,
        unique : true
    },
    module : {
        type : String,
        required : true
    },
}, {timestamps : true})

export default mongoose.models.Permission || mongoose.model("Permission", permissionSchema);