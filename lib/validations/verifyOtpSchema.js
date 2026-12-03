import {z} from "zod";

const verifyOtpSchema = z.object({
    email : z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address."),

   otp: z
  .string()
  .length(6, "OTP must contain exactly 6 digits.")
  .regex(/^[0-9]{6}$/, "OTP must contain only digits.")
})

export default verifyOtpSchema