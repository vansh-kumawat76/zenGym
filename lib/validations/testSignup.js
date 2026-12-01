import signupSchema from "./signupSchema.js";

const result = signupSchema.safeParse({
    name: "H",
  email: "invalid-email",
  phone: "980",
  password: "ZenGym6",

})


console.log(result.error.issues);