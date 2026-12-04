import {z} from "zod"

const resetPassword = z.object({
    email : z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address."),

    resetToken: z.string()
  .length(64, "Invalid or expired reset token.")
  .regex(/^[a-f0-9]{64}$/i, "Invalid or expired reset token."),

    password : z
     .string()
  .min(8, "Password must contain at least 8 characters.")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter.")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter.")
  .regex(/[0-9]/, "Password must contain at least one number.")
  .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character."),

   confirmPassword: z
  .string()
  .min(1, "Please confirm your password."),

}).refine((data)=>data.password === data.confirmPassword, {
    message : "Passwords don't match.",
    path : ["confirmPassword"],
})

export default resetPassword;