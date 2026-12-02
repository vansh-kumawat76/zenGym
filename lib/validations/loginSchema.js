import {z} from "zod";

const loginSchema = z.object({
    email : z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address."),

    password: z
  .string()
  .min(1, "Please enter your password."),

})

export default loginSchema;