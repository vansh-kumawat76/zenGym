import mongoose from "mongoose";

const {Schema} = mongoose;

const passwordResetSchema = new Schema({
    email : {
        type : String,
        required : true,
        lowercase : true,
        trim : true,
        unique : true
    },
    otpHash : {
      type : String,
      required : true
    },

    resetTokenHash : {
         type : String,
         default : null
    },

    resetTokenExpiresAt: {
  type: Date,
  default: null,
},

    expiresAt : {
        type : Date,
        required : true,
    },

    deleteAt: {
  type: Date,
  default: () => new Date(Date.now() + 20 * 60 * 1000),
  index: { expires: 0 },
},

    attempts : {
        type : Number,
        default : 0
    },

    verified : {
        type : Boolean,
        default : false
    }
}, {timestamps : true,})

const PasswordReset = mongoose.models.PasswordReset || 
mongoose.model("PasswordReset", passwordResetSchema);

export default PasswordReset;