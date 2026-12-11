import { OpenAI } from "openai";

const apikey = process.env.OPENAI_API_KEY;

if(!apikey) {
    throw new Error("OpenAI API key is not configured.");
}
const openai = new OpenAI({
    apikey
});

export default openai;